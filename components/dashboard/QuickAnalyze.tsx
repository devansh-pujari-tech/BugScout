'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Sparkles, AlertCircle } from 'lucide-react';
import { Button } from '../common/Button';
import { isValidGitHubUrl } from '@/services/github/client';

export const QuickAnalyze: React.FC = () => {
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError('Please enter a GitHub Issue URL.');
      return;
    }
    if (!isValidGitHubUrl(url.trim())) {
      setError("Format: https://github.com/{owner}/{repo}/issues/{number}");
      return;
    }
    setError(null);
    router.push(`/analyze?url=${encodeURIComponent(url.trim())}`);
  };

  const loadDemo = (demoUrl: string) => {
    setUrl(demoUrl);
    setError(null);
    router.push(`/analyze?url=${encodeURIComponent(demoUrl)}`);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 mb-8 shadow-card relative overflow-hidden">
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-accent-lime/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="flex items-center gap-2 mb-3">
        <span className="w-2 h-2 rounded-full bg-accent-lime animate-pulse" />
        <span className="text-xs font-mono uppercase tracking-wider text-accent-lime font-semibold">
          AI Engineering Inspector
        </span>
      </div>

      <h2 className="text-xl sm:text-2xl font-bold text-text-primary mb-2 tracking-tight">
        Analyze a GitHub Issue
      </h2>
      <p className="text-xs sm:text-sm text-text-secondary mb-6 max-w-xl">
        Enter any public or private GitHub issue URL to inspect the root cause, identify affected codebase files, and generate an implementation plan.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider text-text-muted mb-2 font-medium">
            GitHub Issue URL
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="https://github.com/facebook/react/issues/28410"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              className="flex-1 bg-background-secondary border border-border rounded-xl px-4 py-3 text-sm text-text-primary font-mono focus:outline-none focus:border-accent-lime focus:ring-1 focus:ring-accent-lime/40 placeholder:text-text-muted transition-all"
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="sm:w-auto w-full font-semibold"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Analyze Issue
            </Button>
          </div>
          {error && (
            <p className="flex items-center gap-1.5 text-xs text-status-bug mt-2 font-mono">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{error}</span>
            </p>
          )}
        </div>

        {/* Quick Demo Launchers */}
        <div className="pt-2 border-t border-border/50 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-text-muted font-mono text-[11px]">Try realistic demos:</span>
          <button
            type="button"
            onClick={() => loadDemo('https://github.com/acme/auth-service/issues/142')}
            className="px-2.5 py-1 rounded-md bg-background-secondary hover:bg-card-hover border border-border text-text-secondary hover:text-accent-lime font-mono text-[11px] transition-colors"
          >
            acme/auth-service#142 (Login Password Reset)
          </button>
          <button
            type="button"
            onClick={() => loadDemo('https://github.com/facebook/react/issues/28410')}
            className="px-2.5 py-1 rounded-md bg-background-secondary hover:bg-card-hover border border-border text-text-secondary hover:text-accent-lime font-mono text-[11px] transition-colors"
          >
            facebook/react#28410 (Hydration Leak)
          </button>
        </div>
      </form>
    </div>
  );
};
