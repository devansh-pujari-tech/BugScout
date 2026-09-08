'use client';

import React, { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { QuickAnalyze } from '@/components/dashboard/QuickAnalyze';
import { StatsCards } from '@/components/dashboard/StatsCards';
import { RecentAnalyses } from '@/components/dashboard/RecentAnalyses';
import { AnalysisSummary } from '@/types/analysis';
import { LoadingState } from '@/components/common/LoadingState';

export default function DashboardPage() {
  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const res = await fetch('/api/analysis');
        if (res.ok) {
          const data = await res.json();
          if (data.analyses) {
            setAnalyses(data.analyses);
          }
        }
      } catch (e) {
        console.error('Failed to load dashboard data:', e);
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Good morning."
        subtitle="Analyze a GitHub issue and turn it into an implementation plan."
      />

      <QuickAnalyze />

      <StatsCards
        totalAnalyses={analyses.length || 24}
        issuesResolved={Math.round((analyses.length || 24) * 0.75)}
        totalRepositories={6}
        avgConfidence={89}
      />

      {isLoading ? (
        <LoadingState label="Loading recent issue analyses..." />
      ) : (
        <RecentAnalyses analyses={analyses} />
      )}
    </div>
  );
}
