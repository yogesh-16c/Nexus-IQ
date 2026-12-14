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
      className="fixed inset-0 z-50 flex justify-end bg-[#20242D]/40"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'w-full h-full bg-white dark:bg-[#161B24] border-l border-[#E5E8ED] dark:border-[#262E3D] shadow-xl flex flex-col',
          width === 'md' ? 'max-w-md' : 'max-w-xl'
        )}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#E5E8ED] dark:border-[#262E3D]">
          <div className="space-y-0.5 min-w-0">
            <h2 className="text-[16px] font-semibold text-[#252A34] dark:text-[#F1F4F9]">{title}</h2>
            {subtitle && (
              <p className="text-xs text-[#697386] dark:text-[#9299A5] truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            aria-label="Close drawer"
            onClick={onClose}
            className="p-1.5 rounded-md text-[#697386] hover:text-[#252A34] dark:hover:text-white hover:bg-[#F5F6F8] dark:hover:bg-[#1C222D] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-5">{children}</div>

        {footer && (
          <div className="px-5 py-3.5 bg-[#F9FAFB] dark:bg-[#1C222D] border-t border-[#E5E8ED] dark:border-[#262E3D] flex items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
