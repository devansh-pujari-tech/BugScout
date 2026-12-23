import { IssueAnalysis, AnalysisSummary } from '@/types/analysis';
import { GitHubIssue } from '@/types/github';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

// Sample Demo Analysis Data for out-of-the-box demo evaluation
const DEMO_ANALYSIS_142: IssueAnalysis = {
  id: 'demo-analysis-142',
  issueId: 'demo-issue-142',
  issue: {
    id: 'demo-issue-142',
    number: 142,
    title: 'Login fails after password reset',
    body: `### Description
Users report that immediately after performing a successful password reset via email link, entering their new password on the login screen results in a "Invalid credentials" error or infinite redirection loop.

### Steps to Reproduce
1. Click "Forgot Password" on login page.
2. Follow email link to \`/reset-password?token=...\`.
3. Submit new password (e.g. \`NewPass123!\`).
4. Toast displays "Password successfully reset".
5. Navigate back to \`/login\` and attempt sign in with new password.
6. Error displayed: "Invalid credentials" or stale session error.

### Expected Behavior
User should be able to log in with new password immediately, and all prior active sessions should be cleanly invalidated.`,
    state: 'open',
    url: 'https://github.com/acme/auth-service/issues/142',
    author: {
      login: 'alex-developer',
      avatarUrl: 'https://avatars.githubusercontent.com/u/101234?v=4',
    },
    commentsCount: 4,
    labels: ['bug', 'authentication', 'high-priority'],
    milestone: 'v2.4.0 Release',
    assignee: 'dev-team-lead',
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    repository: {
      owner: 'acme',
      name: 'auth-service',
      fullName: 'acme/auth-service',
    },
    comments: [
      {
        id: 1,
        author: 'sarah-qa',
        authorAvatar: 'https://avatars.githubusercontent.com/u/101235?v=4',
        body: 'Confirmed on staging environment. It looks like the session token in Redis remains active with the old password hash.',
        createdAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
      },
      {
        id: 2,
        author: 'marcus-backend',
        authorAvatar: 'https://avatars.githubusercontent.com/u/101236?v=4',
        body: 'Checked `resetPassword.ts`. We update the DB row but we do not call `sessionManager.revokeAllUserSessions(userId)`.',
        createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      }
    ],
  },
  repository: {
    id: 'demo-repo-acme',
    owner: 'acme',
    name: 'auth-service',
    fullName: 'acme/auth-service',
    description: 'Core microservice for identity authentication and session management',
    url: 'https://github.com/acme/auth-service',
    isPrivate: false,
    starsCount: 1420,
    forksCount: 230,
    openIssuesCount: 18,
    language: 'TypeScript',
  },
  classification: 'BUG',
  classificationConfidence: 96,
  priority: 'HIGH',
  priorityConfidence: 94,
  problemSummary: 'Users are unable to log in after resetting their password because the authentication system continues using stale session credentials and does not invalidate pre-existing sessions.',
  simpleExplanation: 'The password updates successfully in the database, but active authentication tokens and cached sessions in Redis are not invalidated, causing credential mismatch on subsequent login attempts.',
  rootCause: {
    description: 'The password reset service updates the credentials in the database but fails to invoke the session manager to invalidate existing active user tokens or flush the Redis session cache.',
    confidence: 89,
    evidence: [
      'auth/resetPassword.ts - Missing session revocation call after line 48',
      'auth/sessionManager.ts - `revokeAllUserSessions` defined but unused in reset flow',
      'UserRepository.ts - Update statement executes without event emitter hook'
    ],
  },
  affectedFiles: [
    {
      path: 'auth/resetPassword.ts',
      impact: 'HIGH',
      reason: 'Contains primary reset flow handler logic missing session revocation hook.',
      confidence: 94,
      suggestedChanges: 'Add call to `sessionManager.revokeAllUserSessions(userId)` after password update verification.',
    },
    {
      path: 'auth/sessionManager.ts',
      impact: 'HIGH',
      reason: 'Controls Redis session token revocation and validation lifecycle.',
      confidence: 92,
      suggestedChanges: 'Ensure `revokeAllUserSessions` purges all token keys prefixed with `user:session:${userId}*`.',
    },
    {
      path: 'UserRepository.ts',
      impact: 'MEDIUM',
      reason: 'Handles database credential updates and password hashing.',
      confidence: 85,
      suggestedChanges: 'Ensure updated timestamp and version salt are incremented to invalidate JWT claims.',
    },
    {
      path: 'tests/auth/password-reset.test.ts',
      impact: 'HIGH',
      reason: 'Requires new regression test covering session revocation on password update.',
      confidence: 95,
      suggestedChanges: 'Add assertions verifying existing tokens return 401 after password reset executes.',
    }
  ],
  affectedFunctions: [
    {
      file: 'auth/resetPassword.ts',
      functionName: 'resetPassword(token, newPassword)',
      currentBehavior: 'Validates reset token, hashes new password, and updates DB user record.',
      potentialIssue: 'Does not purge existing session tokens from Redis cache or revoke active JWTs.',
      recommendedChange: 'Invoke `await sessionManager.revokeAllUserSessions(userId)` before returning success response.',
    },
    {
      file: 'auth/sessionManager.ts',
      functionName: 'revokeAllUserSessions(userId)',
      currentBehavior: 'Finds user session keys and marks them expired.',
      potentialIssue: 'Redis pattern matching might leave active socket connections unhandled.',
      recommendedChange: 'Broadcast WebSocket disconnect event for active tokens of `userId`.',
    }
  ],
  implementationPlan: [
    {
      stepNumber: 1,
      title: 'Update Password Reset Handler',
      description: 'Import `sessionManager` into `auth/resetPassword.ts` and trigger session invalidation after DB write.',
      files: ['auth/resetPassword.ts'],
      functions: ['resetPassword'],
      expectedResult: 'All active session tokens for the target user are destroyed during password reset.',
    },
    {
      stepNumber: 2,
      title: 'Enhance Session Invalidation Scope',
      description: 'Verify `sessionManager.revokeAllUserSessions` flushes both Redis keys and socket auth states.',
      files: ['auth/sessionManager.ts'],
      functions: ['revokeAllUserSessions'],
      expectedResult: 'Full token revocation across all connected devices.',
    },
    {
      stepNumber: 3,
      title: 'Increment Auth Token Version Salt',
      description: 'Update `UserRepository.ts` to bump `tokenVersion` counter when updating password.',
      files: ['UserRepository.ts'],
      functions: ['updatePasswordHash'],
      expectedResult: 'Any un-expired JWT tokens will immediately fail signature validation.',
    },
    {
      stepNumber: 4,
      title: 'Add Regression Test Suite',
      description: 'Create test cases in `tests/auth/password-reset.test.ts` verifying login with old and new passwords post-reset.',
      files: ['tests/auth/password-reset.test.ts'],
      functions: ['testPasswordResetRevokesSessions'],
      expectedResult: 'Automated test suite passes confirming fix.',
    }
  ],
  testingStrategy: {
    unitTests: [
      'Verify resetPassword() calls revokeAllUserSessions() with correct userId',
      'Verify tokenVersion increment in UserRepository update handler',
      'Verify invalid reset token returns HTTP 400 Bad Request'
    ],
    integrationTests: [
      'Full flow: Login -> Generate Reset Token -> Reset Password -> Attempt Login Old Pass (401) -> Attempt Login New Pass (200)',
      'Concurrent sessions test: Active mobile & desktop sessions logged out immediately on password change'
    ],
    edgeCases: [
      'Password reset with expired token',
      'User attempting password reset while Redis connection is temporarily offline',
      'Rapid duplicate reset requests'
    ]
  },
  risks: {
    level: 'MEDIUM',
    items: [
      'Existing logged-in users on multiple devices will be forcibly logged out upon resetting password.',
      'If Redis is down, session invalidation failure must fail gracefully without leaving user in inconsistent state.'
    ]
  },
  relatedIssues: [
    {
      number: 98,
      title: 'Users remain logged in on mobile app after password change',
      url: 'https://github.com/acme/auth-service/issues/98',
      state: 'closed',
      relevance: 'Identified similar session persistence flaw on mobile endpoints.'
    },
    {
      number: 76,
      title: 'Authentication cache not invalidated on role change',
      url: 'https://github.com/acme/auth-service/issues/76',
      state: 'closed',
      relevance: 'Redis key pattern deletion pattern fix.'
    }
  ],
  overallConfidence: 92,
  markdownReport: '', // Will be generated
  isDemo: true,
  checklist: [
    { id: 'chk-1', text: 'Review password reset flow in auth/resetPassword.ts', completed: true, order: 1 },
    { id: 'chk-2', text: 'Import sessionManager into resetPassword service', completed: true, order: 2 },
    { id: 'chk-3', text: 'Invoke revokeAllUserSessions(userId) post-password update', completed: false, order: 3 },
    { id: 'chk-4', text: 'Update tokenVersion bump in UserRepository', completed: false, order: 4 },
    { id: 'chk-5', text: 'Add regression tests in password-reset.test.ts', completed: false, order: 5 },
    { id: 'chk-6', text: 'Execute full authentication integration suite', completed: false, order: 6 },
  ],
  chatMessages: [
    {
      id: 'msg-1',
      role: 'assistant',
      content: 'Hello! I have completed the analysis for issue #142 ("Login fails after password reset"). I identified that existing user sessions are not being revoked in `auth/resetPassword.ts`. What would you like to clarify or explore further?',
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    }
  ],
  createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
};

