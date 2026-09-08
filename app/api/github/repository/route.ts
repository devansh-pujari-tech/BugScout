import { NextRequest, NextResponse } from 'next/server';
import { fetchGitHubRepository } from '@/services/github/repositories';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { owner, repo } = body;

    if (!owner || !repo) {
      return NextResponse.json({ error: 'Owner and repository parameters required' }, { status: 400 });
    }

    const repository = await fetchGitHubRepository(owner, repo);
    return NextResponse.json({ repository });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch repository information' }, { status: 500 });
  }
}
