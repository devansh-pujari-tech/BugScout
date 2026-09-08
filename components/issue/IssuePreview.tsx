'use client';

import React from 'react';
import { GitHubIssue } from '@/types/github';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { Sparkles, MessageSquare, Calendar, User, GitPullRequest, ExternalLink } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface IssuePreviewProps {
  issue: GitHubIssue;
  onStartAnalysis: () => void;
  isAnalyzing?: boolean;
}

export const IssuePreview: React.FC<IssuePreviewProps> = ({ issue, onStartAnalysis, isAnalyzing }) => {
  return (
    <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-card space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="lime" size="sm">
              #{issue.number}
            </Badge>
            <span className="text-xs font-mono text-text-muted">{issue.repository.fullName}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono bg-status-success/15 text-status-success uppercase font-semibold">
              ● {issue.state}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
            {issue.title}
          </h2>
        </div>

        <a
          href={issue.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-text-muted hover:text-accent-lime transition-colors"
        >
          <span>View on GitHub</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Metadata Badges Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-background-secondary/60 border border-border/80 text-xs">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-text-muted" />
          <div>
            <p className="text-[10px] font-mono text-text-muted uppercase">Author</p>
            <p className="font-semibold text-text-primary">@{issue.author.login}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-text-muted" />
          <div>
            <p className="text-[10px] font-mono text-text-muted uppercase">Created</p>
            <p className="font-semibold text-text-primary">{formatDate(issue.createdAt)}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-text-muted" />
          <div>
            <p className="text-[10px] font-mono text-text-muted uppercase">Comments</p>
            <p className="font-semibold text-text-primary">{issue.commentsCount} comments</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <GitPullRequest className="w-4 h-4 text-text-muted" />
          <div>
            <p className="text-[10px] font-mono text-text-muted uppercase">Milestone</p>
            <p className="font-semibold text-text-primary">{issue.milestone || 'None'}</p>
          </div>
        </div>
      </div>

      {/* Labels */}
      {issue.labels && issue.labels.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono text-text-muted">Labels:</span>
          {issue.labels.map((label) => (
            <Badge key={label} variant="outline" size="sm">
              {label}
            </Badge>
          ))}
        </div>
      )}

      {/* Issue Body Description */}
      <div>
        <h4 className="text-xs font-mono uppercase tracking-wider text-text-muted mb-3 font-semibold">
          Issue Description
        </h4>
        <div className="bg-background-secondary border border-border rounded-xl p-5 text-xs text-text-primary font-mono whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
          {issue.body}
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-4 border-t border-border flex justify-end">
        <Button
          variant="primary"
          size="lg"
          onClick={onStartAnalysis}
          isLoading={isAnalyzing}
          leftIcon={<Sparkles className="w-4 h-4 fill-background" />}
        >
          Start AI Analysis →
        </Button>
      </div>
    </div>
  );
};
