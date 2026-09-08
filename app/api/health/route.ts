import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const isNeonConfigured = Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.includes('neon.tech'));
  
  let dbStatus = 'disconnected';
  let dbError: string | null = null;
  let repositoryCount = 0;

  try {
    // Attempt database connection check via Prisma
    repositoryCount = await prisma.repository.count();
    dbStatus = 'connected';
  } catch (err: any) {
    dbStatus = 'error';
    dbError = err?.message || 'Database connection error';
  }

  return NextResponse.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatus,
      type: isNeonConfigured ? 'Neon Serverless PostgreSQL (Port 443)' : 'Local Storage Engine / PostgreSQL',
      repositoryCount,
      error: dbError,
    },
    environment: {
      nodeEnv: process.env.NODE_ENV,
      geminiKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
      githubTokenConfigured: Boolean(process.env.GITHUB_TOKEN),
    },
  });
}
