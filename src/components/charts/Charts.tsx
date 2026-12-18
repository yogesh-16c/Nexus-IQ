import { useId, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CHART_COLORS } from '@/src/lib/constants';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { useTheme } from '@/src/context/ThemeContext';
import { cn } from '@/src/lib/utils';

export interface SeriesConfig {
  dataKey: string;
  name: string;
  color: string;
  dashed?: boolean;
}

interface TooltipPayloadItem {
  name?: string;
  value?: string | number;
  color?: string;
  dataKey?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  unit?: string;
}

function resolveSeriesColor(color: string, index: number, isDark: boolean): string {
  if (isDark) {
    if (color === CHART_COLORS.charcoal) return '#C084FC';
    if (color === CHART_COLORS.info) return '#A855F7';
    if (color === CHART_COLORS.orange) return '#EE7444';
    return color;
  }
  // Light Mode landing-harmonized palette: Violet primary (#7C3AED), Coral secondary (#EA6A3B), Magenta (#B852A1)
  if (color === CHART_COLORS.danger) return '#E11D48';
  if (color === CHART_COLORS.warning) return '#D97706';
  if (index === 0) return '#7C3AED';
  if (index === 1) return '#EA6A3B';
  if (index === 2) return '#B852A1';
  if (color === CHART_COLORS.success) return '#0D9488';
  return '#6B7280';
}

function resolveLightSliceColor(color: string, index: number, isDark: boolean): string {
  if (isDark) {
    if (color === CHART_COLORS.info) return '#A855F7';
    if (color === CHART_COLORS.orange) return '#EE7444';
    return color;
  }
  if (color === CHART_COLORS.success) return '#0D9488';
  if (color === CHART_COLORS.danger) return '#E11D48';
  if (color === CHART_COLORS.warning) return '#D97706';
  if (color === CHART_COLORS.info) return '#7C3AED';
  if (color === CHART_COLORS.orange) return '#EA6A3B';
  const palette = ['#7C3AED', '#EA6A3B', '#B852A1', '#0D9488'];
  return palette[index % palette.length];
}

