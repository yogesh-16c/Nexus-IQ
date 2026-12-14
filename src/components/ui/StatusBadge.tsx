import { AlertCircle, AlertTriangle, CheckCircle2, Clock, Info, XCircle } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'orange';

interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  showIcon?: boolean;
  className?: string;
}

export function StatusBadge({
  label,
  tone = 'neutral',
  showIcon = true,
  className,
}: StatusBadgeProps) {
  const styles: Record<StatusTone, string> = {
    success:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:text-[#34D399] dark:bg-[#132C22] dark:border-[#1E4736]',
    warning:
      'bg-amber-50 text-amber-700 border-amber-200 dark:text-[#FBBF24] dark:bg-[#2F2514] dark:border-[#4D3B1A]',
    danger:
      'bg-rose-50 text-rose-700 border-rose-200 dark:text-[#F87171] dark:bg-[#311A1B] dark:border-[#4E2627]',
    info:
      'bg-[var(--accent-soft)] text-[var(--accent-primary)] border-blue-200 dark:text-[#60A5FA] dark:bg-[#17263A] dark:border-[#243B59]',
    orange:
      'bg-blue-50 text-blue-700 border-blue-200 dark:text-[#FB923C] dark:bg-[#312015] dark:border-[#4F321E]',
    neutral:
      'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)] dark:text-[#A6B0C2] dark:bg-[#1C222D] dark:border-[#262E3D]',
  };

  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'warning'
      ? AlertTriangle
      : tone === 'danger'
      ? XCircle
      : tone === 'orange'
      ? Clock
      : tone === 'info'
      ? Info
      : AlertCircle;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[12px] font-semibold rounded-md border whitespace-nowrap shrink-0 tabular-nums',
        styles[tone],
        className
      )}
    >
      {showIcon && <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}

export function getToneForValue(value: string): StatusTone {
  const v = value.toLowerCase();
  if (
    v === 'healthy' ||
    v === 'passed' ||
    v === 'success' ||
    v === 'connected' ||
    v === 'completed' ||
    v === 'done' ||
    v === 'merged' ||
    v === 'approved' ||
    v === 'resolved' ||
    v === 'published'
  ) {
    return 'success';
  }
  if (
    v === 'critical' ||
    v === 'failed' ||
    v === 'at risk' ||
    v === 'blocked' ||
    v === 'sync error' ||
    v === 'blocker' ||
    v === 'disconnected'
  ) {
    return 'danger';
  }
  if (
    v === 'warning' ||
    v === 'needs attention' ||
    v === 'watch' ||
    v === 'high' ||
    v === 'review pending' ||
    v === 'mitigating' ||
    v === 'monitoring'
  ) {
    return 'warning';
  }
  if (v === 'active' || v === 'in progress' || v === 'open' || v === 'running') {
    return 'info';
  }
  if (v === 'in review' || v === 'scheduled (demo)') {
    return 'orange';
  }
  return 'neutral';
}
