import React from 'react';
import { Card, CardHeader } from '../common/Card';
import { RootCauseAnalysis } from '@/types/analysis';
import { AlertCircle, FileCode, ShieldAlert } from 'lucide-react';
import { Badge } from '../common/Badge';

interface RootCauseCardProps {
  rootCause: RootCauseAnalysis;
}

export const RootCauseCard: React.FC<RootCauseCardProps> = ({ rootCause }) => {
  return (
    <Card className="mb-6 border-l-4 border-l-accent-lime">
      <CardHeader
        title="Likely Root Cause"
        subtitle="AI hypothesis supported by static evidence and issue traces"
        action={
          <Badge variant="lime" size="md">
            Confidence: {rootCause.confidence}%
          </Badge>
        }
      />

      <div className="bg-background-secondary border border-border rounded-xl p-4 mb-4">
        <p className="text-sm text-text-primary leading-relaxed font-sans">
          {rootCause.description}
        </p>
      </div>

      {rootCause.evidence && rootCause.evidence.length > 0 && (
        <div>
          <h4 className="text-xs font-mono uppercase tracking-wider text-text-muted mb-2.5 font-semibold flex items-center gap-1.5">
            <FileCode className="w-3.5 h-3.5 text-accent-lime" />
            <span>Supporting Code Evidence</span>
          </h4>
          <div className="space-y-2">
            {rootCause.evidence.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 text-xs font-mono bg-card/60 border border-border/80 rounded-lg px-3 py-2 text-text-secondary hover:text-text-primary transition-colors"
              >
                <span className="text-accent-lime font-bold">›</span>
                <span className="text-text-primary font-semibold">{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-[11px] text-text-muted mt-4 italic flex items-center gap-1">
        <AlertCircle className="w-3 h-3 text-status-warning" />
        <span>AI hypotheses are probabilistic predictions and should be verified against repository source code.</span>
      </p>
    </Card>
  );
};
