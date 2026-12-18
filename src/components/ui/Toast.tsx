import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useNotifications } from '@/src/context/NotificationContext';
import { cn } from '@/src/lib/utils';

export function ToastContainer() {
  const { toasts, dismissToast } = useNotifications();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-full max-w-sm pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const variant = toast.variant || 'info';
        const Icon =
          variant === 'success'
            ? CheckCircle2
            : variant === 'warning'
            ? AlertTriangle
            : variant === 'error'
            ? XCircle
            : Info;
        const iconColor =
          variant === 'success'
            ? 'text-emerald-600 dark:text-[#34D399]'
            : variant === 'warning'
            ? 'text-amber-600 dark:text-[#FBBF24]'
            : variant === 'error'
            ? 'text-rose-600 dark:text-[#F87171]'
            : 'text-[#7C3AED] dark:text-[#C084FC]';

        return (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/15 shadow-xl'
            )}
          >
            <Icon className={cn('w-4 h-4 mt-0.5 shrink-0', iconColor)} />
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-[var(--text-primary)] dark:text-[#F4F3F8]">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5] mt-0.5">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
