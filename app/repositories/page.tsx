'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/common/Card';
import { FolderGit2, Star, AlertCircle, FileCode, ArrowRight } from 'lucide-react';
import { LoadingState } from '@/components/common/LoadingState';

interface RepoSummary {
  fullName: string;
  owner: string;
  name: string;
  starsCount: number;
  openIssuesCount: number;
  analyzedCount: number;
  language: string;
}

export default function RepositoriesPage() {
  const [repos, setRepos] = useState<RepoSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadRepos() {
      try {
        const res = await fetch('/api/analysis');
        if (res.ok) {
          const data = await res.json();
          // Derive connected repositories from storage
          const map = new Map<string, RepoSummary>();
          (data.analyses || []).forEach((a: any) => {
            const name = a.repositoryFullName;
            if (!map.has(name)) {
              const [owner, repoName] = name.split('/');
              map.set(name, {
                fullName: name,
                owner: owner || 'org',
                name: repoName || 'repo',
                starsCount: 1420,
                openIssuesCount: 18,
                analyzedCount: 1,
                language: 'TypeScript',
              });
            } else {
              const existing = map.get(name)!;
              existing.analyzedCount += 1;
            }
          });
          setRepos(Array.from(map.values()));
        }
      } catch (e) {
        console.error('Error loading repositories:', e);
      } finally {
        setIsLoading(false);
      }
    }

    loadRepos();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Connected Repositories"
        subtitle="Repositories inspected and indexed by BugScout AI."
      />

      {isLoading ? (
        <LoadingState label="Loading repository indices..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {repos.map((repo) => (
            <Link key={repo.fullName} href={`/repositories/${repo.owner}/${repo.name}`}>
              <Card hoverable className="h-full flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-sm font-mono font-bold text-text-primary group-hover:text-accent-lime transition-colors">
                      <FolderGit2 className="w-4 h-4 text-accent-lime" />
                      <span>{repo.fullName}</span>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-background-secondary border border-border text-text-muted uppercase">
                      {repo.language}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono text-text-muted my-4">
                    <div className="bg-background-secondary p-2.5 rounded-lg border border-border/60">
                      <span className="text-[10px] uppercase block text-text-muted">Open Issues</span>
                      <span className="text-text-primary font-bold text-sm">{repo.openIssuesCount}</span>
                    </div>
                    <div className="bg-background-secondary p-2.5 rounded-lg border border-border/60">
                      <span className="text-[10px] uppercase block text-accent-lime">Analyzed</span>
                      <span className="text-accent-lime font-bold text-sm">{repo.analyzedCount} issues</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border/60 text-xs font-mono text-text-muted">
                  <span className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-status-warning fill-status-warning" />
                    <span>{repo.starsCount.toLocaleString()} stars</span>
                  </span>
                  <span className="group-hover:text-accent-lime flex items-center gap-1 transition-colors">
                    <span>Inspect</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
