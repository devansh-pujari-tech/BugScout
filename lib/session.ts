export const SESSION_COOKIE_NAME = 'bugscout_session';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: 'developer' | 'lead' | 'admin';
}

interface SessionTokenPayload extends SessionUser {
  iat: number;
  exp: number;
}

const DEFAULT_MAX_AGE_SECONDS = 24 * 60 * 60; // 24 hours
const REMEMBER_ME_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days

function getSessionSecret(): string {
  const configured =
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    process.env.SESSION_SECRET;
  if (configured) return configured;
  if (process.env.NODE_ENV === 'production') {
    return process.env.DATABASE_URL || 'bugscout-prod-fallback-secret';
  }
  return 'bugscout-dev-session-secret';
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): Uint8Array | null {
  try {
    const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function signSessionToken(
  user: SessionUser,
  rememberMe = true
): Promise<{ token: string; maxAge?: number }> {
  const now = Math.floor(Date.now() / 1000);
  const ttl = rememberMe ? REMEMBER_ME_MAX_AGE_SECONDS : DEFAULT_MAX_AGE_SECONDS;

  const payload: SessionTokenPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    role: user.role,
    iat: now,
    exp: now + ttl,
  };

  const encoder = new TextEncoder();
  const payloadBytes = encoder.encode(JSON.stringify(payload));
  const payloadPart = toBase64Url(payloadBytes);

  const key = await importHmacKey(getSessionSecret());
  const sigBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadPart));
  const sigPart = toBase64Url(new Uint8Array(sigBuffer));

  return {
    token: `${payloadPart}.${sigPart}`,
    maxAge: rememberMe ? REMEMBER_ME_MAX_AGE_SECONDS : undefined,
  };
}

export async function verifySessionToken(token: string | undefined | null): Promise<SessionUser | null> {
  if (!token || typeof token !== 'string') return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payloadPart, sigPart] = parts;
  if (!payloadPart || !sigPart) return null;

  const sigBytes = fromBase64Url(sigPart);
  if (!sigBytes) return null;

  try {
    const encoder = new TextEncoder();
    const key = await importHmacKey(getSessionSecret());
    const sigArrayBuffer = sigBytes.buffer.slice(
      sigBytes.byteOffset,
      sigBytes.byteOffset + sigBytes.byteLength
    ) as ArrayBuffer;
    const isValid = await crypto.subtle.verify(
      'HMAC',
      key,
      sigArrayBuffer,
      encoder.encode(payloadPart)
    );
    if (!isValid) return null;

    const payloadBytes = fromBase64Url(payloadPart);
    if (!payloadBytes) return null;

    const payload = JSON.parse(new TextDecoder().decode(payloadBytes)) as SessionTokenPayload;
    if (!payload || typeof payload.id !== 'string' || typeof payload.email !== 'string') {
      return null;
    }

    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || payload.exp <= now) {
      return null;
    }

    return {
      id: payload.id,
      name: payload.name || payload.email.split('@')[0] || 'Developer',
      email: payload.email,
      avatarUrl: payload.avatarUrl,
      role: payload.role || 'developer',
    };
  } catch {
    return null;
  }
}

export function getSessionCookieOptions(maxAge?: number) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    ...(typeof maxAge === 'number' ? { maxAge } : {}),
  };
}

export function getSafeRedirectPath(rawPath: string | null | undefined, fallback = '/dashboard'): string {
  if (!rawPath || typeof rawPath !== 'string') return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  if (trimmed === '/login' || trimmed.startsWith('/login?')) {
    return fallback;
  }
  return trimmed;
}