const DEMO_ANALYSIS_28410: IssueAnalysis = {
  id: 'demo-analysis-28410',
  issueId: 'demo-issue-28410',
  issue: {
    id: 'demo-issue-28410',
    number: 28410,
    title: 'High memory usage in hydration during heavy re-renders',
    body: 'Memory leak observed when unmounting large server component trees with dynamic hooks.',
    state: 'open',
    url: 'https://github.com/facebook/react/issues/28410',
    author: { login: 'gaearon', avatarUrl: 'https://avatars.githubusercontent.com/u/810438?v=4' },
    commentsCount: 12,
    labels: ['Component: Fast Refresh', 'Type: Performance'],
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    repository: { owner: 'facebook', name: 'react', fullName: 'facebook/react' }
  },
  repository: {
    id: 'demo-repo-react',
    owner: 'facebook',
    name: 'react',
    fullName: 'facebook/react',
    url: 'https://github.com/facebook/react',
    isPrivate: false,
    starsCount: 220000,
    forksCount: 45000,
    openIssuesCount: 940,
    language: 'JavaScript',
  },
  classification: 'PERFORMANCE',
  classificationConfidence: 94,
  priority: 'HIGH',
  priorityConfidence: 88,
  problemSummary: 'Memory footprint grows during repeated component tree hydration cycles due to un-cleared fiber node references in dev tools listener hook.',
  simpleExplanation: 'React retains references to unmounted component nodes in internal debug listeners during dynamic hot updates.',
  rootCause: {
    description: 'Fiber node detach phase omits unbinding listener callbacks registered during initial hydration.',
    confidence: 88,
    evidence: ['packages/react-reconciler/src/ReactFiberWorkLoop.js', 'packages/react-dom/src/client/ReactDOMHydration.js']
  },
  affectedFiles: [
    { path: 'packages/react-reconciler/src/ReactFiberWorkLoop.js', impact: 'HIGH', reason: 'Unmount lifecycle hook implementation.', confidence: 90 },
    { path: 'packages/react-dom/src/client/ReactDOMHydration.js', impact: 'MEDIUM', reason: 'Hydration boundary clean-up logic.', confidence: 85 }
  ],
  affectedFunctions: [
    { file: 'ReactFiberWorkLoop.js', functionName: 'detachFiber()', currentBehavior: 'Nullifies stateNode but leaves event listener map active.', potentialIssue: 'Garbage collector cannot reclaim unmounted subtrees.', recommendedChange: 'Explicitly wipe `fiber.updateQueue` and detach dev listeners.' }
  ],
  implementationPlan: [
    { stepNumber: 1, title: 'Clean Fiber Update Queue on Detach', description: 'Modify detachFiber to zero out listener subscriptions.', files: ['packages/react-reconciler/src/ReactFiberWorkLoop.js'], functions: ['detachFiber'], expectedResult: 'Unmounted fibers are garbage-collected immediately.' }
  ],
  testingStrategy: { unitTests: ['Heap snapshot memory delta test in SSR hydration test suite'], integrationTests: ['Mount/unmount loop 10,000 cycles memory cap test'], edgeCases: ['Nested Suspense hydration failure recovery'] },
  risks: { level: 'LOW', items: ['DevTools hook inspection latency'] },
  relatedIssues: [],
  overallConfidence: 89,
  markdownReport: '',
  isDemo: true,
  checklist: [
    { id: 'chk-r1', text: 'Verify heap snapshot before fix', completed: true, order: 1 },
    { id: 'chk-r2', text: 'Add fiber updateQueue wipe in detachFiber()', completed: false, order: 2 }
  ],
  chatMessages: [],
  createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
};

