import React from 'react';
import { Card, CardHeader } from '../common/Card';
import { AffectedFunction } from '@/types/analysis';
import { Code2, ArrowRight } from 'lucide-react';

interface FunctionAnalysisProps {
  functions: AffectedFunction[];
}

export const FunctionAnalysis: React.FC<FunctionAnalysisProps> = ({ functions }) => {
  if (!functions || functions.length === 0) return null;

  return (
    <Card className="mb-6">
      <CardHeader
        title="Function-Level Analysis"
        subtitle="Key functions and methods targeted for refactoring"
      />

      <div className="space-y-4">
        {functions.map((fn, idx) => (
          <div
            key={idx}
            className="bg-background-secondary border border-border rounded-xl p-4 font-mono text-xs space-y-3"
          >
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-accent-lime" />
                <span className="text-sm font-bold text-accent-lime">{fn.functionName}</span>
              </div>
              <span className="text-[11px] text-text-muted">{fn.file}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              <div className="bg-card/60 p-3 rounded-lg border border-border/60">
                <span className="text-[10px] text-text-muted uppercase block font-semibold mb-1">
                  Current Behavior
                </span>
                <p className="text-text-secondary leading-relaxed font-sans">{fn.currentBehavior}</p>
              </div>

              <div className="bg-status-bug/10 p-3 rounded-lg border border-status-bug/20">
                <span className="text-[10px] text-status-bug uppercase block font-semibold mb-1">
                  Potential Issue
                </span>
                <p className="text-text-primary leading-relaxed font-sans">{fn.potentialIssue}</p>
              </div>

              <div className="bg-accent-lime/10 p-3 rounded-lg border border-accent-lime/20">
                <span className="text-[10px] text-accent-lime uppercase block font-semibold mb-1 flex items-center gap-1">
                  Recommended Change <ArrowRight className="w-3 h-3 inline" />
                </span>
                <p className="text-text-primary leading-relaxed font-mono text-[11px]">
                  {fn.recommendedChange}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
