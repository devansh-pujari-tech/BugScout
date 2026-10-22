'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PageHeader } from '@/components/layout/PageHeader';
import { IssueInput } from '@/components/issue/IssueInput';
import { IssuePreview } from '@/components/issue/IssuePreview';
import { AIThinkingState } from '@/components/ai/AIThinkingState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { GitHubIssue } from '@/types/github';

function AnalyzeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialUrl = searchParams.get('url') || '';

  const [step, setStep] = useState<'input' | 'preview' | 'analyzing'>('input');
  const [issuePreview, setIssuePreview] = useState<GitHubIssue | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState(false);

  // Auto-fetch preview if URL query parameter is passed
  useEffect(() => {
    if (initialUrl && !issuePreview && !isFetching) {
      handleFetchPreview({ url: initialUrl });
    }
  }, [initialUrl]);

  const handleFetchPreview = async (params: { url?: string; manualTitle?: string; manualDescription?: string; manualRepo?: string }) => {
    setIsFetching(true);
    setError(null);

    try {
      if (params.url) {
        const res = await fetch('/api/github/issue', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: params.url }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to fetch issue preview');
        }

        setIssuePreview(data.issue);
        setStep('preview');
      } else if (params.manualTitle && params.manualDescription) {
        const repoName = params.manualRepo || 'custom/repo';
        const [owner, name] = repoName.split('/');
        setIssuePreview({
          id: `manual-preview`,
          number: 101,
          title: params.manualTitle,
          body: params.manualDescription,
          state: 'open',
          url: `https://github.com/${repoName}/issues/101`,
          author: { login: 'developer' },
          commentsCount: 0,
          labels: ['manual-entry'],
          createdAt: new Date().toISOString(),
          repository: {
            owner: owner || 'custom',
            name: name || 'repo',
            fullName: repoName,
          }
        });
        setStep('preview');
      }
    } catch (e: any) {
      setError(e.message || 'Could not fetch issue. Please check the URL.');
    } finally {
      setIsFetching(false);
    }
  };

  const handleStartAnalysis = () => {
    setStep('analyzing');
  };

  const handleAnalysisAnimationComplete = async () => {
    try {
      const res = await fetch('/api/analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: issuePreview?.url,
          manualTitle: issuePreview?.title,
          manualDescription: issuePreview?.body,
          manualRepo: issuePreview?.repository.fullName,
          isManual: issuePreview?.id === 'manual-preview',
        }),
      });

      const data = await res.json();
      if (res.ok && data.analysis?.id) {
        router.push(`/analysis/${data.analysis.id}`);
      } else {
        throw new Error(data.error || 'Analysis failed');
      }
    } catch (e: any) {
      setError(e.message || 'AI Analysis failed to generate');
      setStep('preview');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="New Issue Analysis"
        subtitle="Fetch any GitHub issue and let BugScout AI extract engineering insights."
      />

      {error && (
        <ErrorState
          title="Analysis Error"
          message={error}
          onRetry={() => setError(null)}
        />
      )}

      {step === 'input' && (
        <IssueInput
          initialUrl={initialUrl}
          onFetchPreview={handleFetchPreview}
          isLoading={isFetching}
        />
      )}

      {step === 'preview' && issuePreview && (
        <div className="space-y-4">
          <button
            onClick={() => setStep('input')}
            className="text-xs font-mono text-text-muted hover:text-accent-lime"
          >
            ← Change GitHub Issue URL
          </button>
          <IssuePreview
            issue={issuePreview}
            onStartAnalysis={handleStartAnalysis}
          />
        </div>
      )}

      {step === 'analyzing' && (
        <AIThinkingState onComplete={handleAnalysisAnimationComplete} />
      )}
    </div>
  );
}

export default function AnalyzePage() {
  return (
    <Suspense fallback={<LoadingState label="Initializing issue analyzer..." />}>
      <AnalyzeContent />
    </Suspense>
  );
}
