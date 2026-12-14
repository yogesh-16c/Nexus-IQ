import React from 'react';
import { cn } from '@/src/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] dark:bg-[#E87524] dark:hover:bg-[#D26418] text-white border border-transparent shadow-[0_1px_2px_rgba(37,99,235,0.28),inset_0_1px_0_rgba(255,255,255,0.18)] dark:shadow-[0_1px_2px_rgba(232,117,36,0.28),inset_0_1px_0_rgba(255,255,255,0.18)]',
    secondary:
      'bg-[#0F172A] hover:bg-[#1E293B] dark:bg-[#151C2F] dark:hover:bg-[#1D2740] text-white border border-transparent dark:border-white/10',
    outline:
      'bg-[var(--bg-surface)] dark:bg-[#0E1320] hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#151C2F] text-[var(--text-primary)] dark:text-[#F1F5F9] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] dark:border-white/10 dark:hover:border-white/20',
    ghost:
      'bg-transparent hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#151C2F] text-[var(--text-secondary)] dark:text-[#A1ADC2] hover:text-[var(--text-primary)] dark:hover:text-[#F1F5F9] border border-transparent',
    danger:
      'bg-rose-600 hover:bg-rose-700 dark:bg-[#D9534F] dark:hover:bg-[#C3423E] text-white border border-transparent',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'h-8 px-3 text-xs gap-1.5 rounded-md',
    md: 'h-9 px-4 text-[13px] gap-2 rounded-lg',
    lg: 'h-11 px-5 text-sm gap-2 rounded-lg',
  };

  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-medium whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/35 dark:focus-visible:ring-[#E87524]/40 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin"
        />
      )}
      {children}
    </button>
  );
}
