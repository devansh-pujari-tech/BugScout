'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Link2, Edit3, ArrowRight, AlertCircle } from 'lucide-react';
import { Button } from '../common/Button';
import { isValidGitHubUrl } from '@/services/github/client';

interface IssueInputProps {
  initialUrl?: string;
  onFetchPreview: (data: { url?: string; manualTitle?: string; manualDescription?: string; manualRepo?: string }) => void;
  isLoading?: boolean;
}

export const IssueInput: React.FC<IssueInputProps> = ({ initialUrl = '', onFetchPreview, isLoading }) => {
  const [activeTab, setActiveTab] = useState<'url' | 'manual'>('url');
  const [url, setUrl] = useState(initialUrl);
  const [error, setError] = useState<string | null>(null);

  // Manual fields
  const [manualTitle, setManualTitle] = useState('');
  const [manualDescription, setManualDescription] = useState('');
  const [manualRepo, setManualRepo] = useState('my-org/my-app');

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError('Please enter a GitHub Issue URL');
      return;
    }
    if (!isValidGitHubUrl(url.trim())) {
      setError('Format: https://github.com/{owner}/{repo}/issues/{number}');
      return;
    }
    setError(null);
    onFetchPreview({ url: url.trim() });
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim() || !manualDescription.trim()) {
      setError('Title and Description are required for manual input');
      return;
    }
    setError(null);
    onFetchPreview({
      manualTitle: manualTitle.trim(),
      manualDescription: manualDescription.trim(),
      manualRepo: manualRepo.trim(),
    });
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-card mb-8">
      {/* Input Method Tabs */}
      <div className="flex border-b border-border mb-6">
        <button
          onClick={() => { setActiveTab('url'); setError(null); }}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-medium border-b-2 transition-all ${
            activeTab === 'url'
              ? 'border-accent-lime text-accent-lime font-bold'
              : 'border-transparent text-text-muted hover:text-text-primary'
          }`}
        >
          <Link2 className="w-4 h-4" />
          GitHub Issue URL
        </button>
        <button
          onClick={() => { setActiveTab('manual'); setError(null); }}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-medium border-b-2 transition-all ${
            activeTab === 'manual'
              ? 'border-accent-lime text-accent-lime font-bold'
              : 'border-transparent text-text-muted hover:text-text-primary'
          }`}
        >
          <Edit3 className="w-4 h-4" />
          Manual Issue Entry
        </button>
      </div>

      {activeTab === 'url' ? (
        <form onSubmit={handleUrlSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-text-muted mb-2 font-medium">
              Enter GitHub Issue URL
            </label>
            <input
              type="text"
              placeholder="https://github.com/acme/auth-service/issues/142"
              value={url}
              onChange={(e) => { setUrl(e.target.value); if (error) setError(null); }}
              className="w-full bg-background-secondary border border-border rounded-xl px-4 py-3 text-sm text-text-primary font-mono focus:outline-none focus:border-accent-lime focus:ring-1 focus:ring-accent-lime/40 placeholder:text-text-muted transition-all"
            />
            {error && (
              <p className="flex items-center gap-1.5 text-xs text-status-bug mt-2 font-mono">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{error}</span>
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Fetch Issue Preview
            </Button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-text-muted mb-2 font-medium">
              Repository Name (owner/repo)
            </label>
            <input
              type="text"
              placeholder="my-company/backend-service"
              value={manualRepo}
              onChange={(e) => setManualRepo(e.target.value)}
              className="w-full bg-background-secondary border border-border rounded-xl px-4 py-2.5 text-xs text-text-primary font-mono focus:outline-none focus:border-accent-lime focus:ring-1 focus:ring-accent-lime/40"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-text-muted mb-2 font-medium">
              Issue Title
            </label>
            <input
              type="text"
              placeholder="e.g. Session timeout causing HTTP 401 error on active websocket"
              value={manualTitle}
              onChange={(e) => setManualTitle(e.target.value)}
              className="w-full bg-background-secondary border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary focus:outline-none focus:border-accent-lime focus:ring-1 focus:ring-accent-lime/40"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-text-muted mb-2 font-medium">
              Issue Description & Logs
            </label>
            <textarea
              rows={5}
              placeholder="Describe the issue, steps to reproduce, expected behavior, and error tracebacks..."
              value={manualDescription}
              onChange={(e) => setManualDescription(e.target.value)}
              className="w-full bg-background-secondary border border-border rounded-xl p-4 text-xs text-text-primary focus:outline-none focus:border-accent-lime focus:ring-1 focus:ring-accent-lime/40 font-mono"
            />
          </div>

          {error && (
            <p className="flex items-center gap-1.5 text-xs text-status-bug font-mono">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{error}</span>
            </p>
          )}

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Prepare Issue Analysis
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};
