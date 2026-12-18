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
      'nx-landing-btn-gradient text-white border border-transparent',
    secondary:
      'bg-[#111113] hover:bg-[#27272A] dark:bg-[#1B1B25] dark:hover:bg-[#262635] text-white border border-transparent dark:border-white/10',
    outline:
      'bg-[var(--bg-surface)] dark:bg-[#13131A] hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] text-[var(--text-primary)] dark:text-[#F5F5F7] border border-[var(--border-strong)] hover:border-[#C9B9B6] dark:border-white/10 dark:hover:border-white/20',
    ghost:
      'bg-transparent hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] text-[var(--text-secondary)] dark:text-[#A1A1AA] hover:text-[var(--text-primary)] dark:hover:text-[#F5F5F7] border border-transparent',
    danger:
      'bg-rose-600 hover:bg-rose-700 dark:bg-[#D9534F] dark:hover:bg-[#C3423E] text-white border border-transparent',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'h-8 px-3 text-xs gap-1.5 rounded-xl',
    md: 'h-9 px-4 text-[13px] gap-2 rounded-xl',
    lg: 'h-11 px-5 text-sm gap-2 rounded-2xl',
  };

  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-medium whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/35 dark:focus-visible:ring-[#A855F7]/40 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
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
