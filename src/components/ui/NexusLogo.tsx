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
    sm: 'w-10 h-8 rounded-lg',
    md: 'w-12 h-10 rounded-[11px]',
    lg: 'w-14 h-12 rounded-xl',
  };

  const textSizes = {
    sm: 'text-[15px]',
    md: 'text-[19px]',
    lg: 'text-[22px]',
  };

  return (
    <div className={cn('inline-flex items-center gap-3 select-none shrink-0', className)}>
      <span
        className={cn(
          'relative inline-flex items-center justify-center overflow-hidden shrink-0 bg-gradient-to-br from-[#192342] via-[#121A33] to-[#0C1224] ring-1 ring-[#38BDF8]/45 dark:ring-[#38BDF8]/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_3px_10px_rgba(15,23,42,0.22)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_0_0_1px_rgba(56,189,248,0.25),0_4px_14px_rgba(34,211,238,0.22)]',
          boxSizes[size]
        )}
      >
        <svg
          className="w-[84%] h-[84%]"
          viewBox="0 0 64 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`nx-orange-${uid}`} x1="8" y1="10" x2="34" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDBA74" />
              <stop offset="55%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
            <linearGradient id={`nx-cyan-${uid}`} x1="30" y1="10" x2="56" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="55%" stopColor="#22D3EE" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
            <radialGradient id={`nx-glow-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle radial backdrop glow */}
          <circle cx="32" cy="24" r="21" fill={`url(#nx-glow-${uid})`} />

          {/* Concentric engineering telemetry ring */}
          <rect
            x="4"
            y="4"
            width="56"
            height="40"
            rx="20"
            stroke="#38BDF8"
            strokeOpacity="0.32"
            strokeWidth="1.5"
          />

          {/* Interlocking infinity nexus ribbon — Left Orange Loop */}
          <path
            d="M32 24C26.8 14.2 13.5 13.8 11.2 22.8C9.2 30.8 18.6 36.2 26.2 31.2C28.4 29.7 30.3 27.1 32 24Z"
            stroke={`url(#nx-orange-${uid})`}
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interlocking infinity nexus ribbon — Right Cyan Loop */}
          <path
            d="M32 24C37.2 33.8 50.5 34.2 52.8 25.2C54.8 17.2 45.4 11.8 37.8 16.8C35.6 18.3 33.7 20.9 32 24Z"
            stroke={`url(#nx-cyan-${uid})`}
            strokeWidth="5.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* High-contrast central nexus node */}
          <circle cx="32" cy="24" r="5.5" fill="#22D3EE" fillOpacity="0.35" />
          <circle cx="32" cy="24" r="3.4" fill="#FFFFFF" stroke="#22D3EE" strokeWidth="1.4" />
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
              : 'text-[var(--text-primary)] dark:text-[#F1F4F9]'
          )}
        >
          Nexus
          <span
            className={
              onDarkBg
                ? 'text-[#FB923C]'
                : forceLight
                ? 'nx-landing-gradient-text'
                : 'text-[var(--accent-primary)] dark:text-[#FB923C]'
            }
          >
            IQ
          </span>
        </span>
      )}
    </div>
  );
}
