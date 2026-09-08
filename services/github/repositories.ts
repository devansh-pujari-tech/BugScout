import { GitHubRepository } from '@/types/github';

export async function fetchGitHubRepository(owner: string, repo: string): Promise<GitHubRepository> {
  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'IssueLens-AI-App',
  };

  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
      headers,
      next: { revalidate: 3600 }
    });

    if (!res.ok) {
      return {
        owner,
        name: repo,
        fullName: `${owner}/${repo}`,
        url: `https://github.com/${owner}/${repo}`,
        isPrivate: false,
        starsCount: 0,
        forksCount: 0,
        openIssuesCount: 0,
        language: 'TypeScript',
      };
    }

    const data = await res.json();
    return {
      id: `repo-${data.id}`,
      owner: data.owner.login,
      name: data.name,
      fullName: data.full_name,
      description: data.description || '',
      url: data.html_url,
      isPrivate: data.private,
      starsCount: data.stargazers_count,
      forksCount: data.forks_count,
      openIssuesCount: data.open_issues_count,
      language: data.language || 'TypeScript',
    };
  } catch (e) {
    return {
      owner,
      name: repo,
      fullName: `${owner}/${repo}`,
      url: `https://github.com/${owner}/${repo}`,
      isPrivate: false,
      starsCount: 0,
      forksCount: 0,
      openIssuesCount: 0,
      language: 'TypeScript',
    };
  }
}
