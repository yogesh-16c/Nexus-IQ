import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/src/context/ThemeContext';
import { cn } from '@/src/lib/utils';

interface ThemeToggleProps {
  showLabel?: boolean;
  className?: string;
}

export function ThemeToggle({ showLabel = false, className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const handleToggle = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl border border-[var(--border-subtle)] dark:border-white/15 bg-[var(--bg-surface)] dark:bg-[#13131A] text-[var(--text-primary)] dark:text-[#E2E8F0] hover:border-[var(--border-strong)] dark:hover:border-white/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40',
        className
      )}
    >
      {isDark ? (
        <Sun className="w-4 h-4 stroke-[2.2] text-[#EE7444]" />
      ) : (
        <Moon className="w-4 h-4 stroke-[2.2] text-[#7C3AED]" />
      )}
      {showLabel && (
        <span className="text-xs font-medium">{isDark ? 'Light' : 'Dark'}</span>
      )}
    </button>
  );
}
