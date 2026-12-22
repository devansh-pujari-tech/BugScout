'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  PlusCircle, 
  FolderGit2, 
  History, 
  Bot, 
  Settings, 
  Sparkles,
  ChevronRight,
  Layers,
  LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  AUTH_CHANGE_EVENT,
  fetchCurrentUser,
  getCurrentUser,
  logoutUser,
  UserProfile,
} from '@/services/auth';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const router = useRouter();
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

  const handleLogout = async () => {
    await logoutUser();
    onClose?.();
    router.replace('/login');
    router.refresh();
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((part) => part.charAt(0).toUpperCase())
        .slice(0, 2)
        .join('')
    : 'GU';

  const navGroups = [
    {
      label: 'ANALYZE',
      items: [
        {
          name: '+ New Analysis',
          href: '/analyze',
          icon: PlusCircle,
          highlight: true,
        },
      ],
    },
    {
      label: 'PROJECT',
      items: [
        {
          name: 'Dashboard',
          href: '/dashboard',
          icon: Layers,
        },
        {
          name: 'Repositories',
          href: '/repositories',
          icon: FolderGit2,
        },
        {
          name: 'History',
          href: '/history',
          icon: History,
        },
      ],
    },
    {
      label: 'TOOLS',
      items: [
        {
          name: 'AI Assistant',
          href: '/analysis/demo-analysis-142',
          icon: Bot,
        },
      ],
    },
    {
      label: 'SETTINGS',
      items: [
        {
          name: 'Settings',
          href: '/settings',
          icon: Settings,
        },
      ],
    },
  ];

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-background-secondary border-r border-border flex flex-col justify-between transition-transform duration-300 md:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}
    >
      <div>
        {/* Logo / Header */}
        <div className="h-16 px-6 border-b border-border flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-accent-lime text-background flex items-center justify-center font-bold shadow-glow-lime group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4 text-background fill-background" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base text-text-primary tracking-tight group-hover:text-accent-lime transition-colors">
                IssueLens
              </span>
              <span className="text-[10px] font-mono text-text-muted">by BugScout AI</span>
            </div>
          </Link>
          {onClose && (
            <button onClick={onClose} className="md:hidden text-text-muted hover:text-text-primary p-1">
              ✕
            </button>
          )}
        </div>

        {/* Navigation Sections */}
        <nav className="p-4 space-y-6 overflow-y-auto max-h-[calc(100vh-140px)]">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              <h4 className="px-3 text-[10px] font-mono uppercase tracking-wider text-text-muted font-semibold mb-2">
                {group.label}
              </h4>
              {group.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
                const Icon = item.icon;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all group",
                      isActive
                        ? "bg-card text-accent-lime border border-accent-lime/30 shadow-sm font-semibold"
                        : ('highlight' in item && item.highlight)
                        ? "bg-accent-lime/10 text-accent-lime hover:bg-accent-lime/20 border border-accent-lime/20 font-semibold"
                        : "text-text-secondary hover:text-text-primary hover:bg-card-hover"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      {isActive && <span className="text-accent-lime font-bold">▸</span>}
                      <Icon className={cn("w-4 h-4 transition-colors", isActive ? "text-accent-lime" : "text-text-muted group-hover:text-text-primary")} />
                      <span>{item.name}</span>
                    </div>
                    {isActive && <ChevronRight className="w-3.5 h-3.5 text-accent-lime" />}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Footer User/Status card */}
      <div className="p-4 border-t border-border bg-card/40 flex items-center justify-between gap-2">
        <Link href="/login" className="flex items-center justify-between group hover:bg-card-hover p-1.5 rounded-lg transition-colors min-w-0 flex-1">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-accent-muted text-accent-lime flex items-center justify-center font-mono font-bold text-xs">
                {initials}
              </div>
              {user && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-status-success rounded-full ring-2 ring-background-secondary" />
              )}
            </div>
            <div className="flex flex-col text-xs overflow-hidden">
              <span className="font-medium text-text-primary group-hover:text-accent-lime transition-colors truncate">
                {user ? user.name : 'Guest User'}
              </span>
              <span className="text-[10px] text-text-muted font-mono truncate">
                {user ? user.email : 'Sign In'}
              </span>
            </div>
          </div>
        </Link>
        {user && (
          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            aria-label="Sign Out"
            className="p-1.5 rounded-lg text-text-muted hover:text-status-bug hover:bg-card-hover transition-colors flex-shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
};