const demoStore = new Map<string, IssueAnalysis>([
  [DEMO_ANALYSIS_142.id, DEMO_ANALYSIS_142],
  [DEMO_ANALYSIS_28410.id, DEMO_ANALYSIS_28410],
]);

type StorageBackend = 'database' | 'local-file';
interface StorageState {
  modePromise?: Promise<StorageBackend>;
  localQueue: Promise<void>;
}

const globalForStorage = globalThis as unknown as { __bugscoutStorageState?: StorageState };
const storageState = globalForStorage.__bugscoutStorageState || { localQueue: Promise.resolve() };
globalForStorage.__bugscoutStorageState = storageState;
const localFilePath = join(process.cwd(), '.bugscout-data', 'analyses.json');

async function getStorageBackend(): Promise<StorageBackend> {
  if (!storageState.modePromise) {
    storageState.modePromise = (async () => {
      if (process.env.NODE_ENV !== 'development') return 'database';
      try {
        await prisma.repository.count();
        await prisma.analysis.findFirst({ select: { aiMode: true, issueSnapshotJson: true } });
        return 'database';
      } catch {
        console.warn('PostgreSQL is unavailable or needs a schema update; using persistent local development storage.');
        return 'local-file';
      }
    })();
  }
  return storageState.modePromise;
}

