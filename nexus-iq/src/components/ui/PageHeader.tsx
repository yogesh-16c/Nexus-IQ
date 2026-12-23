import React from 'react';
import { cn } from '@/src/lib/utils';
import { BackButton } from './BackButton';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  showBack?: boolean;
  backTo?: string;
  backLabel?: string;
  className?: string;
}

export function PageHeader({
  title,
  description,
  actions,
  showBack = true,
  backTo = '/dashboard',
  backLabel = 'Back',
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between pb-5 border-b border-[var(--border-subtle)] dark:border-white/10',
        className
      )}
    >
      <div className="space-y-1.5 min-w-0">
        {showBack && (
          <div className="no-print">
            <BackButton fallbackTo={backTo} label={backLabel} />
          </div>
        )}
        <h1 className="font-display text-[22px] sm:text-[24px] leading-tight font-bold tracking-tight text-[var(--text-primary)] dark:text-[#F4F3F8]">
          {title}
        </h1>
        {description && (
          <p className="text-[13px] text-[var(--text-secondary)] dark:text-[#A4A1B5] max-w-2xl">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 min-w-0 w-full lg:w-auto lg:justify-end">{actions}</div>
      )}
    </div>
  );
}

interface SectionHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeader({ title, description, action, className }: SectionHeaderProps) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-3 sm:gap-4', className)}>
      <div className="space-y-0.5 min-w-0">
        <h2 className="font-display text-[16px] font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8]">{title}</h2>
        {description && (
          <p className="text-xs text-[var(--text-muted)] dark:text-[#8E8BA0]">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
