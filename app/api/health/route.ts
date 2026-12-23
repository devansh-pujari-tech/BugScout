import { NextResponse } from 'next/server';
import { checkAIAvailability, getActiveAIProviderInfo } from '@/services/ai/provider';
import { getStorageStatus } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  const storage = await getStorageStatus();
  const isNeonConfigured = Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.includes('neon.tech'));
  const aiInfo = getActiveAIProviderInfo();
  const aiReachability = await checkAIAvailability();
  const ready = storage.backend === 'local-file' ||
    (storage.database === 'connected' && storage.schema === 'ready');

  return NextResponse.json({
    status: ready ? 'online' : 'degraded',
    timestamp: new Date().toISOString(),
    database: {
      status: storage.database,
      type: isNeonConfigured ? 'Neon Serverless PostgreSQL' : 'PostgreSQL',
      schema: storage.schema,
    },
    storage: {
      backend: storage.backend,
      persistent: true,
      note: storage.backend === 'local-file'
        ? 'Using local development file storage because PostgreSQL is unavailable or its schema needs updating.'
        : 'Using PostgreSQL.',
    },
    ai: {
      provider: aiInfo.provider,
      model: aiInfo.model,
      reachability: aiReachability,
    },
    environment: {
      nodeEnv: process.env.NODE_ENV,
      aiKeyConfigured: aiInfo.configured,
      geminiKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
      openRouterKeyConfigured: Boolean(process.env.OPENROUTER_API_KEY || process.env.NVIDIA_API_KEY),
      githubTokenConfigured: Boolean(process.env.GITHUB_TOKEN),
    },
  }, { status: ready ? 200 : 503 });
}
