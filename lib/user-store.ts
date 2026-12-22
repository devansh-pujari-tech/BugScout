import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { prisma } from '@/lib/prisma';
import { SessionUser } from '@/lib/session';

export interface StoredUserRecord extends SessionUser {
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

const DEMO_SEED_USERS: Array<{
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'developer' | 'lead' | 'admin';
  avatarUrl: string;
}> = [
  {
    id: 'usr-1',
    name: 'Devansh Principal',
    email: 'dev@issuelens.ai',
    password: 'password123',
    role: 'lead',
    avatarUrl: 'https://avatars.githubusercontent.com/u/101234?v=4',
  },
  {
    id: 'usr-2',
    name: 'DevOps Admin',
    email: 'admin@issuelens.ai',
    password: 'adminsecret123',
    role: 'admin',
    avatarUrl: 'https://avatars.githubusercontent.com/u/101235?v=4',
  },
  {
    id: 'usr-3',
    name: 'Contributor',
    email: 'contributor@issuelens.ai',
    password: 'devpass456',
    role: 'developer',
    avatarUrl: 'https://avatars.githubusercontent.com/u/101236?v=4',
  },
];

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith('scrypt:')) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  try {
    const derived = scryptSync(password, salt, 64);
    const expected = Buffer.from(hashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function toSessionUser(record: Pick<StoredUserRecord, 'id' | 'name' | 'email' | 'avatarUrl' | 'role'>): SessionUser {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    avatarUrl: record.avatarUrl,
    role: record.role,
  };
}

type UserBackend = 'database' | 'local-file';
interface UserStoreState {
  backendPromise?: Promise<UserBackend>;
  localQueue: Promise<void>;
}

const globalForUsers = globalThis as unknown as { __bugscoutUserStoreState?: UserStoreState };
const userStoreState = globalForUsers.__bugscoutUserStoreState || { localQueue: Promise.resolve() };
globalForUsers.__bugscoutUserStoreState = userStoreState;

const localUsersPath = join(process.cwd(), '.bugscout-data', 'users.json');

function buildSeedRecords(): StoredUserRecord[] {
  const now = new Date().toISOString();
  return DEMO_SEED_USERS.map((seed) => ({
    id: seed.id,
    name: seed.name,
    email: seed.email,
    avatarUrl: seed.avatarUrl,
    role: seed.role,
    passwordHash: hashPassword(seed.password),
    createdAt: now,
    updatedAt: now,
  }));
}

async function getUserBackend(): Promise<UserBackend> {
  if (!userStoreState.backendPromise) {
    userStoreState.backendPromise = (async () => {
      if (process.env.NODE_ENV !== 'development') return 'database';
      try {
        await prisma.user.findFirst({ select: { id: true, passwordHash: true, role: true } });
        return 'database';
      } catch {
        return 'local-file';
      }
    })();
  }
  return userStoreState.backendPromise;
}

async function readLocalUsers(): Promise<StoredUserRecord[]> {
  try {
    const contents = await readFile(localUsersPath, 'utf8');
    const parsed: unknown = JSON.parse(contents);
    if (!Array.isArray(parsed)) throw new Error('Invalid local users file');
    return parsed as StoredUserRecord[];
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      const seeded = buildSeedRecords();
      await mkdir(dirname(localUsersPath), { recursive: true });
      await writeFile(localUsersPath, JSON.stringify(seeded, null, 2), { encoding: 'utf8', mode: 0o600 });
      return seeded;
    }
    throw error;
  }
}

function withLocalUsers<T>(
  operation: (users: StoredUserRecord[]) => T | Promise<T>,
  persist = false
): Promise<T> {
  const current = userStoreState.localQueue.then(async () => {
    const users = await readLocalUsers();
    const result = await operation(users);
    if (persist) {
      await mkdir(dirname(localUsersPath), { recursive: true });
      await writeFile(localUsersPath, JSON.stringify(users, null, 2), { encoding: 'utf8', mode: 0o600 });
    }
    return result;
  });
  userStoreState.localQueue = current.then(() => undefined, () => undefined);
  return current;
}

async function ensureSeedUsersInDb(): Promise<void> {
  for (const seed of DEMO_SEED_USERS) {
    const existing = await prisma.user.findUnique({ where: { email: seed.email } });
    if (!existing) {
      await prisma.user.create({
        data: {
          id: seed.id,
          email: seed.email,
          name: seed.name,
          image: seed.avatarUrl,
          role: seed.role,
          passwordHash: hashPassword(seed.password),
        },
      });
    }
  }
}

export async function findUserByEmail(email: string): Promise<StoredUserRecord | null> {
  const normalized = normalizeEmail(email);
  if ((await getUserBackend()) === 'local-file') {
    return withLocalUsers((users) => users.find((u) => normalizeEmail(u.email) === normalized) || null);
  }

  await ensureSeedUsersInDb();
  const record = await prisma.user.findUnique({ where: { email: normalized } });
  if (!record || !record.email || !record.passwordHash) return null;
  return {
    id: record.id,
    name: record.name || record.email.split('@')[0] || 'Developer',
    email: record.email,
    avatarUrl: record.image || undefined,
    role: (record.role as SessionUser['role']) || 'developer',
    passwordHash: record.passwordHash,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
  role?: SessionUser['role'];
}): Promise<SessionUser> {
  const email = normalizeEmail(input.email);
  const name = input.name.trim();
  const role: SessionUser['role'] = input.role || 'developer';
  const passwordHash = hashPassword(input.password);
  const avatarUrl = `https://avatars.githubusercontent.com/u/${Math.floor(10000 + Math.random() * 90000)}?v=4`;

  if ((await getUserBackend()) === 'local-file') {
    return withLocalUsers((users) => {
      const exists = users.some((u) => normalizeEmail(u.email) === email);
      if (exists) {
        const err = new Error('An account with this email already exists.');
        (err as Error & { code?: string }).code = 'EMAIL_EXISTS';
        throw err;
      }
      const now = new Date().toISOString();
      const record: StoredUserRecord = {
        id: `usr-${randomBytes(8).toString('hex')}`,
        name,
        email,
        avatarUrl,
        role,
        passwordHash,
        createdAt: now,
        updatedAt: now,
      };
      users.push(record);
      return toSessionUser(record);
    }, true);
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const err = new Error('An account with this email already exists.');
    (err as Error & { code?: string }).code = 'EMAIL_EXISTS';
    throw err;
  }

  const created = await prisma.user.create({
    data: {
      email,
      name,
      image: avatarUrl,
      role,
      passwordHash,
    },
  });

  return {
    id: created.id,
    name: created.name || name,
    email: created.email || email,
    avatarUrl: created.image || avatarUrl,
    role: (created.role as SessionUser['role']) || role,
  };
}

export async function authenticateUser(email: string, password: string): Promise<SessionUser | null> {
  const record = await findUserByEmail(email);
  if (!record) return null;
  if (!verifyPassword(password, record.passwordHash)) return null;
  return toSessionUser(record);
}
