'use client';

import React from 'react';
import { AffectedFile } from '@/types/analysis';
import { X, FileCode, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Badge } from '../common/Badge';
import { getImpactColor } from '@/lib/utils';

interface AffectedFileDrawerProps {
  file: AffectedFile | null;
  onClose: () => void;
}

export const AffectedFileDrawer: React.FC<AffectedFileDrawerProps> = ({ file, onClose }) => {
  if (!file) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-background/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-lg bg-background-secondary border-l border-border h-full p-6 overflow-y-auto flex flex-col justify-between shadow-2xl">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-border mb-6">
            <div className="flex items-center gap-2">
              <FileCode className="w-5 h-5 text-accent-lime" />
              <h3 className="text-sm font-mono font-bold text-text-primary tracking-tight truncate max-w-xs">
                {file.path}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-text-muted hover:text-text-primary p-1.5 rounded-lg hover:bg-card transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Details */}
          <div className="space-y-6 text-xs font-mono">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-card border border-border p-3.5 rounded-xl">
                <span className="text-[10px] text-text-muted uppercase block mb-1">Impact Level</span>
                <span className={`font-bold px-2 py-0.5 rounded border text-xs ${getImpactColor(file.impact)}`}>
                  {file.impact}
                </span>
              </div>

              <div className="bg-card border border-border p-3.5 rounded-xl">
                <span className="text-[10px] text-text-muted uppercase block mb-1">AI Confidence</span>
                <span className="font-bold text-accent-lime flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {file.confidence}%
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-[11px] uppercase tracking-wider text-text-muted font-semibold mb-2">
                Rationale for Inclusion
              </h4>
              <div className="bg-card border border-border rounded-xl p-4 text-text-primary font-sans leading-relaxed text-xs">
                {file.reason}
              </div>
            </div>

            {file.suggestedChanges && (
              <div>
                <h4 className="text-[11px] uppercase tracking-wider text-accent-lime font-semibold mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Recommended Refactoring</span>
                </h4>
                <div className="bg-card border border-accent-lime/30 rounded-xl p-4 text-text-primary leading-relaxed text-xs font-mono">
                  {file.suggestedChanges}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-border mt-8 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-card hover:bg-card-hover border border-border text-text-primary rounded-lg text-xs font-mono transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
