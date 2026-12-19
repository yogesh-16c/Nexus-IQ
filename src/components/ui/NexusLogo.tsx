import { useId } from 'react';
import { cn } from '@/src/lib/utils';

interface NexusLogoProps {
  collapsed?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  onDarkBg?: boolean;
  forceLight?: boolean;
}

export function NexusLogo({
  collapsed = false,
  className,
  size = 'md',
  onDarkBg = false,
  forceLight = false,
}: NexusLogoProps) {
  const uid = useId().replace(/:/g, '');

  const boxSizes = {
    sm: 'w-9 h-8 rounded-lg',
    md: 'w-11 h-9 rounded-xl',
    lg: 'w-13 h-11 rounded-2xl',
  };

  const textSizes = {
    sm: 'text-[15px]',
    md: 'text-[19px]',
    lg: 'text-[22px]',
  };

  return (
    <div className={cn('inline-flex items-center gap-2.5 sm:gap-3 select-none shrink-0', className)}>
      <span
        className={cn(
          'relative inline-flex items-center justify-center overflow-hidden shrink-0 transition-all',
          onDarkBg
            ? 'bg-white/95 ring-1 ring-white/25 shadow-[0_3px_10px_rgba(0,0,0,0.28)]'
            : forceLight
            ? 'bg-white ring-1 ring-[#ECE2E0] shadow-[0_2px_8px_rgba(63,79,224,0.12)]'
            : 'bg-white dark:bg-[#1B1B25] ring-1 ring-[#ECE2E0] dark:ring-white/15 shadow-[0_2px_8px_rgba(63,79,224,0.12)] dark:shadow-[0_4px_14px_rgba(124,58,237,0.24)]',
          boxSizes[size]
        )}
      >
        <svg
          className="w-[82%] h-[82%]"
          viewBox="0 0 120 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={`nx-infinity-${uid}`}
              x1="10"
              y1="32"
              x2="110"
              y2="32"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#3B4BE0" />
              <stop offset="32%" stopColor="#4F4EE2" />
              <stop offset="60%" stopColor="#7E48DE" />
              <stop offset="100%" stopColor="#B95AE3" />
            </linearGradient>
          </defs>

          {/* Left open infinity loop matching source mark */}
          <path
            d="M47 44C41.8 49.5 34.4 52 26.8 50.6C16.5 48.7 10 40.6 10 31.8C10 21.8 18.2 13.8 28.4 13.8C36.5 13.8 43.3 18.3 51.6 26.2L68.4 42.2C75.5 48.9 82.8 51.5 91.2 50.6C101.6 49.4 109.5 41.2 109.5 31.4C109.5 21.2 101.1 13.4 90.8 13.4C82.4 13.4 75.7 17 70.6 22.8"
            stroke={`url(#nx-infinity-${uid})`}
            strokeWidth="10.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      {!collapsed && (
        <span
          className={cn(
            'font-display font-bold tracking-tight whitespace-nowrap leading-none',
            textSizes[size],
            onDarkBg
              ? 'text-white'
              : forceLight
              ? 'text-[#111113]'
              : 'text-[var(--text-primary)] dark:text-[#F5F5F7]'
          )}
        >
          Nexus
          <span
            className={
              onDarkBg
                ? 'text-[#C4B5FD]'
                : forceLight
                ? 'nx-landing-gradient-text'
                : 'text-[var(--accent-primary)] dark:text-[#C084FC]'
            }
          >
            IQ
          </span>
        </span>
      )}
    </div>
  );
}
