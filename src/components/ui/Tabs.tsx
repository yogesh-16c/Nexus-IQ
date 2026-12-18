import { cn } from '@/src/lib/utils';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  variant?: 'underline' | 'segmented';
  className?: string;
}

export function Tabs({ tabs, activeTab, onChange, variant = 'underline', className }: TabsProps) {
  if (variant === 'segmented') {
    return (
      <div
        role="tablist"
        className={cn(
          'inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-subtle)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/10 overflow-x-auto max-w-full',
          className
        )}
      >
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.id)}
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                active
                  ? 'bg-[var(--bg-surface)] dark:bg-[#231938] text-[var(--accent-primary)] dark:text-white font-semibold shadow-xs'
                  : 'text-[var(--text-secondary)] dark:text-[#A4A1B5] hover:text-[var(--text-primary)] dark:hover:text-[#F4F3F8]'
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="ml-1.5 text-[12px] font-mono text-[var(--text-muted)] tabular-nums">{tab.count}</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={cn(
        'flex items-center gap-5 border-b border-[var(--border-subtle)] dark:border-white/10 overflow-x-auto',
        className
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative py-2.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer',
              active
                ? 'text-[var(--accent-primary)] dark:text-[#EE7444] font-semibold'
                : 'text-[var(--text-secondary)] dark:text-[#A4A1B5] hover:text-[var(--text-primary)] dark:hover:text-[#F4F3F8]'
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="ml-1.5 text-xs font-mono text-[var(--text-muted)] tabular-nums">{tab.count}</span>
            )}
            {active && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#7C3AED] to-[#EE7444] rounded-t" />
            )}
          </button>
        );
      })}
    </div>
  );
}
