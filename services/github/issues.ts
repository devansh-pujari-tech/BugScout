import { GitHubIssue, GitHubComment } from '@/types/github';
import { parseGitHubUrl } from './client';

export class GitHubIssueError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'GitHubIssueError';
  }
}

export async function fetchGitHubIssue(urlOrOwner: string, repoName?: string, issueNum?: number): Promise<GitHubIssue> {
  let owner = '';
  let repo = '';
  let issueNumber = 0;

  if (repoName && issueNum) {
    owner = urlOrOwner;
    repo = repoName;
    issueNumber = issueNum;
  } else {
    const parsed = parseGitHubUrl(urlOrOwner);
    if (!parsed) {
      throw new GitHubIssueError("Invalid GitHub issue URL format. Expected: https://github.com/{owner}/{repo}/issues/{number}", 400);
    }
    owner = parsed.owner;
    repo = parsed.repo;
    issueNumber = parsed.issueNumber;
  }

  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'IssueLens-AI-App',
  };

  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
    headers['X-GitHub-Api-Version'] = '2022-11-28';
  }

  try {
    const issueRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues/${issueNumber}`, {
      headers,
      signal: AbortSignal.timeout(10000),
      cache: 'no-store',
    });

    if (issueRes.status === 404) {
      throw new GitHubIssueError(`GitHub issue #${issueNumber} was not found in ${owner}/${repo}, or the repository is private and GITHUB_TOKEN lacks access.`, 404);
    }

    if (issueRes.status === 403 || issueRes.status === 429) {
      throw new GitHubIssueError(`GitHub API rate limit or access restriction prevented fetching ${owner}/${repo}#${issueNumber}. Configure GITHUB_TOKEN and retry.`, 429);
    }

    if (!issueRes.ok) {
      throw new GitHubIssueError(`GitHub could not fetch issue #${issueNumber} (${issueRes.status}).`, 502);
    }

    const data = await issueRes.json();

    // Fetch comments
    let comments: GitHubComment[] = [];
    if (data.comments > 0) {
      try {
        const commentsRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues/${issueNumber}/comments?per_page=10`, {
          headers,
          signal: AbortSignal.timeout(10000),
          cache: 'no-store',
        });
        if (commentsRes.ok) {
          const commentsData = await commentsRes.json();
          comments = commentsData.map((c: any) => ({
            id: c.id,
            author: c.user?.login || 'unknown',
            authorAvatar: c.user?.avatar_url,
            body: c.body || '',
            createdAt: c.created_at,
          }));
        }
      } catch (e) {
        console.warn('Could not fetch comments:', e);
      }
    }

    return {
      id: `gh-${data.id}`,
      number: data.number,
      title: data.title || `Issue #${data.number}`,
      body: data.body || 'No description provided in this issue.',
      state: data.state === 'closed' ? 'closed' : 'open',
      url: data.html_url,
      author: {
        login: data.user?.login || 'unknown',
        avatarUrl: data.user?.avatar_url,
      },
      commentsCount: data.comments || 0,
      labels: Array.isArray(data.labels) ? data.labels.map((l: any) => typeof l === 'string' ? l : l.name) : [],
      milestone: data.milestone ? data.milestone.title : null,
      assignee: data.assignee ? data.assignee.login : null,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      comments,
      repository: {
        owner,
        name: repo,
        fullName: `${owner}/${repo}`,
      },
    };
  } catch (error) {
    if (error instanceof GitHubIssueError) throw error;
    const message = error instanceof Error && error.name === 'TimeoutError'
      ? 'GitHub issue request timed out. Please retry.'
      : 'Could not connect to GitHub to fetch this issue. Please retry.';
    throw new GitHubIssueError(message, 502);
  }
}
