import React from 'react';
import { FolderOpen } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-12 px-6 border border-dashed border-[var(--border-strong)] dark:border-white/15 rounded-2xl bg-[var(--bg-surface-subtle)]/75 dark:bg-[#13131A]/70',
        className
      )}
    >
      <div className="w-10 h-10 rounded-xl bg-[var(--bg-surface)] dark:bg-[#1B1B25] border border-[var(--border-subtle)] dark:border-white/10 flex items-center justify-center text-[var(--accent-primary)] dark:text-[#C084FC] mb-3">
        {icon || <FolderOpen className="w-5 h-5" />}
      </div>
      <h3 className="text-sm font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8] mb-1">{title}</h3>
      <p className="text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5] max-w-sm mb-4">{description}</p>
      {actionLabel && onAction && (
        <Button size="sm" variant="outline" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'nx-skeleton-shimmer rounded-xl bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25]',
        className
      )}
    />
  );
}

interface ProgressProps {
  value: number;
  tone?: 'orange' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

export function Progress({ value, tone = 'orange', className }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const barColors = {
    orange: 'bg-gradient-to-r from-[#7C3AED] to-[#EE7444]',
    success: 'bg-emerald-600 dark:bg-[#22C58B]',
    warning: 'bg-amber-500 dark:bg-[#F5B335]',
    danger: 'bg-rose-600 dark:bg-[#F26D69]',
    info: 'bg-[#7C3AED] dark:bg-[#A855F7]',
  };
  return (
    <div
      className={cn(
        'w-full h-1.5 rounded-full bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] overflow-hidden',
        className
      )}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-300', barColors[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
