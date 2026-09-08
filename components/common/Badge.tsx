import React from 'react';
import { cn, getClassificationColor, getPriorityColor } from '@/lib/utils';
import { ClassificationType, PriorityLevel } from '@/types/analysis';

interface BadgeProps {
  children?: React.ReactNode;
  className?: string;
  variant?: 'default' | 'lime' | 'bug' | 'warning' | 'success' | 'feature' | 'enhancement' | 'outline';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className,
  variant = 'default',
  size = 'md',
}) => {
  const baseStyles = "inline-flex items-center gap-1 font-mono font-medium rounded-md border tracking-wide uppercase transition-colors";
  
  const sizes = {
    sm: "text-[10px] px-1.5 py-0.5",
    md: "text-xs px-2.5 py-1",
  };

  const variants = {
    default: "bg-card text-text-secondary border-border",
    lime: "bg-accent-muted text-accent-lime border-accent-lime/30",
    bug: "bg-status-bug/15 text-status-bug border-status-bug/30",
    warning: "bg-status-warning/15 text-status-warning border-status-warning/30",
    success: "bg-status-success/15 text-status-success border-status-success/30",
    feature: "bg-status-feature/15 text-status-feature border-status-feature/30",
    enhancement: "bg-status-enhancement/15 text-status-enhancement border-status-enhancement/30",
    outline: "bg-transparent text-text-muted border-border",
  };

  return (
    <span className={cn(baseStyles, variants[variant], sizes[size], className)}>
      {children}
    </span>
  );
};

export const ClassificationBadge: React.FC<{ classification: ClassificationType; className?: string }> = ({
  classification,
  className,
}) => {
  let icon = "🐞";
  let variant: BadgeProps['variant'] = 'bug';

  switch (classification) {
    case 'BUG':
      icon = "🔴";
      variant = 'bug';
      break;
    case 'PERFORMANCE':
      icon = "⚡";
      variant = 'warning';
      break;
    case 'FEATURE':
      icon = "✨";
      variant = 'feature';
      break;
    case 'ENHANCEMENT':
      icon = "🛠️";
      variant = 'enhancement';
      break;
  }

  return (
    <Badge variant={variant} className={className}>
      <span className="text-[10px] mr-0.5" aria-hidden="true">{icon}</span>
      <span>{classification}</span>
    </Badge>
  );
};

export const PriorityBadge: React.FC<{ priority: PriorityLevel; className?: string }> = ({
  priority,
  className,
}) => {
  let variant: BadgeProps['variant'] = 'bug';

  switch (priority) {
    case 'HIGH':
      variant = 'bug';
      break;
    case 'MEDIUM':
      variant = 'warning';
      break;
    case 'LOW':
      variant = 'success';
      break;
  }

  return (
    <Badge variant={variant} className={className}>
      <span className="text-[10px] mr-0.5" aria-hidden="true">▲</span>
      <span>{priority} PRIORITY</span>
    </Badge>
  );
};
