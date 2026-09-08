import React from 'react';
import { Card, CardHeader } from '../common/Card';
import { ImplementationStep } from '@/types/analysis';
import { FileCode, CheckCircle2 } from 'lucide-react';

interface ImplementationPlanProps {
  steps: ImplementationStep[];
}

export const ImplementationPlan: React.FC<ImplementationPlanProps> = ({ steps }) => {
  if (!steps || steps.length === 0) return null;

  return (
    <Card className="mb-6">
      <CardHeader
        title="Implementation Plan"
        subtitle="Ordered engineering steps to resolve the issue"
      />

      <div className="space-y-4">
        {steps.map((step) => {
          const formattedNumber = String(step.stepNumber).padStart(2, '0');

          return (
            <div
              key={step.stepNumber}
              className="flex items-start gap-4 p-4 rounded-xl bg-background-secondary border border-border/80 group hover:border-accent-lime/40 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-accent-lime/10 border border-accent-lime/30 text-accent-lime font-mono font-bold text-sm flex items-center justify-center flex-shrink-0">
                {formattedNumber}
              </div>

              <div className="flex-1 space-y-2">
                <h4 className="text-sm font-semibold text-text-primary group-hover:text-accent-lime transition-colors">
                  {step.title}
                </h4>

                <p className="text-xs text-text-secondary leading-relaxed font-sans">
                  {step.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px] font-mono">
                  {step.files && step.files.length > 0 && (
                    <div className="flex items-center gap-1 text-text-muted">
                      <FileCode className="w-3.5 h-3.5 text-accent-lime" />
                      <span>Files:</span>
                      {step.files.map(f => (
                        <span key={f} className="text-text-primary bg-card px-1.5 py-0.5 rounded border border-border">
                          {f}
                        </span>
                      ))}
                    </div>
                  )}

                  {step.expectedResult && (
                    <div className="flex items-center gap-1 text-status-success font-sans font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Result: {step.expectedResult}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