function CustomChartTooltip({ active, payload, label, unit = '' }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-[#DDD0CE] dark:border-white/15 bg-white dark:bg-[#13131A]/95 dark:backdrop-blur-md shadow-[0_10px_28px_rgba(17,17,19,0.09)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.6)] px-3.5 py-2.5 text-xs min-w-[168px] tabular-nums">
      {label && (
        <div className="font-mono font-semibold text-[#111113] dark:text-[#F4F3F8] pb-1.5 mb-1.5 border-b border-[#ECE2E0] dark:border-white/10 tabular-nums">
          {label}
        </div>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, idx) => (
          <div key={`${entry.dataKey}-${idx}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#52525B] dark:text-[#A4A1B5]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || '#7C3AED' }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-mono font-semibold text-[#111113] dark:text-[#F4F3F8] tabular-nums">
              {entry.value}
              {unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface ChartBaseProps<T extends object> {
  data: T[];
  xKey: string;
  series: SeriesConfig[];
  height?: number;
  unit?: string;
}

export function NexusLineChart<T extends object>({
  data,
  xKey,
  series,
  height = 260,
  unit = '',
}: ChartBaseProps<T>) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : '#EFE5E3';
  const tickColor = isDark ? '#8E8BA0' : '#6B7280';

  if (!data.length) {
    return <EmptyState title="No trend data" description="Adjust filters to view trend series." />;
  }

  return (
    <div className="w-full pt-1 tabular-nums" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 14, right: 18, left: 4, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 12, fontWeight: 500, fill: tickColor, fontFamily: 'var(--nx-font-mono)' }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
            tickMargin={10}
            height={32}
            padding={{ left: 10, right: 10 }}
          />
          <YAxis
            tick={{ fontSize: 12, fontWeight: 500, fill: tickColor, fontFamily: 'var(--nx-font-mono)' }}
            axisLine={false}
            tickLine={false}
            tickMargin={8}
            unit={unit}
            width={unit ? 54 : 42}
          />
          <Tooltip content={<CustomChartTooltip unit={unit} />} />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '13px', paddingTop: '14px', color: tickColor }}
            formatter={(value) => <span className="text-[#475569] dark:text-[#A1ADC2]">{value}</span>}
          />
          {series.map((s, idx) => {
            const strokeColor = resolveSeriesColor(s.color, idx, isDark);
            return (
              <Line
                key={s.dataKey}
                type="monotone"
                dataKey={s.dataKey}
                name={s.name}
                stroke={strokeColor}
                strokeWidth={2.4}
                strokeDasharray={s.dashed ? '5 4' : undefined}
                dot={{ r: 3, fill: strokeColor, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: strokeColor, stroke: isDark ? '#13131A' : '#FFFFFF', strokeWidth: 2 }}
                animationDuration={450}
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function NexusAreaChart<T extends object>({
  data,
  xKey,
  series,
  height = 260,
  unit = '',
}: ChartBaseProps<T>) {
  const uid = useId().replace(/:/g, '');
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : '#EFE5E3';
  const tickColor = isDark ? '#8E8BA0' : '#6B7280';

  if (!data.length) {
    return <EmptyState title="No area data" description="Adjust filters to view area series." />;
  }

  return (
    <div className="w-full pt-1 tabular-nums nx-chart-wrap" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 14, right: 18, left: 4, bottom: 8 }}>
          <defs>
            {series.map((s, idx) => {
              const strokeColor = resolveSeriesColor(s.color, idx, isDark);
              return (
                <linearGradient key={s.dataKey} id={`nxArea-${uid}-${idx}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={strokeColor} stopOpacity={isDark ? 0.3 : 0.22} />
                  <stop offset="95%" stopColor={strokeColor} stopOpacity={0.01} />
                </linearGradient>
              );
            })}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 12, fontWeight: 500, fill: tickColor, fontFamily: 'var(--nx-font-mono)' }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
            tickMargin={10}
            height={32}
            padding={{ left: 10, right: 10 }}
          />
          <YAxis
            tick={{ fontSize: 12, fontWeight: 500, fill: tickColor, fontFamily: 'var(--nx-font-mono)' }}
            axisLine={false}
            tickLine={false}
            tickMargin={8}
            unit={unit}
            width={unit ? 54 : 42}
          />
          <Tooltip content={<CustomChartTooltip unit={unit} />} />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '13px', paddingTop: '14px', color: tickColor }}
            formatter={(value) => <span className="text-[#52525B] dark:text-[#A4A1B5]">{value}</span>}
          />
          {series.map((s, idx) => {
            const strokeColor = resolveSeriesColor(s.color, idx, isDark);
            return (
              <Area
                key={s.dataKey}
                type="monotone"
                dataKey={s.dataKey}
                name={s.name}
                stroke={strokeColor}
                strokeDasharray={s.dashed ? '5 4' : undefined}
                fill={`url(#nxArea-${uid}-${idx})`}
                strokeWidth={2.2}
                activeDot={{ r: 5, fill: strokeColor, stroke: isDark ? '#13131A' : '#FFFFFF', strokeWidth: 2 }}
                animationDuration={450}
              />
            );
          })}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function NexusBarChart<T extends object>({
  data,
  xKey,
  series,
  height = 260,
  stacked = false,
  unit = '',
}: ChartBaseProps<T> & { stacked?: boolean }) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : '#EFE5E3';
  const tickColor = isDark ? '#8E8BA0' : '#6B7280';

  if (!data.length) {
    return <EmptyState title="No bar data" description="Adjust filters to view distribution." />;
  }

  return (
    <div className="w-full pt-1 tabular-nums nx-chart-wrap" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 14, right: 18, left: 4, bottom: 8 }}
          barGap={5}
          barCategoryGap="24%"
        >
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 12, fontWeight: 500, fill: tickColor, fontFamily: 'var(--nx-font-mono)' }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
            tickMargin={10}
            height={32}
          />
          <YAxis
            tick={{ fontSize: 12, fontWeight: 500, fill: tickColor, fontFamily: 'var(--nx-font-mono)' }}
            axisLine={false}
            tickLine={false}
            tickMargin={8}
            unit={unit}
            width={unit ? 54 : 42}
          />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(168,85,247,0.08)' : 'rgba(124,58,237,0.06)' }}
            content={<CustomChartTooltip unit={unit} />}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '13px', paddingTop: '14px', color: tickColor }}
            formatter={(value) => <span className="text-[#52525B] dark:text-[#A4A1B5]">{value}</span>}
          />
          {series.map((s, idx) => {
            const isTopStacked = stacked && idx === series.length - 1;
            const barColor = resolveSeriesColor(s.color, idx, isDark);
            return (
              <Bar
                key={s.dataKey}
                dataKey={s.dataKey}
                name={s.name}
                fill={barColor}
                stackId={stacked ? 'stack' : undefined}
                maxBarSize={36}
                radius={!stacked || isTopStacked ? [5, 5, 0, 0] : [0, 0, 0, 0]}
                animationDuration={450}
              />
            );
          })}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

