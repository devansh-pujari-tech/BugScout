export interface ParsedGitHubUrl {
  owner: string;
  repo: string;
  issueNumber: number;
}

export function parseGitHubUrl(url: string): ParsedGitHubUrl | null {
  if (!url || typeof url !== 'string') return null;

  const trimmed = url.trim();
  // Supported format: https://github.com/{owner}/{repo}/issues/{number}
  const match = trimmed.match(/^https?:\/\/github\.com\/([^\/]+)\/([^\/]+)\/issues\/(\d+)\/?$/i);

  if (!match) return null;

  const [, owner, repo, issueNumberStr] = match;
  const issueNumber = parseInt(issueNumberStr, 10);

  if (isNaN(issueNumber) || issueNumber <= 0) return null;

  return {
    owner,
    repo,
    issueNumber,
  };
}

export function isValidGitHubUrl(url: string): boolean {
  return parseGitHubUrl(url) !== null;
}
