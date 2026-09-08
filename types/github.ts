export interface GitHubIssue {
  id?: string;
  number: number;
  title: string;
  body: string;
  state: 'open' | 'closed';
  url: string;
  author: {
    login: string;
    avatarUrl?: string;
  };
  commentsCount: number;
  labels: string[];
  milestone?: string | null;
  assignee?: string | null;
  createdAt: string;
  updatedAt?: string;
  comments?: GitHubComment[];
  repository: {
    owner: string;
    name: string;
    fullName: string;
  };
}

export interface GitHubComment {
  id: number;
  author: string;
  authorAvatar?: string;
  body: string;
  createdAt: string;
}

export interface GitHubRepository {
  id?: string;
  owner: string;
  name: string;
  fullName: string;
  description?: string;
  url: string;
  isPrivate: boolean;
  starsCount: number;
  forksCount: number;
  openIssuesCount: number;
  language?: string;
}

export interface GitHubFile {
  path: string;
  name: string;
  type: 'file' | 'dir';
  size?: number;
  content?: string;
}

export interface GitHubCommit {
  sha: string;
  message: string;
  author: string;
  date: string;
  url: string;
}
