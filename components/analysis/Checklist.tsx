'use client';

import React, { useState } from 'react';
import { Card, CardHeader } from '../common/Card';
import { ChecklistItemData } from '@/types/analysis';
import { CheckSquare, Square } from 'lucide-react';

interface ChecklistProps {
  analysisId: string;
  items: ChecklistItemData[];
}

export const Checklist: React.FC<ChecklistProps> = ({ analysisId, items }) => {
  const [checklist, setChecklist] = useState<ChecklistItemData[]>(items || []);

  const completedCount = checklist.filter((i) => i.completed).length;
  const progressPercent = checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  const toggleItem = async (id: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;

    // Optimistic UI update
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: newStatus } : item))
    );

    try {
      await fetch(`/api/analysis/${analysisId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId: id, completed: newStatus }),
      });
    } catch (e) {
      console.error('Failed to persist checklist state:', e);
    }
  };

  if (!checklist || checklist.length === 0) return null;

  return (
    <Card className="mb-6">
      <CardHeader
        title="Implementation Checklist"
        subtitle="Track execution progress directly from the dashboard"
        action={
          <span className="text-xs font-mono text-accent-lime font-bold">
            {completedCount}/{checklist.length} Completed ({progressPercent}%)
          </span>
        }
      />

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-background-secondary rounded-full overflow-hidden mb-4 border border-border">
        <div
          className="h-full bg-accent-lime transition-all duration-300 shadow-glow-lime"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="space-y-2">
        {checklist.map((item) => (
          <button
            key={item.id}
            onClick={() => toggleItem(item.id, item.completed)}
            className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all font-mono text-xs ${
              item.completed
                ? 'bg-accent-lime/10 border-accent-lime/30 text-text-muted line-through'
                : 'bg-background-secondary border-border text-text-primary hover:border-text-muted'
            }`}
          >
            {item.completed ? (
              <CheckSquare className="w-4 h-4 text-accent-lime flex-shrink-0" />
            ) : (
              <Square className="w-4 h-4 text-text-muted flex-shrink-0" />
            )}
            <span>{item.text}</span>
          </button>
        ))}
      </div>
    </Card>
  );
};
