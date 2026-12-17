import React from 'react';
import { Activity, ArrowDownRight, ArrowUpRight, Info } from 'lucide-react';
import { Card } from './Card';
import { CountUp } from './CountUp';
import { Sparkline } from '@/src/components/charts/Charts';
import { CHART_COLORS } from '@/src/lib/constants';
import { useTheme } from '@/src/context/ThemeContext';
import { cn } from '@/src/lib/utils';

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  deltaText: string;
  previousPeriodText?: string;
  trendDirection: 'up' | 'down' | 'neutral';
  /** Whether the trend direction is favorable for this metric */
  trendIsGood?: boolean;
  sparkline?: number[];
  tooltip?: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
}

export function MetricCard({
  label,
  value,
  unit,
  deltaText,
  previousPeriodText,
  trendDirection,
  trendIsGood = true,
  sparkline,
  tooltip,
  icon: IconComponent,
  onClick,
}: MetricCardProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const trendColor =
    trendDirection === 'neutral'
      ? 'text-[var(--text-secondary)] dark:text-[#A1ADC2]'
      : trendIsGood
      ? 'text-emerald-700 dark:text-[#34D399]'
      : 'text-rose-700 dark:text-[#F87171]';

  const sparkColor =
    trendDirection === 'neutral'
      ? isDark
        ? CHART_COLORS.slate
        : '#64748B'
      : trendIsGood
      ? isDark
        ? CHART_COLORS.success
        : '#0D9488'
      : isDark
      ? CHART_COLORS.orange
      : '#2563EB';

  const KpiIcon = IconComponent || Activity;

  return (
    <Card
      padding="sm"
      spotlight
      interactive={Boolean(onClick)}
      onClick={onClick}
      className="flex flex-col justify-between gap-3.5 p-4 sm:p-5"
    >
      {/* Header Label Row with Soft Cobalt Icon Container */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)] dark:border-white/10">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-6 h-6 rounded-md bg-[var(--accent-soft)] text-[var(--accent-primary)] dark:bg-[#151C2F] dark:text-[#F48638] border border-blue-200/70 dark:border-white/10 inline-flex items-center justify-center shrink-0">
            <KpiIcon className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <span className="text-[13px] font-semibold text-[var(--text-secondary)] dark:text-[#A1ADC2] leading-snug truncate">
            {label}
          </span>
        </div>
        {tooltip && (
          <span
            title={tooltip}
            aria-label={tooltip}
            className="w-5 h-5 rounded-md bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[var(--border-subtle)] dark:border-white/10 text-[var(--text-muted)] dark:text-[#A1ADC2] hover:text-[var(--accent-primary)] dark:hover:text-[#FB923C] inline-flex items-center justify-center shrink-0 transition-colors"
          >
            <Info className="w-3 h-3" />
          </span>
        )}
      </div>

      {/* Primary Value + Sparkline Row */}
      <div className="relative z-10 flex items-center justify-between gap-2.5 min-w-0">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <CountUp
            value={value}
            className="text-[24px] xl:text-[26px] leading-none font-bold text-[var(--text-primary)] dark:text-[#F1F5F9] whitespace-nowrap"
          />
          {unit && (
            <span className="text-xs font-mono font-medium text-[var(--text-muted)] dark:text-[#8B97AE] whitespace-nowrap">
              {unit}
            </span>
          )}
        </div>

        {sparkline && sparkline.length > 1 && <Sparkline data={sparkline} color={sparkColor} />}
      </div>

      {/* Footer Delta Row */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-1 text-xs min-w-0">
        <span className={cn('inline-flex items-center gap-0.5 font-mono font-semibold tabular-nums whitespace-nowrap shrink-0', trendColor)}>
          {trendDirection === 'up' && <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />}
          {trendDirection === 'down' && <ArrowDownRight className="w-3.5 h-3.5 shrink-0" />}
          {deltaText}
        </span>
        {previousPeriodText && (
          <span className="text-[var(--text-muted)] dark:text-[#707D94] whitespace-nowrap">{previousPeriodText}</span>
        )}
      </div>
    </Card>
  );
}
