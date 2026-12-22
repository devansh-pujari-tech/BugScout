'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, Plus, Menu, Github, Settings, User as UserIcon } from 'lucide-react';
import { Button } from '../common/Button';
import { AUTH_CHANGE_EVENT, fetchCurrentUser, getCurrentUser, UserProfile } from '@/services/auth';

export const Topbar: React.FC<{ onMenuToggle?: () => void }> = ({ onMenuToggle }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [urlInput, setUrlInput] = useState('');
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    setUser(getCurrentUser());
    fetchCurrentUser().then((verified) => setUser(verified));

    const handleAuthChange = () => setUser(getCurrentUser());
    window.addEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
    window.addEventListener('storage', handleAuthChange);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
    };
  }, [pathname]);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) {
      router.push(`/analyze?url=${encodeURIComponent(urlInput.trim())}`);
    }
  };

  return (
    <header className="h-16 bg-background-secondary/80 backdrop-blur-md border-b border-border sticky top-0 z-30 flex items-center justify-between px-4 md:px-8">
      <div className="flex items-center gap-4 flex-1">
        <button
          onClick={onMenuToggle}
          className="md:hidden text-text-secondary hover:text-text-primary p-2 rounded-lg hover:bg-card"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Bar */}
        <form onSubmit={handleQuickSearch} className="relative w-full max-w-md hidden sm:block">
          <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Paste GitHub Issue URL (e.g. https://github.com/owner/repo/issues/123)..."
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="w-full bg-card text-text-primary text-xs rounded-lg pl-9 pr-4 py-2 border border-border focus:outline-none focus:border-accent-lime/60 focus:ring-1 focus:ring-accent-lime/40 placeholder:text-text-muted transition-all font-mono"
          />
        </form>
      </div>

      <div className="flex items-center gap-3">
        <Link 
          href="/login" 
          className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-card transition-colors border border-transparent hover:border-border" 
          title={user ? `Logged in as ${user.name}` : "Account Login"}
        >
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} className="w-6 h-6 rounded-full border border-accent-lime/50 object-cover" />
          ) : (
            <div className="w-6 h-6 rounded-full bg-background-secondary border border-border flex items-center justify-center text-text-muted">
              <UserIcon className="w-3.5 h-3.5" />
            </div>
          )}
          {user && <span className="text-xs font-mono text-text-primary hidden lg:inline max-w-[100px] truncate">{user.name}</span>}
        </Link>
        <Link href="/settings" className="text-text-muted hover:text-text-primary p-2 rounded-lg hover:bg-card transition-colors">
          <Settings className="w-4 h-4" />
        </Link>
        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
          className="text-text-muted hover:text-text-primary p-2 rounded-lg hover:bg-card transition-colors"
        >
          <Github className="w-4 h-4" />
        </a>
        <Link href="/analyze">
          <Button variant="primary" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
            New Analysis
          </Button>
        </Link>
      </div>
    </header>
  );
};

