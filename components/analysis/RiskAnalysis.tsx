import React from 'react';
import { Card, CardHeader } from '../common/Card';
import { RiskAnalysis as IRiskAnalysis } from '@/types/analysis';
import { ShieldAlert, AlertCircle } from 'lucide-react';
import { getRiskColor } from '@/lib/utils';

interface RiskAnalysisProps {
  risks: IRiskAnalysis;
}

export const RiskAnalysis: React.FC<RiskAnalysisProps> = ({ risks }) => {
  if (!risks) return null;

  return (
    <Card className="mb-6">
      <CardHeader
        title="Risk & Regression Analysis"
        subtitle="Potential side effects and breaking change vulnerabilities"
        action={
          <span className={`px-2.5 py-1 rounded text-xs font-mono font-bold border ${getRiskColor(risks.level)}`}>
            Regression Risk: {risks.level}
          </span>
        }
      />

      <div className="bg-background-secondary border border-border rounded-xl p-4 space-y-3">
        <h4 className="text-xs font-mono uppercase tracking-wider text-text-muted font-semibold flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-status-warning" />
          <span>Potential Risk Factors</span>
        </h4>

        {risks.items && risks.items.length > 0 ? (
          <div className="space-y-2">
            {risks.items.map((risk, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 text-xs font-mono text-text-secondary bg-card/60 p-3 rounded-lg border border-border/60"
              >
                <AlertCircle className="w-4 h-4 text-status-warning flex-shrink-0 mt-0.5" />
                <span className="font-sans text-text-primary leading-relaxed">{risk}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-text-muted italic">No major regression risks identified.</p>
        )}
      </div>
    </Card>
  );
};