async function readLocalAnalyses(): Promise<IssueAnalysis[]> {
  try {
    const contents = await readFile(localFilePath, 'utf8');
    const parsed: unknown = JSON.parse(contents);
    if (!Array.isArray(parsed)) throw new Error('Local analysis store must contain a JSON array.');
    return parsed as IssueAnalysis[];
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return Array.from(demoStore.values());
    }
    throw new Error('Could not read local analysis storage.');
  }
}

function withLocalAnalyses<T>(
  operation: (analyses: IssueAnalysis[]) => T | Promise<T>,
  persist = false
): Promise<T> {
  const currentOperation = storageState.localQueue.then(async () => {
    const analyses = await readLocalAnalyses();
    const result = await operation(analyses);
    if (persist) {
      await mkdir(dirname(localFilePath), { recursive: true });
      await writeFile(localFilePath, JSON.stringify(analyses), { encoding: 'utf8', mode: 0o600 });
    }
    return result;
  });
  storageState.localQueue = currentOperation.then(() => undefined, () => undefined);
  return currentOperation;
}

export async function getStorageStatus(): Promise<{
  backend: StorageBackend;
  database: 'connected' | 'unavailable';
  schema: 'ready' | 'needs-update' | 'unknown';
}> {
  const backend = await getStorageBackend();
  if (backend === 'local-file') {
    return { backend, database: 'unavailable', schema: 'unknown' };
  }
  try {
    await prisma.repository.count();
    await prisma.analysis.findFirst({ select: { aiMode: true, issueSnapshotJson: true } });
    return { backend, database: 'connected', schema: 'ready' };
  } catch {
    return { backend, database: 'unavailable', schema: 'needs-update' };
  }
}

const analysisInclude = {
  issue: { include: { repository: true } },
  repository: true,
  checklistItems: { orderBy: { order: 'asc' as const } },
  chatMessages: { orderBy: { createdAt: 'asc' as const } },
} as const;

type StoredAnalysis = Prisma.AnalysisGetPayload<{ include: typeof analysisInclude }>;

