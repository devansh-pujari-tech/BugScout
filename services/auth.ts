export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: 'developer' | 'lead' | 'admin';
}

const DEFAULT_DEMO_USER: UserProfile = {
  id: 'usr-1',
  name: 'Devansh Principal',
  email: 'dev@issuelens.ai',
  avatarUrl: 'https://avatars.githubusercontent.com/u/101234?v=4',
  role: 'lead',
};

export function getCurrentUser(): UserProfile | null {
  if (typeof window === 'undefined') return DEFAULT_DEMO_USER;
  const stored = localStorage.getItem('issuelens_user');
  if (!stored) return DEFAULT_DEMO_USER;
  try {
    return JSON.parse(stored);
  } catch (e) {
    return DEFAULT_DEMO_USER;
  }
}

export function setCurrentUser(user: UserProfile | null) {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem('issuelens_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('issuelens_user');
  }
}
