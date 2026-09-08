import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  active?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  hoverable = false,
  active = false,
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        "bg-card border border-border rounded-xl p-5 transition-all duration-200 shadow-card",
        hoverable && "hover:bg-card-hover hover:border-text-muted/40 hover:shadow-lg cursor-pointer",
        active && "border-accent-lime shadow-glow-lime",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{ title: React.ReactNode; subtitle?: React.ReactNode; action?: React.ReactNode; className?: string }> = ({
  title,
  subtitle,
  action,
  className,
}) => {
  return (
    <div className={cn("flex items-start justify-between mb-4 gap-4", className)}>
      <div>
        <h3 className="text-base font-semibold text-text-primary tracking-tight">{title}</h3>
        {subtitle && <p className="text-xs text-text-secondary mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
};
