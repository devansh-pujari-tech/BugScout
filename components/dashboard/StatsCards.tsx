import React from 'react';
import { Layers, CheckCircle2, FolderGit2, ShieldCheck } from 'lucide-react';
import { Card } from '../common/Card';

interface StatsProps {
  totalAnalyses: number;
  issuesResolved: number;
  totalRepositories: number;
  avgConfidence: number;
}

export const StatsCards: React.FC<StatsProps> = ({
  totalAnalyses = 24,
  issuesResolved = 18,
  totalRepositories = 6,
  avgConfidence = 87,
}) => {
  const stats = [
    {
      label: 'Total Analyses',
      value: totalAnalyses,
      icon: Layers,
      color: 'text-accent-lime',
      bg: 'bg-accent-lime/10',
    },
    {
      label: 'Issues Resolved',
      value: issuesResolved,
      icon: CheckCircle2,
      color: 'text-status-success',
      bg: 'bg-status-success/10',
    },
    {
      label: 'Repositories',
      value: totalRepositories,
      icon: FolderGit2,
      color: 'text-status-feature',
      bg: 'bg-status-feature/10',
    },
    {
      label: 'Avg. Confidence',
      value: `${avgConfidence}%`,
      icon: ShieldCheck,
      color: 'text-status-enhancement',
      bg: 'bg-status-enhancement/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.label} className="p-4 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg ${stat.bg} ${stat.color} flex items-center justify-center flex-shrink-0`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-mono text-text-muted uppercase tracking-wider">{stat.label}</p>
              <h3 className="text-xl font-bold text-text-primary tracking-tight font-mono">{stat.value}</h3>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
