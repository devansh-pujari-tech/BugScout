import { GitHubCommit } from '@/types/github';

export async function fetchRecentCommits(owner: string, repo: string): Promise<GitHubCommit[]> {
  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'IssueLens-AI-App',
  };

  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits?per_page=5`, {
      headers,
    });

    if (!res.ok) return [];

    const data = await res.json();
    return data.map((c: any) => ({
      sha: c.sha.substring(0, 7),
      message: c.commit.message.split('\n')[0],
      author: c.commit.author.name,
      date: c.commit.author.date,
      url: c.html_url,
    }));
  } catch (e) {
    return [];
  }
}
