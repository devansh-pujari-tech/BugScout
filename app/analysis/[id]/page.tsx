'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AnalysisHeader } from '@/components/analysis/AnalysisHeader';
import { ClassificationCard } from '@/components/analysis/ClassificationCard';
import { ProblemSummary } from '@/components/analysis/ProblemSummary';
import { RootCauseCard } from '@/components/analysis/RootCauseCard';
import { AffectedFiles } from '@/components/analysis/AffectedFiles';
import { FunctionAnalysis } from '@/components/analysis/FunctionAnalysis';
import { ImplementationPlan } from '@/components/analysis/ImplementationPlan';
import { Checklist } from '@/components/analysis/Checklist';
import { TestingStrategy } from '@/components/analysis/TestingStrategy';
import { RiskAnalysis } from '@/components/analysis/RiskAnalysis';
import { RelatedIssues } from '@/components/analysis/RelatedIssues';
import { AIChat } from '@/components/ai/AIChat';
import { LoadingState } from '@/components/common/LoadingState';
import { ErrorState } from '@/components/common/ErrorState';
import { IssueAnalysis } from '@/types/analysis';

export default function AnalysisDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [analysis, setAnalysis] = useState<IssueAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadAnalysis() {
      if (!id) return;
      setIsLoading(true);
      try {
        const res = await fetch(`/api/analysis/${id}`);
        if (!res.ok) {
          throw new Error('Analysis record not found');
        }
        const data = await res.json();
        setAnalysis(data.analysis);
      } catch (e: any) {
        setError(e.message || 'Failed to load analysis dashboard');
      } finally {
        setIsLoading(false);
      }
    }

    loadAnalysis();
  }, [id]);

  if (isLoading) {
    return <LoadingState label="Loading analysis dashboard..." />;
  }

  if (error || !analysis) {
    return (
      <ErrorState
        title="Analysis Not Found"
        message={error || 'The requested analysis could not be located.'}
      />
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <AnalysisHeader analysis={analysis} />

      <ClassificationCard
        classification={analysis.classification}
        classificationConfidence={analysis.classificationConfidence}
        priority={analysis.priority}
        priorityConfidence={analysis.priorityConfidence}
        overallConfidence={analysis.overallConfidence}
      />

      <ProblemSummary
        problemSummary={analysis.problemSummary}
        simpleExplanation={analysis.simpleExplanation}
      />

      <RootCauseCard rootCause={analysis.rootCause} />

      <AffectedFiles files={analysis.affectedFiles} />

      <FunctionAnalysis functions={analysis.affectedFunctions} />

      <ImplementationPlan steps={analysis.implementationPlan} />

      <Checklist analysisId={analysis.id} items={analysis.checklist} />

      <TestingStrategy strategy={analysis.testingStrategy} />

      <RiskAnalysis risks={analysis.risks} />

      <RelatedIssues issues={analysis.relatedIssues} />

      <AIChat analysisId={analysis.id} initialMessages={analysis.chatMessages} />
    </div>
  );
}
