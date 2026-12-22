export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: 'developer' | 'lead' | 'admin';
}

const STORAGE_KEY = 'issuelens_user';
export const AUTH_CHANGE_EVENT = 'bugscout-auth-changed';

export function getCurrentUser(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;
  try {
    const parsed = JSON.parse(stored) as UserProfile;
    if (!parsed || typeof parsed.id !== 'string' || typeof parsed.email !== 'string') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setCurrentUser(user: UserProfile | null) {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export async function fetchCurrentUser(): Promise<UserProfile | null> {
  if (typeof window === 'undefined') return null;
  try {
    const res = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (!res.ok) {
      setCurrentUser(null);
      return null;
    }
    const data = await res.json();
    if (data?.user) {
      setCurrentUser(data.user);
      return data.user as UserProfile;
    }
    setCurrentUser(null);
    return null;
  } catch {
    return getCurrentUser();
  }
}

export async function logoutUser(): Promise<void> {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
    });
  } finally {
    setCurrentUser(null);
  }
}
