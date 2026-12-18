import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: 'md' | 'lg';
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = 'lg',
}: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex justify-end p-2 sm:p-0 bg-[#0B0B0E]/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'w-full h-full bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] sm:border-y-0 sm:border-r-0 sm:border-l dark:border-white/15 rounded-2xl sm:rounded-none sm:rounded-l-2xl shadow-2xl overflow-hidden flex flex-col',
          width === 'md' ? 'max-w-md' : 'max-w-xl'
        )}
      >
        <div className="flex items-start justify-between gap-4 px-4 sm:px-5 py-4 border-b border-[var(--border-subtle)] dark:border-white/10">
          <div className="space-y-0.5 min-w-0">
            <h2 className="text-[16px] font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8]">{title}</h2>
            {subtitle && (
              <p className="text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5] truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            aria-label="Close drawer"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] dark:hover:text-white hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-5">{children}</div>

        {footer && (
          <div className="px-4 sm:px-5 py-3.5 bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] border-t border-[var(--border-subtle)] dark:border-white/10 flex flex-wrap items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
