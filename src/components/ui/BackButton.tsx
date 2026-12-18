import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface BackButtonProps {
  fallbackTo?: string;
  label?: string;
  className?: string;
}

export function BackButton({
  fallbackTo = '/dashboard',
  label = 'Back',
  className,
}: BackButtonProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallbackTo);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Go back to previous page"
      className={cn(
        'inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium rounded-xl border border-[var(--border-subtle)] dark:border-white/15 bg-[var(--bg-surface)] dark:bg-[#13131A] text-[var(--text-primary)] dark:text-[#E2E8F0] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40 dark:focus-visible:ring-[#A855F7]/40',
        className
      )}
    >
      <ArrowLeft className="w-3.5 h-3.5 text-[var(--accent-primary)] dark:text-[#EE7444] shrink-0" />
      <span>{label}</span>
    </button>
  );
}
