'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, FolderGit2, ShieldCheck } from 'lucide-react';
import { AnalysisSummary } from '@/types/analysis';
import { Card } from '../common/Card';
import { ClassificationBadge, PriorityBadge } from '../common/Badge';
import { formatDate } from '@/lib/utils';

interface RecentAnalysesProps {
  analyses: AnalysisSummary[];
}

export const RecentAnalyses: React.FC<RecentAnalysesProps> = ({ analyses }) => {
  if (!analyses || analyses.length === 0) {
    return null;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-text-primary tracking-tight">Recent Analyses</h3>
        <Link href="/history" className="text-xs font-mono text-accent-lime hover:underline flex items-center gap-1">
          View all history →
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {analyses.map((item) => (
          <Link key={item.id} href={`/analysis/${item.id}`}>
            <Card hoverable className="h-full flex flex-col justify-between group relative overflow-hidden">
              {item.isDemo && (
                <div className="absolute top-0 right-0 bg-accent-lime/20 text-accent-lime text-[9px] font-mono px-2 py-0.5 rounded-bl-lg font-semibold uppercase">
                  Demo Analysis
                </div>
              )}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1.5 text-xs text-text-muted font-mono truncate">
                    <FolderGit2 className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{item.repositoryFullName}</span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-text-muted group-hover:text-accent-lime transition-colors flex-shrink-0" />
                </div>

                <h4 className="text-sm font-semibold text-text-primary group-hover:text-accent-lime transition-colors line-clamp-2 mb-3">
                  #{item.issueNumber} {item.issueTitle}
                </h4>

                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <ClassificationBadge classification={item.classification} />
                  <PriorityBadge priority={item.priority} />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border/60 text-xs text-text-muted font-mono">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-status-success" />
                  <span className="text-text-primary font-bold">{item.overallConfidence}%</span> confidence
                </span>
                <span>{formatDate(item.createdAt)}</span>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};
