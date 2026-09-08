import React from 'react';
import { Card, CardHeader } from '../common/Card';
import { TestingStrategy as ITestingStrategy } from '@/types/analysis';
import { TestTube, GitCompare, AlertTriangle } from 'lucide-react';

interface TestingStrategyProps {
  strategy: ITestingStrategy;
}

export const TestingStrategy: React.FC<TestingStrategyProps> = ({ strategy }) => {
  if (!strategy) return null;

  return (
    <Card className="mb-6">
      <CardHeader
        title="Testing Strategy"
        subtitle="Automated test suite requirements and edge case validation"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Unit Tests */}
        <div className="bg-background-secondary border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3 text-xs font-mono font-bold text-accent-lime uppercase">
            <TestTube className="w-4 h-4" />
            <span>Unit Tests</span>
          </div>
          <ul className="space-y-2 font-mono text-xs text-text-secondary">
            {strategy.unitTests && strategy.unitTests.length > 0 ? (
              strategy.unitTests.map((t, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-accent-lime font-bold">✓</span>
                  <span>{t}</span>
                </li>
              ))
            ) : (
              <li className="text-text-muted italic">Standard assertions</li>
            )}
          </ul>
        </div>

        {/* Integration Tests */}
        <div className="bg-background-secondary border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3 text-xs font-mono font-bold text-status-feature uppercase">
            <GitCompare className="w-4 h-4 text-status-feature" />
            <span>Integration Tests</span>
          </div>
          <ul className="space-y-2 font-mono text-xs text-text-secondary">
            {strategy.integrationTests && strategy.integrationTests.length > 0 ? (
              strategy.integrationTests.map((t, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-status-feature font-bold">✓</span>
                  <span>{t}</span>
                </li>
              ))
            ) : (
              <li className="text-text-muted italic">End-to-end suite</li>
            )}
          </ul>
        </div>

        {/* Edge Cases */}
        <div className="bg-background-secondary border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3 text-xs font-mono font-bold text-status-warning uppercase">
            <AlertTriangle className="w-4 h-4 text-status-warning" />
            <span>Edge Cases</span>
          </div>
          <ul className="space-y-2 font-mono text-xs text-text-secondary">
            {strategy.edgeCases && strategy.edgeCases.length > 0 ? (
              strategy.edgeCases.map((e, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-status-warning font-bold">!</span>
                  <span>{e}</span>
                </li>
              ))
            ) : (
              <li className="text-text-muted italic">Boundary conditions</li>
            )}
          </ul>
        </div>
      </div>
    </Card>
  );
};
