import React from 'react';
import { Card, CardHeader } from '../common/Card';
import { HelpCircle, Lightbulb } from 'lucide-react';

interface ProblemSummaryProps {
  problemSummary: string;
  simpleExplanation: string;
}

export const ProblemSummary: React.FC<ProblemSummaryProps> = ({
  problemSummary,
  simpleExplanation,
}) => {
  return (
    <Card className="mb-6">
      <CardHeader
        title="Problem Overview"
        subtitle="Technical summary and plain-language explanation"
      />

      <div className="space-y-4">
        {/* Technical Problem Summary */}
        <div className="bg-background-secondary border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2 text-xs font-mono uppercase text-accent-lime font-semibold">
            <HelpCircle className="w-4 h-4" />
            <span>Problem Summary</span>
          </div>
          <p className="text-sm text-text-primary leading-relaxed">
            {problemSummary}
          </p>
        </div>

        {/* Simple Explanation */}
        <div className="bg-background-secondary/60 border border-border/80 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2 text-xs font-mono uppercase text-status-feature font-semibold">
            <Lightbulb className="w-4 h-4 text-status-feature" />
            <span>Simple Explanation</span>
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">
            {simpleExplanation}
          </p>
        </div>
      </div>
    </Card>
  );
};