export function NexusDonutChart({
  data,
  height = 250,
  centerLabel = 'Total',
  unit = '',
}: {
  data: DonutSlice[];
  height?: number;
  centerLabel?: string;
  unit?: string;
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const total = data.reduce((acc, d) => acc + d.value, 0);

  if (!data.length) {
    return <EmptyState title="No distribution data" description="No slices available." />;
  }

  const ringHeight = Math.max(168, height - 68);

  return (
    <div className="flex flex-col justify-between gap-3 pt-1 tabular-nums">
      <div className="relative w-full" style={{ height: ringHeight }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={74}
              paddingAngle={3}
              cornerRadius={4}
              stroke={isDark ? '#13131A' : '#FFFFFF'}
              strokeWidth={2}
              animationDuration={450}
            >
              {data.map((entry, idx) => (
                <Cell key={entry.name} fill={resolveLightSliceColor(entry.color, idx, isDark)} />
              ))}
            </Pie>
            <Tooltip content={<CustomChartTooltip unit={unit} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] dark:text-[#707D94] font-medium">
            {centerLabel}
          </span>
          <span className="font-mono text-lg font-bold text-[var(--text-primary)] dark:text-[#F1F5F9] tabular-nums leading-tight">
            {total}
          </span>
        </div>
      </div>

      {/* Separated structured legend below donut ring */}
      <div className="pt-3 border-t border-[var(--border-subtle)] dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
        {data.map((entry, idx) => (
          <div key={entry.name} className="flex items-center justify-between gap-2 min-w-0">
            <span className="flex items-center gap-1.5 text-[var(--text-secondary)] dark:text-[#A1ADC2] min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: resolveLightSliceColor(entry.color, idx, isDark) }}
              />
              <span className="truncate">{entry.name}</span>
            </span>
            <span className="font-mono font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9] tabular-nums shrink-0 whitespace-nowrap">
              {entry.value}
              {unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Lightweight inline SVG trend sparkline for instant zero-lag KPI cards.
 */
export function Sparkline({
  data,
  color = '#7C3AED',
}: {
  data: number[];
  color?: string;
}) {
  const uid = useId().replace(/:/g, '');
  if (!data || data.length < 2) return null;

  const width = 76;
  const height = 34;
  const pad = 3;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (width - pad * 2);
    const y = height - pad - ((v - min) / range) * (height - pad * 2);
    return { x, y };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height} L ${points[0].x.toFixed(1)} ${height} Z`;
  const lastPoint = points[points.length - 1];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="w-[76px] h-[34px] shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`nxSpark-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#nxSpark-${uid})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastPoint.x} cy={lastPoint.y} r="2.6" fill={color} />
    </svg>
  );
}

export interface InvestmentCategory {
  id: string;
  label: string;
  percentage: number;
  fte: number;
  targetPercentage: number;
  storyPoints: number;
  color: string;
  summary: string;
}

export function EngineeringInvestmentBar({
  categories,
  selectedId,
  onSelect,
}: {
  categories: InvestmentCategory[];
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeId = hoveredId ?? selectedId ?? categories[0]?.id;
  const active = categories.find((c) => c.id === activeId) || categories[0];

  const getBarColor = (cat: InvestmentCategory, idx: number) => {
    if (isDark) return cat.color;
    const lightMap: Record<string, string> = {
      feature: '#7C3AED',
      debt: '#B852A1',
      ai: '#EA6A3B',
      bugs: '#D97706',
    };
    return lightMap[cat.id] || ['#7C3AED', '#B852A1', '#EA6A3B', '#D97706'][idx % 4];
  };

  return (
    <div className="space-y-4">
      {/* Stacked Horizontal Allocation Bar */}
      <div className="h-4 w-full rounded-full overflow-hidden flex gap-0.5 bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] p-0.5 border border-[var(--border-subtle)] dark:border-white/10">
        {categories.map((cat, idx) => {
          const isHighlighted = active?.id === cat.id;
          const color = getBarColor(cat, idx);
          return (
            <button
              key={cat.id}
              type="button"
              onMouseEnter={() => setHoveredId(cat.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onSelect?.(selectedId === cat.id ? null : cat.id)}
              aria-label={`${cat.label}: ${cat.percentage}%`}
              className={cn(
                'h-full rounded-full transition-all duration-300 cursor-pointer relative focus-visible:outline-none',
                isHighlighted ? 'opacity-100 brightness-110' : 'opacity-75 hover:opacity-95'
              )}
              style={{
                width: `${cat.percentage}%`,
                backgroundColor: color,
              }}
            />
          );
        })}
      </div>

      {/* Category Cards Grid (2x2 on tablet/desktop prevents cramped wrapping inside half-width cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {categories.map((cat, idx) => {
          const isActive = active?.id === cat.id;
          const delta = cat.percentage - cat.targetPercentage;
          const color = getBarColor(cat, idx);
          return (
            <button
              key={cat.id}
              type="button"
              onMouseEnter={() => setHoveredId(cat.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onSelect?.(selectedId === cat.id ? null : cat.id)}
              className={cn(
                'text-left p-3.5 rounded-2xl border transition-all duration-150 active:scale-[0.98] cursor-pointer min-w-0 space-y-2',
                isActive
                  ? 'bg-gradient-to-br from-[#F5EFFE] to-[#FFF1EB] dark:from-[#231938] dark:to-[#281816] border-[#DFD0FA] dark:border-[#A855F7]/35 shadow-xs'
                  : 'bg-[var(--bg-surface)] dark:bg-[#13131A] border-[var(--border-subtle)] dark:border-white/10 hover:border-[var(--border-strong)] dark:hover:border-white/20'
              )}
            >
              <div className="flex items-center justify-between gap-2 min-w-0">
                <span className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] dark:text-[#A4A1B5] min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="truncate">{cat.label}</span>
                </span>
                <span className="font-display text-xs font-medium text-[var(--text-muted)] dark:text-[#8E8BA0] tabular-nums whitespace-nowrap shrink-0">
                  {cat.fte.toFixed(1)} FTE
                </span>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 min-w-0">
                <span className="font-mono text-xl font-bold text-[var(--text-primary)] dark:text-[#F4F3F8] tabular-nums whitespace-nowrap">
                  {cat.percentage}%
                </span>
                <span
                  className={cn(
                    'font-display text-xs tabular-nums font-semibold whitespace-nowrap',
                    delta >= 0
                      ? 'text-emerald-700 dark:text-[#34D399]'
                      : 'text-amber-700 dark:text-[#F5B335]'
                  )}
                >
                  {delta >= 0 ? `+${delta}%` : `${delta}%`} vs goal
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Hover Breakdown Callout */}
      {active && (
        <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] border border-[var(--border-subtle)] dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 mt-1 sm:mt-0"
              style={{
                backgroundColor: getBarColor(
                  active,
                  Math.max(0, categories.findIndex((c) => c.id === active.id))
                ),
              }}
            />
            <p className="min-w-0 leading-relaxed text-[var(--text-secondary)] dark:text-[#A4A1B5]">
              <span className="font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8] mr-1.5">
                {active.label}:
              </span>
              {active.summary}
            </p>
          </div>
          <div className="flex items-center gap-4 font-display font-medium tabular-nums text-xs shrink-0 whitespace-nowrap">
            <span className="text-[var(--text-secondary)] dark:text-[#A4A1B5]">
              Effort:{' '}
              <strong className="text-[var(--text-primary)] dark:text-[#F4F3F8]">
                {active.fte.toFixed(1)} FTE
              </strong>
            </span>
            <span className="text-[var(--text-secondary)] dark:text-[#A4A1B5]">
              Volume:{' '}
              <strong className="text-[var(--text-primary)] dark:text-[#F4F3F8]">
                {active.storyPoints} pts
              </strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export interface SdlcStage {
  id: 'coding' | 'pickup' | 'review' | 'deploy';
  label: string;
  hours: number;
  slaHours: number;
  status: 'Healthy' | 'Elevated' | 'Bottleneck';
  color: string;
  detail: string;
  ownerHint: string;
}

export function SdlcBottleneckBar({
  stages,
  selectedStageId,
  onSelectStage,
}: {
  stages: SdlcStage[];
  selectedStageId: string | null;
  onSelectStage: (stageId: SdlcStage['id'] | null) => void;
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const [hoveredStage, setHoveredStage] = useState<SdlcStage['id'] | null>(null);
  const totalHours = stages.reduce((acc, s) => acc + s.hours, 0) || 1;
  const focusedId = hoveredStage ?? selectedStageId ?? stages.find((s) => s.status === 'Bottleneck')?.id ?? stages[0]?.id;
  const focused = stages.find((s) => s.id === focusedId) || stages[0];

  const getStageColor = (stage: SdlcStage) => {
    if (isDark) return stage.color;
    const map: Record<SdlcStage['id'], string> = {
      coding: '#7C3AED',
      pickup: '#B852A1',
      review: '#D97706',
      deploy: stage.status === 'Bottleneck' ? '#E11D48' : '#EA6A3B',
    };
    return map[stage.id];
  };

  return (
    <div className="space-y-4">
      {/* Proportional Flow Bar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[var(--text-secondary)] dark:text-[#A4A1B5]">
            Click or hover any SDLC phase to inspect latency &amp; filter risks
          </span>
          <span className="font-mono font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8] tabular-nums whitespace-nowrap">
            Total End-to-End: {totalHours.toFixed(1)}h
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {stages.map((stage, idx) => {
            const sharePct = Math.round((stage.hours / totalHours) * 100);
            const isSelected = selectedStageId === stage.id;
            const isFocused = focused?.id === stage.id;
            const stageColor = getStageColor(stage);
            const statusTextClass =
              stage.status === 'Bottleneck'
                ? 'text-rose-700 dark:text-[#F26D69]'
                : stage.status === 'Elevated'
                ? 'text-amber-700 dark:text-[#F5B335]'
                : 'text-emerald-700 dark:text-[#22C58B]';

            return (
              <button
                key={stage.id}
                type="button"
                onMouseEnter={() => setHoveredStage(stage.id)}
                onMouseLeave={() => setHoveredStage(null)}
                onClick={() => onSelectStage(isSelected ? null : stage.id)}
                className={cn(
                  'text-left p-3.5 rounded-2xl border transition-all duration-150 active:scale-[0.98] cursor-pointer min-w-0 space-y-2.5',
                  isSelected
                    ? 'bg-gradient-to-br from-[#F5EFFE] to-[#FFF1EB] dark:from-[#231938] dark:to-[#281816] border-[var(--accent-primary)] dark:border-[#EE7444] ring-1 ring-[#7C3AED]/25 dark:ring-[#EE7444]/30'
                    : isFocused
                    ? 'bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] border-[var(--border-strong)] dark:border-white/25'
                    : 'bg-[var(--bg-surface)] dark:bg-[#13131A] border-[var(--border-subtle)] dark:border-white/10 hover:border-[var(--border-strong)] dark:hover:border-white/20'
                )}
              >
                <div className="flex items-center justify-between gap-2 text-xs min-w-0">
                  <span className="font-display font-semibold text-[var(--text-muted)] dark:text-[#8E8BA0] tabular-nums whitespace-nowrap">
                    0{idx + 1} · {sharePct}%
                  </span>
                  <span className={cn('font-semibold whitespace-nowrap shrink-0', statusTextClass)}>
                    {stage.status}
                  </span>
                </div>

                <div className="font-semibold text-[15px] text-[var(--text-primary)] dark:text-[#F4F3F8] truncate">
                  {stage.label}
                </div>

                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 min-w-0">
                  <span className="font-display text-xl font-bold text-[var(--text-primary)] dark:text-[#F4F3F8] tabular-nums whitespace-nowrap">
                    {stage.hours.toFixed(1)}h
                  </span>
                  <span className="font-display font-medium text-xs text-[var(--text-muted)] dark:text-[#8E8BA0] tabular-nums whitespace-nowrap">
                    SLA ≤ {stage.slaHours}h
                  </span>
                </div>

                <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface-subtle)] dark:bg-[#0B0B0E] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((stage.hours / Math.max(stage.slaHours * 1.4, stage.hours)) * 100))}%`,
                      backgroundColor: stageColor,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Stage Diagnostic Bar */}
      {focused && (
        <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] border border-[var(--border-subtle)] dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: getStageColor(focused) }}
              />
              <span className="font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8]">
                {focused.label} Stage Telemetry
              </span>
              {selectedStageId && (
                <span className="font-display font-semibold text-xs text-[var(--accent-primary)] dark:text-[#EE7444]">
                  · Active Risk Filter
                </span>
              )}
            </div>
            <p className="text-[var(--text-secondary)] dark:text-[#A4A1B5] leading-relaxed">{focused.detail}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <span className="font-display font-medium text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5] whitespace-nowrap">
              Focus: <strong className="text-[var(--text-primary)] dark:text-[#F4F3F8]">{focused.ownerHint}</strong>
            </span>
            {selectedStageId && (
              <button
                type="button"
                onClick={() => onSelectStage(null)}
                className="text-xs font-medium text-[var(--accent-primary)] dark:text-[#EE7444] hover:underline cursor-pointer whitespace-nowrap"
              >
                Clear stage filter
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
