import { GitHubIssue } from '@/types/github';

export interface RepositorySourceFile {
  path: string;
  content: string;
}

export interface RepositoryContext {
  files: RepositorySourceFile[];
  warning?: string;
}

const SOURCE_FILE = /\.(?:c|cc|cpp|cs|go|h|hpp|java|js|jsx|mjs|php|py|rb|rs|scala|sh|sql|svelte|swift|ts|tsx|vue)$/i;
const IGNORED_PATH = /(^|\/)(node_modules|vendor|dist|build|coverage|\.git|\.next)(\/|$)|\.(?:lock|min\.[^.]+)$/i;
const MAX_FILES = 6;
const MAX_FILE_CHARS = 6000;
const MAX_CONTEXT_CHARS = 24000;

function githubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'BugScout-AI-App',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

function relevance(path: string, issueText: string): number {
  const words = new Set(issueText.toLowerCase().match(/[a-z0-9_]{3,}/g) || []);
  const pathParts = path.toLowerCase().replace(/[^a-z0-9_./-]/g, ' ').split(/[/. _-]+/);
  return pathParts.reduce((score, part) => score + (words.has(part) ? 2 : 0), 0);
}

export async function fetchRepositoryContext(issue: GitHubIssue): Promise<RepositoryContext> {
  const { owner, name } = issue.repository;
  const baseUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;

  try {
    const repoResponse = await fetch(baseUrl, {
      headers: githubHeaders(),
      signal: AbortSignal.timeout(10000),
      cache: 'no-store',
    });
    if (!repoResponse.ok) {
      return { files: [], warning: `Repository code context unavailable (GitHub returned ${repoResponse.status}).` };
    }
    const repository = await repoResponse.json() as { default_branch?: string };
    if (!repository.default_branch) {
      return { files: [], warning: 'Repository code context unavailable (default branch was not provided).'};
    }

    const treeResponse = await fetch(
      `${baseUrl}/git/trees/${encodeURIComponent(repository.default_branch)}?recursive=1`,
      { headers: githubHeaders(), signal: AbortSignal.timeout(15000), cache: 'no-store' }
    );
    if (!treeResponse.ok) {
      return { files: [], warning: `Repository file tree unavailable (GitHub returned ${treeResponse.status}).` };
    }
    const tree = await treeResponse.json() as {
      truncated?: boolean;
      tree?: { path: string; type: string }[];
    };
    const issueText = `${issue.title} ${issue.body} ${(issue.comments || []).map(comment => comment.body).join(' ')}`;
    const candidates = (tree.tree || [])
      .filter(item => item.type === 'blob' && SOURCE_FILE.test(item.path) && !IGNORED_PATH.test(item.path))
      .map(item => ({ path: item.path, score: relevance(item.path, issueText) }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score || a.path.localeCompare(b.path))
      .slice(0, MAX_FILES);

    const files: RepositorySourceFile[] = [];
    let totalChars = 0;
    for (const candidate of candidates) {
      if (totalChars >= MAX_CONTEXT_CHARS) break;
      const response = await fetch(`${baseUrl}/contents/${candidate.path.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(repository.default_branch)}`, {
        headers: githubHeaders(),
        signal: AbortSignal.timeout(10000),
        cache: 'no-store',
      });
      if (!response.ok) continue;
      const content = await response.json() as { type?: string; encoding?: string; content?: string; size?: number };
      if (content.type !== 'file' || content.encoding !== 'base64' || !content.content || (content.size || 0) > 100000) continue;
      const source = Buffer.from(content.content.replace(/\s/g, ''), 'base64').toString('utf8');
      const remaining = MAX_CONTEXT_CHARS - totalChars;
      const text = source.slice(0, Math.min(MAX_FILE_CHARS, remaining));
      if (!text.trim()) continue;
      files.push({ path: candidate.path, content: text });
      totalChars += text.length;
    }

    const warning = files.length === 0
      ? 'No relevant repository source files could be retrieved; analysis is based on issue text only.'
      : tree.truncated
        ? 'GitHub returned a truncated repository tree; code context may be incomplete.'
        : undefined;
    return { files, warning };
  } catch (error) {
    const reason = error instanceof Error && error.name === 'TimeoutError'
      ? 'request timed out'
      : 'request failed';
    return { files: [], warning: `Repository code context unavailable (${reason}).` };
  }
}
