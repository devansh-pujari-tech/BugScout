import React from 'react';

export const LoadingState: React.FC<{ label?: string }> = ({ label = "Loading contents..." }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="w-8 h-8 border-2 border-accent-lime/20 border-t-accent-lime rounded-full animate-spin mb-3" />
      <p className="text-xs text-text-muted font-mono">{label}</p>
    </div>
  );
};

export const CardSkeleton: React.FC = () => {
  return (
    <div className="bg-card border border-border rounded-xl p-5 animate-pulse space-y-4">
      <div className="h-4 bg-border/60 rounded w-1/3" />
      <div className="h-3 bg-border/40 rounded w-3/4" />
      <div className="h-3 bg-border/40 rounded w-1/2" />
    </div>
  );
};
