import React from 'react';
import { ClassificationBadge, PriorityBadge } from '../common/Badge';
import { ShieldCheck } from 'lucide-react';
import { ClassificationType, PriorityLevel } from '@/types/analysis';

interface ClassificationCardProps {
  classification: ClassificationType;
  classificationConfidence: number;
  priority: PriorityLevel;
  priorityConfidence: number;
  overallConfidence: number;
}

export const ClassificationCard: React.FC<ClassificationCardProps> = ({
  classification,
  classificationConfidence,
  priority,
  priorityConfidence,
  overallConfidence,
}) => {
  return (
    <div className="bg-card border border-border rounded-xl p-5 mb-6 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-wrap">
        <ClassificationBadge classification={classification} />
        <PriorityBadge priority={priority} />
      </div>

      <div className="flex items-center gap-6 text-xs font-mono">
        <div>
          <span className="text-text-muted text-[10px] uppercase block">Classification</span>
          <span className="text-text-primary font-bold">{classificationConfidence}% confidence</span>
        </div>

        <div>
          <span className="text-text-muted text-[10px] uppercase block">Priority</span>
          <span className="text-text-primary font-bold">{priorityConfidence}% confidence</span>
        </div>

        <div className="pl-4 border-l border-border flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent-lime/10 text-accent-lime flex items-center justify-center font-bold">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <span className="text-text-muted text-[10px] uppercase block">Overall AI Confidence</span>
            <span className="text-accent-lime font-bold text-sm">{overallConfidence}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
