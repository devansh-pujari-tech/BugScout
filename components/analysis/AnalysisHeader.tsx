'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Download, Sparkles, Check, FileText } from 'lucide-react';
import { Button } from '../common/Button';
import { IssueAnalysis } from '@/types/analysis';

interface AnalysisHeaderProps {
  analysis: IssueAnalysis;
}

export const AnalysisHeader: React.FC<AnalysisHeaderProps> = ({ analysis }) => {
  const [copied, setCopied] = useState(false);
  const issue = analysis.issue;

  const handleDownloadMarkdown = () => {
    window.open(`/api/export/${analysis.id}`, '_blank');
  };

  const handleCopyMarkdown = () => {
    if (analysis.markdownReport) {
      navigator.clipboard.writeText(analysis.markdownReport);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-border mb-6 gap-4">
      <div>
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <span className="text-xs font-mono font-bold text-accent-lime">
            #{issue.number}
          </span>
          <span className="text-xs font-mono text-text-muted">/</span>
          <Link
            href={`/repositories/${issue.repository.owner}/${issue.repository.name}`}
            className="text-xs font-mono text-text-muted hover:text-text-primary transition-colors"
          >
            {issue.repository.fullName}
          </Link>
          {analysis.isDemo && (
            <span className="px-2 py-0.5 rounded bg-accent-lime/20 text-accent-lime text-[10px] font-mono font-semibold uppercase">
              Demo Analysis
            </span>
          )}
          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase ${
            analysis.aiMode === 'live'
              ? 'bg-status-success/15 text-status-success'
              : 'bg-status-warning/15 text-status-warning'
          }`}>
            {analysis.aiMode === 'live'
              ? analysis.aiWarning ? 'Live AI · limited context' : 'Live AI'
              : 'Limited fallback'}
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
          {issue.title}
        </h1>
        {(analysis.aiMode !== 'live' || analysis.aiWarning) && (
          <p role="status" className="mt-2 max-w-3xl text-xs text-status-warning">
            {analysis.aiMode === 'live'
              ? `Context note: ${analysis.aiWarning}`
              : analysis.aiWarning || 'This report was generated without a verified live AI response. Confirm findings against the repository before implementing changes.'}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2.5 flex-wrap">
        <a href={issue.url} target="_blank" rel="noreferrer">
          <Button variant="secondary" size="sm" rightIcon={<ExternalLink className="w-3.5 h-3.5" />}>
            Open on GitHub
          </Button>
        </a>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleCopyMarkdown}
          leftIcon={copied ? <Check className="w-3.5 h-3.5 text-status-success" /> : <FileText className="w-3.5 h-3.5" />}
        >
          {copied ? 'Copied MD!' : 'Copy MD'}
        </Button>

        <Button
          variant="primary"
          size="sm"
          onClick={handleDownloadMarkdown}
          leftIcon={<Download className="w-3.5 h-3.5 fill-background" />}
        >
          Export issue-analysis.md
        </Button>
      </div>
    </div>
  );
};
