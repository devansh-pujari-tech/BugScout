import { NextRequest, NextResponse } from 'next/server';
import { fetchGitHubIssue, GitHubIssueError } from '@/services/github/issues';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, owner, repo, issueNumber } = body;

    if (!url && (!owner || !repo || !issueNumber)) {
      return NextResponse.json({ error: 'Issue URL or owner/repo/number is required' }, { status: 400 });
    }

    const issue = await fetchGitHubIssue(url || owner, repo, issueNumber);
    return NextResponse.json({ issue });
  } catch (error) {
    const status = error instanceof GitHubIssueError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Failed to fetch GitHub issue';
    return NextResponse.json({ error: message }, { status });
  }
}
