import { GitHubFile } from '@/types/github';

export async function fetchRepositoryTree(owner: string, repo: string): Promise<string[]> {
  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'IssueLens-AI-App',
  };

  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/main?recursive=1`, {
      headers,
    });

    if (!res.ok) {
      // Fallback try master branch
      const resMaster = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/master?recursive=1`, {
        headers,
      });
      if (!resMaster.ok) return [];
      const masterData = await resMaster.json();
      return (masterData.tree || []).map((item: any) => item.path);
    }

    const data = await res.json();
    return (data.tree || []).map((item: any) => item.path);
  } catch (e) {
    return [];
  }
}
