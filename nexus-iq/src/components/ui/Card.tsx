import React, { useRef } from 'react';
import { cn } from '@/src/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  spotlight?: boolean;
}

export function Card({
  padding = 'md',
  interactive = false,
  spotlight = false,
  className,
  children,
  onMouseMove,
  ...props
}: CardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-7',
  };

  const enableSpotlight = spotlight || interactive;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (enableSpotlight && cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      cardRef.current.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      cardRef.current.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    }
    onMouseMove?.(e);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={cn(
        'bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/10 rounded-2xl shadow-[var(--shadow-card)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.45)] transition-all duration-200',
        enableSpotlight && 'nx-spotlight-card hover:shadow-[var(--shadow-card-hover)] dark:hover:shadow-[0_10px_28px_rgba(0,0,0,0.52)]',
        interactive &&
          'hover:border-[var(--border-strong)] dark:hover:border-white/20 hover:shadow-[var(--shadow-card-hover)] dark:hover:shadow-[0_10px_28px_rgba(0,0,0,0.52)] active:scale-[0.992] cursor-pointer',
        paddings[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
