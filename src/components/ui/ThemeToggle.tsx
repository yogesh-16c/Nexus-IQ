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
        'inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-[#DCE1EA] dark:border-[#323C4F] bg-[#F9FAFB] dark:bg-[#1C222D] text-[#374151] dark:text-[#E2E8F0] hover:text-[#111827] dark:hover:text-white hover:border-[#B9C3D4] dark:hover:border-[#4A5873] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E87524]/40',
        className
      )}
    >
      {isDark ? (
        <Sun className="w-4 h-4 stroke-[2.2] text-[#FBBF24]" />
      ) : (
        <Moon className="w-4 h-4 stroke-[2.2] text-[#4F46E5]" />
      )}
      {showLabel && (
        <span className="text-xs font-medium">{isDark ? 'Light' : 'Dark'}</span>
      )}
    </button>
  );
}
