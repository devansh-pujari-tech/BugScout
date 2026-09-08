'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Loader2, Sparkles } from 'lucide-react';
import { Card } from '../common/Card';

interface AIThinkingStateProps {
  onComplete?: () => void;
}

const STEPS = [
  'Fetching GitHub issue details',
  'Understanding issue context & description',
  'Inspecting repository structure & commit history',
  'Finding affected files & modules',
  'Analyzing root cause hypothesis',
  'Generating step-by-step implementation plan',
  'Building test strategy & risk assessment'
];

export const AIThinkingState: React.FC<AIThinkingStateProps> = ({ onComplete }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    if (currentStepIndex < STEPS.length) {
      const timer = setTimeout(() => {
        setCurrentStepIndex(prev => prev + 1);
      }, 700);
      return () => clearTimeout(timer);
    } else if (currentStepIndex === STEPS.length && onComplete) {
      const timer = setTimeout(() => {
        onComplete();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [currentStepIndex, onComplete]);

  return (
    <Card className="max-w-xl mx-auto p-8 border-accent-lime/40 shadow-glow-lime my-8 relative overflow-hidden">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-accent-lime text-background flex items-center justify-center font-bold">
          <Sparkles className="w-5 h-5 fill-background animate-spin" />
        </div>
        <div>
          <h3 className="text-base font-bold text-text-primary tracking-tight">
            BugScout AI Agent Investigating...
          </h3>
          <p className="text-xs text-text-secondary">
            Synthesizing issue semantics with codebase heuristics
          </p>
        </div>
      </div>

      <div className="space-y-3.5 pl-2">
        {STEPS.map((stepLabel, idx) => {
          const isDone = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          const isPending = idx > currentStepIndex;

          return (
            <div key={stepLabel} className="flex items-center gap-3 text-xs font-mono transition-all duration-300">
              {isDone && (
                <CheckCircle2 className="w-4 h-4 text-status-success flex-shrink-0 animate-in fade-in" />
              )}
              {isCurrent && (
                <Loader2 className="w-4 h-4 text-accent-lime animate-spin flex-shrink-0" />
              )}
              {isPending && (
                <Circle className="w-4 h-4 text-text-muted/40 flex-shrink-0" />
              )}

              <span
                className={
                  isDone
                    ? 'text-text-primary font-medium line-through opacity-80'
                    : isCurrent
                    ? 'text-accent-lime font-bold tracking-wide'
                    : 'text-text-muted'
                }
              >
                {stepLabel}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-8 pt-4 border-t border-border flex items-center justify-between text-[11px] font-mono text-text-muted">
        <span>AI Engine: Gemini 1.5 Flash</span>
        <span>{Math.min(100, Math.round(((currentStepIndex + 1) / STEPS.length) * 100))}%</span>
      </div>
    </Card>
  );
};
