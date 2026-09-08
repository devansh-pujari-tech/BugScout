import React from 'react';
import { Card, CardHeader } from '../common/Card';
import { RelatedIssue } from '@/types/analysis';
import { GitPullRequest, ExternalLink, AlertCircle } from 'lucide-react';

interface RelatedIssuesProps {
  issues: RelatedIssue[];
}

export const RelatedIssues: React.FC<RelatedIssuesProps> = ({ issues }) => {
  if (!issues || issues.length === 0) return null;

  return (
    <Card className="mb-6">
      <CardHeader
        title="Related Issues & Pull Requests"
        subtitle="Prior discussions, similar tickets, or architectural PRs"
      />

      <div className="space-y-3">
        {issues.map((rel) => (
          <a
            key={rel.number}
            href={rel.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between p-3.5 rounded-xl bg-background-secondary border border-border hover:border-accent-lime/40 text-xs font-mono group transition-all"
          >
            <div className="flex items-center gap-3">
              <span className="text-accent-lime font-bold">#{rel.number}</span>
              <div>
                <h5 className="text-text-primary font-sans font-medium group-hover:text-accent-lime transition-colors">
                  {rel.title}
                </h5>
                <span className="text-[11px] text-text-muted">{rel.relevance}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] bg-card border border-border text-text-muted uppercase">
                {rel.state}
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-text-muted group-hover:text-accent-lime" />
            </div>
          </a>
        ))}
      </div>
    </Card>
  );
};
