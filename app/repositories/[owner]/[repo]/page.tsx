'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/common/Card';
import { FolderGit2, Star, GitFork, ExternalLink, ArrowLeft, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { AnalysisSummary } from '@/types/analysis';
import { RecentAnalyses } from '@/components/dashboard/RecentAnalyses';

export default function RepositoryDetailPage() {
  const params = useParams();
  const owner = params?.owner as string;
  const repo = params?.repo as string;
  const fullName = `${owner}/${repo}`;

  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);

  useEffect(() => {
    async function loadRepoAnalyses() {
      try {
        const res = await fetch('/api/analysis');
        if (res.ok) {
          const data = await res.json();
          const repoItems = (data.analyses || []).filter(
            (a: any) => a.repositoryFullName?.toLowerCase() === fullName.toLowerCase()
          );
          setAnalyses(repoItems);
        }
      } catch (e) {
        console.error('Error loading repository detail:', e);
      }
    }

    loadRepoAnalyses();
  }, [fullName]);

  return (
    <div className="space-y-6">
      <Link href="/repositories" className="text-xs font-mono text-text-muted hover:text-accent-lime flex items-center gap-1">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to repositories</span>
      </Link>

      <PageHeader
        title={fullName}
        subtitle="Repository architecture index and engineering analysis history."
        action={
          <a href={`https://github.com/${fullName}`} target="_blank" rel="noreferrer">
            <Button variant="secondary" size="sm" rightIcon={<ExternalLink className="w-3.5 h-3.5" />}>
              GitHub Repository
            </Button>
          </a>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <span className="text-[10px] font-mono uppercase text-text-muted">Primary Language</span>
          <p className="text-lg font-bold text-text-primary font-mono mt-1">TypeScript</p>
        </Card>
        <Card className="p-4">
          <span className="text-[10px] font-mono uppercase text-text-muted">Stars</span>
          <p className="text-lg font-bold text-text-primary font-mono mt-1 flex items-center gap-1">
            <Star className="w-4 h-4 text-status-warning fill-status-warning" />
            1,420
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-[10px] font-mono uppercase text-text-muted">Forks</span>
          <p className="text-lg font-bold text-text-primary font-mono mt-1 flex items-center gap-1">
            <GitFork className="w-4 h-4 text-text-muted" />
            230
          </p>
        </Card>
        <Card className="p-4 border-accent-lime/40">
          <span className="text-[10px] font-mono uppercase text-accent-lime">Analyzed Issues</span>
          <p className="text-lg font-bold text-accent-lime font-mono mt-1">
            {analyses.length} Total
          </p>
        </Card>
      </div>

      <div className="pt-4">
        <RecentAnalyses analyses={analyses} />
      </div>
    </div>
  );
}
