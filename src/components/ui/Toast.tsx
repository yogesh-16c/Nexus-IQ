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
            ? 'text-[#159B68]'
            : variant === 'warning'
            ? 'text-[#D99A24]'
            : variant === 'error'
            ? 'text-[#D9534F]'
            : 'text-[#3985D6]';

        return (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl bg-white dark:bg-[#161B24] border border-[#E5E8ED] dark:border-[#262E3D] shadow-lg'
            )}
          >
            <Icon className={cn('w-4 h-4 mt-0.5 shrink-0', iconColor)} />
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-[#252A34] dark:text-[#F1F4F9]">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#697386] dark:text-[#9299A5] mt-0.5">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
              className="text-[#9299A5] hover:text-[#252A34] dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
