import { NextRequest, NextResponse } from 'next/server';
import { fetchGitHubIssue } from '@/services/github/issues';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, owner, repo, issueNumber } = body;

    if (!url && (!owner || !repo || !issueNumber)) {
      return NextResponse.json({ error: 'Issue URL or owner/repo/number is required' }, { status: 400 });
    }

    const issue = await fetchGitHubIssue(url || owner, repo, issueNumber);
    return NextResponse.json({ issue });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to fetch GitHub issue' }, { status: 500 });
  }
}