function parseJson<T>(value: string): T {
  return JSON.parse(value) as T;
}

function toIssueAnalysis(record: StoredAnalysis): IssueAnalysis {
  const snapshot = record.issueSnapshotJson
    ? parseJson<{ issue: GitHubIssue; repository?: IssueAnalysis['repository'] }>(record.issueSnapshotJson)
    : null;
  const repository = snapshot?.repository || (record.repository ? {
    id: record.repository.id,
    owner: record.repository.owner,
    name: record.repository.name,
    fullName: record.repository.fullName,
    description: record.repository.description || undefined,
    url: record.repository.url,
    isPrivate: record.repository.isPrivate,
    starsCount: record.repository.starsCount,
    forksCount: record.repository.forksCount,
    openIssuesCount: record.repository.openIssuesCount,
    language: record.repository.language || undefined,
  } : undefined);
  const issue: GitHubIssue = snapshot?.issue || {
    id: `issue-${record.issue.id}`,
    number: record.issue.number,
    title: record.issue.title,
    body: record.issue.body || '',
    state: record.issue.state === 'closed' ? 'closed' : 'open',
    url: record.issue.url,
    author: {
      login: record.issue.author,
      avatarUrl: record.issue.authorAvatar || undefined,
    },
    commentsCount: record.issue.commentsCount,
    labels: parseJson<string[]>(record.issue.labelsJson),
    milestone: record.issue.milestone,
    assignee: record.issue.assignee,
    createdAt: (record.issue.githubCreatedAt || record.issue.createdAt).toISOString(),
    repository: {
      owner: record.repository?.owner || 'unknown',
      name: record.repository?.name || 'unknown',
      fullName: record.repository?.fullName || 'unknown/unknown',
    },
  };

  return {
    id: record.id,
    issueId: snapshot?.issue.id || record.issueId,
    issue,
    repository,
    classification: record.classification as IssueAnalysis['classification'],
    classificationConfidence: record.classificationConfidence,
    priority: record.priority as IssueAnalysis['priority'],
    priorityConfidence: record.priorityConfidence,
    problemSummary: record.problemSummary,
    simpleExplanation: record.simpleExplanation,
    rootCause: parseJson<IssueAnalysis['rootCause']>(record.rootCauseJson),
    affectedFiles: parseJson<IssueAnalysis['affectedFiles']>(record.affectedFilesJson),
    affectedFunctions: parseJson<IssueAnalysis['affectedFunctions']>(record.affectedFunctionsJson),
    implementationPlan: parseJson<IssueAnalysis['implementationPlan']>(record.implementationPlanJson),
    testingStrategy: parseJson<IssueAnalysis['testingStrategy']>(record.testingStrategyJson),
    risks: parseJson<IssueAnalysis['risks']>(record.risksJson),
    relatedIssues: parseJson<IssueAnalysis['relatedIssues']>(record.relatedIssuesJson),
    overallConfidence: record.overallConfidence,
    aiMode: record.aiMode === 'live' ? 'live' : 'fallback',
    aiWarning: record.aiWarning || undefined,
    markdownReport: record.markdownReport,
    isDemo: record.isDemo,
    checklist: record.checklistItems.map(item => ({
      id: item.id,
      text: item.text,
      completed: item.completed,
      order: item.order,
    })),
    chatMessages: record.chatMessages.map(message => ({
      id: message.id,
      role: message.role === 'user' ? 'user' : 'assistant',
      content: message.content,
      createdAt: message.createdAt.toISOString(),
    })),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

function toSummary(item: IssueAnalysis): AnalysisSummary {
  return {
    id: item.id,
    issueNumber: item.issue.number,
    issueTitle: item.issue.title,
    repositoryFullName: item.issue.repository.fullName,
    classification: item.classification,
    priority: item.priority,
    overallConfidence: item.overallConfidence,
    createdAt: item.createdAt,
    isDemo: item.isDemo,
  };
}

export async function getAllAnalyses(): Promise<AnalysisSummary[]> {
  if (await getStorageBackend() === 'local-file') {
    return withLocalAnalyses(analyses => analyses
      .map(toSummary)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }
  const records = await prisma.analysis.findMany({ include: analysisInclude, orderBy: { createdAt: 'desc' } });
  const summaries = records.map(record => toSummary(toIssueAnalysis(record)));
  const storedIds = new Set(summaries.map(item => item.id));
  for (const demo of Array.from(demoStore.values())) {
    if (!storedIds.has(demo.id)) summaries.push(toSummary(demo));
  }
  return summaries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getAnalysisById(id: string): Promise<IssueAnalysis | null> {
  if (await getStorageBackend() === 'local-file') {
    return withLocalAnalyses(analyses => analyses.find(analysis => analysis.id === id) || null);
  }
  const demo = demoStore.get(id);
  if (demo) return demo;
  const record = await prisma.analysis.findUnique({ where: { id }, include: analysisInclude });
  return record ? toIssueAnalysis(record) : null;
}

export async function saveAnalysis(analysis: IssueAnalysis): Promise<IssueAnalysis> {
  if (await getStorageBackend() === 'local-file') {
    return withLocalAnalyses(analyses => {
      const existingIndex = analyses.findIndex(item => item.id === analysis.id);
      if (existingIndex >= 0) analyses[existingIndex] = analysis;
      else analyses.push(analysis);
      return analysis;
    }, true);
  }
  const repository = analysis.repository;
  if (!repository) throw new Error('Cannot persist analysis without repository metadata.');

  const runSaveTransaction = () =>
    prisma.$transaction(async transaction => {
    const storedRepository = await transaction.repository.upsert({
      where: { fullName: repository.fullName },
      create: {
        owner: repository.owner,
        name: repository.name,
        fullName: repository.fullName,
        description: repository.description || null,
        url: repository.url,
        isPrivate: repository.isPrivate,
        starsCount: repository.starsCount,
        forksCount: repository.forksCount,
        openIssuesCount: repository.openIssuesCount,
        language: repository.language || null,
      },
      update: {
        description: repository.description || null,
        url: repository.url,
        isPrivate: repository.isPrivate,
        starsCount: repository.starsCount,
        forksCount: repository.forksCount,
        openIssuesCount: repository.openIssuesCount,
        language: repository.language || null,
      },
    });

    const issueRecord = await transaction.issue.findFirst({
      where: { repositoryId: storedRepository.id, number: analysis.issue.number },
      orderBy: { createdAt: 'desc' },
    });
    const issueData = {
      repositoryId: storedRepository.id,
      number: analysis.issue.number,
      title: analysis.issue.title,
      body: analysis.issue.body,
      state: analysis.issue.state,
      url: analysis.issue.url,
      author: analysis.issue.author.login,
      authorAvatar: analysis.issue.author.avatarUrl || null,
      commentsCount: analysis.issue.commentsCount,
      labelsJson: JSON.stringify(analysis.issue.labels),
      milestone: analysis.issue.milestone || null,
      assignee: analysis.issue.assignee || null,
      githubCreatedAt: new Date(analysis.issue.createdAt),
    };
    const storedIssue = issueRecord
      ? await transaction.issue.update({ where: { id: issueRecord.id }, data: issueData })
      : await transaction.issue.create({ data: issueData });

    await transaction.analysis.create({
      data: {
        id: analysis.id,
        issueId: storedIssue.id,
        repositoryId: storedRepository.id,
        classification: analysis.classification,
        classificationConfidence: analysis.classificationConfidence,
        priority: analysis.priority,
        priorityConfidence: analysis.priorityConfidence,
        problemSummary: analysis.problemSummary,
        simpleExplanation: analysis.simpleExplanation,
        rootCauseJson: JSON.stringify(analysis.rootCause),
        affectedFilesJson: JSON.stringify(analysis.affectedFiles),
        affectedFunctionsJson: JSON.stringify(analysis.affectedFunctions),
        implementationPlanJson: JSON.stringify(analysis.implementationPlan),
        testingStrategyJson: JSON.stringify(analysis.testingStrategy),
        risksJson: JSON.stringify(analysis.risks),
        relatedIssuesJson: JSON.stringify(analysis.relatedIssues),
        overallConfidence: analysis.overallConfidence,
        aiMode: analysis.aiMode || 'fallback',
        aiWarning: analysis.aiWarning || null,
        issueSnapshotJson: JSON.stringify({ issue: analysis.issue, repository }),
        markdownReport: analysis.markdownReport,
        isDemo: analysis.isDemo || false,
        checklistItems: {
          create: analysis.checklist.map(item => ({
            id: item.id,
            text: item.text,
            completed: item.completed,
            order: item.order,
          })),
        },
        chatMessages: {
          create: analysis.chatMessages.map(message => ({
            id: message.id,
            role: message.role,
            content: message.content,
            createdAt: new Date(message.createdAt),
          })),
        },
      },
    });
  }, { maxWait: 15000, timeout: 30000 });

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      await runSaveTransaction();
      break;
    } catch (error) {
      if (attempt === 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  return analysis;
}

export async function updateChecklistItem(analysisId: string, itemNumberOrId: string, completed: boolean): Promise<boolean> {
  if (await getStorageBackend() === 'local-file') {
    return withLocalAnalyses(analyses => {
      const analysis = analyses.find(item => item.id === analysisId);
      const checklistItem = analysis?.checklist.find(item => item.id === itemNumberOrId);
      if (!checklistItem) return false;
      checklistItem.completed = completed;
      return true;
    }, true);
  }
  const updated = await prisma.checklistItem.updateMany({
    where: { id: itemNumberOrId, analysisId },
    data: { completed },
  });
  if (updated.count > 0) return true;
  const demo = demoStore.get(analysisId);
  const item = demo?.checklist.find(checklistItem => checklistItem.id === itemNumberOrId);
  if (!item) return false;
  item.completed = completed;
  return true;
}

export async function addChatMessage(analysisId: string, role: 'user' | 'assistant', content: string) {
  if (await getStorageBackend() === 'local-file') {
    return withLocalAnalyses(analyses => {
      const analysis = analyses.find(item => item.id === analysisId);
      if (!analysis) return null;
      const message = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        role,
        content,
        createdAt: new Date().toISOString(),
      };
      analysis.chatMessages.push(message);
      return message;
    }, true);
  }
  const analysis = await prisma.analysis.findUnique({ where: { id: analysisId }, select: { id: true } });
  if (analysis) {
    const message = await prisma.chatMessage.create({
      data: { analysisId, role, content },
    });
    return { id: message.id, role, content, createdAt: message.createdAt.toISOString() };
  }

  const demo = demoStore.get(analysisId);
  if (!demo) return null;
  const message = {
    id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    role,
    content,
    createdAt: new Date().toISOString(),
  };
  demo.chatMessages.push(message);
  return message;
}

export async function deleteAnalysis(id: string): Promise<boolean> {
  if (await getStorageBackend() === 'local-file') {
    return withLocalAnalyses(analyses => {
      const index = analyses.findIndex(item => item.id === id);
      if (index < 0) return false;
      analyses.splice(index, 1);
      return true;
    }, true);
  }
  const deleted = await prisma.analysis.deleteMany({ where: { id } });
  if (deleted.count > 0) return true;
  return demoStore.delete(id);
}

export async function getConnectedRepositories() {
  const analyses = (await getStorageBackend()) === 'local-file'
    ? await withLocalAnalyses(items => items)
    : await prisma.analysis.findMany({
      include: analysisInclude,
    }).then(records => records.map(toIssueAnalysis));
  const repoMap = new Map<string, {
    fullName: string;
    owner: string;
    name: string;
    starsCount: number;
    openIssuesCount: number;
    analyzedCount: number;
    language: string;
  }>();

  for (const item of analyses) {
    const repository = item.repository;
    if (!repository) continue;
    const key = repository.fullName;
    const existing = repoMap.get(key);
    if (existing) {
      existing.analyzedCount += 1;
    } else {
      repoMap.set(key, {
        fullName: key,
        owner: repository.owner,
        name: repository.name,
        starsCount: repository.starsCount,
        openIssuesCount: repository.openIssuesCount,
        analyzedCount: 1,
        language: repository.language || 'Unknown',
      });
    }
  }

  return Array.from(repoMap.values());
}
