import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, RefreshCw, Rocket, ShieldAlert } from 'lucide-react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { MetricCard } from '@/src/components/ui/MetricCard';
import { Card } from '@/src/components/ui/Card';
import { Select } from '@/src/components/ui/Input';
import { Skeleton } from '@/src/components/ui/EmptyState';
import { DataTable, ColumnDef } from '@/src/components/ui/DataTable';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import {
  EngineeringInvestmentBar,
  InvestmentCategory,
  NexusAreaChart,
  NexusBarChart,
  NexusDonutChart,
  NexusLineChart,
  SdlcBottleneckBar,
  SdlcStage,
} from '@/src/components/charts/Charts';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { engineeringService } from '@/src/services/engineeringService';
import { CHART_COLORS, DATE_RANGE_OPTIONS, DateRangeValue } from '@/src/lib/constants';
import { cn } from '@/src/lib/utils';

interface DeliveryRow {
  projectId: string;
  projectName: string;
  teamName: string;
  repository: string;
  completedItems: number;
  avgLeadTimeHours: number;
  deployments: number;
  changeFailureRate: number;
  status: string;
}

export function DeliveryPage() {
  const { projects } = useWorkspace();
  const teams = engineeringService.getTeams();

  const [dateRange, setDateRange] = useState<DateRangeValue>('30d');
  const [projectFilter, setProjectFilter] = useState('all');
  const [teamFilter, setTeamFilter] = useState('all');
  const [repoFilter, setRepoFilter] = useState('all');
  const [selectedStage, setSelectedStage] = useState<SdlcStage['id'] | null>(null);
  const [selectedInvestment, setSelectedInvestment] = useState<string | null>(null);
  const [loadingScope, setLoadingScope] = useState(false);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    setLoadingScope(true);
    const t = window.setTimeout(() => setLoadingScope(false), 230);
    return () => window.clearTimeout(t);
  }, [dateRange, projectFilter, teamFilter]);

  const series = useMemo(
    () => engineeringService.getDeliverySeries(dateRange, projectFilter),
    [dateRange, projectFilter]
  );

  const latest = series[series.length - 1];

  const cycleDistribution = [
    { bucket: '0–4h', count: 14 },
    { bucket: '4–12h', count: 23 },
    { bucket: '12–24h', count: 16 },
    { bucket: '24–48h', count: 9 },
    { bucket: '48h+', count: 5 },
  ];

  const statusBreakdown = [
    { name: 'Deployed', value: 49, color: CHART_COLORS.success },
    { name: 'In Review', value: 11, color: CHART_COLORS.orange },
    { name: 'Blocked', value: 4, color: CHART_COLORS.danger },
    { name: 'In Progress', value: 18, color: CHART_COLORS.info },
  ];

  const investmentCategories: InvestmentCategory[] = useMemo(
    () => [
      {
        id: 'feature',
        label: 'Feature Work',
        percentage: 54,
        targetPercentage: 55,
        fte: 21.6,
        storyPoints: 148,
        color: CHART_COLORS.info,
        summary: 'Product initiatives across Checkout v3, SSO Federation, and Settlement API.',
      },
      {
        id: 'debt',
        label: 'Tech Debt',
        percentage: 19,
        targetPercentage: 18,
        fte: 7.6,
        storyPoints: 52,
        color: CHART_COLORS.orange,
        summary: 'Architecture refactors and integration container stabilization.',
      },
      {
        id: 'ai',
        label: 'AI Tooling',
        percentage: 16,
        targetPercentage: 15,
        fte: 6.4,
        storyPoints: 44,
        color: '#8B5CF6',
        summary: 'AI-assisted pull request verification and automated test expansion.',
      },
      {
        id: 'bugs',
        label: 'Bugs',
        percentage: 11,
        targetPercentage: 12,
        fte: 4.4,
        storyPoints: 30,
        color: CHART_COLORS.success,
        summary: 'Regression fixes and edge-case validation in ingestion webhooks.',
      },
    ],
    []
  );

  const sdlcStages: SdlcStage[] = useMemo(() => {
    const leadHrs = latest?.leadTimeHours ?? 21.4;
    const cycleHrs = latest?.cycleTimeHours ?? 16.8;
    const coding = Number((cycleHrs * 0.45).toFixed(1));
    const pickup = Number((cycleHrs * 0.21).toFixed(1));
    const review = Number((cycleHrs * 0.34).toFixed(1));
    const deploy = Number(Math.max(1.2, leadHrs - cycleHrs).toFixed(1));
    return [
      {
        id: 'coding',
        label: 'Coding',
        hours: coding,
        slaHours: 10,
        status: coding > 10 ? 'Elevated' : 'Healthy',
        color: CHART_COLORS.info,
        detail: 'Elapsed time between initial branch commit and PR review submission.',
        ownerHint: 'Batch sizing < 250 LOC',
      },
      {
        id: 'pickup',
        label: 'Review Pickup',
        hours: pickup,
        slaHours: 4,
        status: pickup > 4 ? 'Elevated' : 'Healthy',
        color: '#8B5CF6',
        detail: 'Queue duration before first reviewer comment or approval event.',
        ownerHint: 'Automated codeowner routing',
      },
      {
        id: 'review',
        label: 'Review',
        hours: review,
        slaHours: 6,
        status: review > 6 ? 'Bottleneck' : 'Healthy',
        color: CHART_COLORS.orange,
        detail: 'Active review iteration cycles across Core Platform & Data Telemetry.',
        ownerHint: 'Reviewer workload balancing',
      },
      {
        id: 'deploy',
        label: 'Deploy',
        hours: deploy,
        slaHours: 4,
        status: deploy > 4 ? 'Elevated' : 'Healthy',
        color: CHART_COLORS.success,
        detail: 'CI build, SonarQube gate check, and production rollout duration.',
        ownerHint: 'Parallel Jenkins matrix',
      },
    ];
  }, [latest]);

  const rows: DeliveryRow[] = useMemo(() => {
    const builds = engineeringService.getBuilds();
    return projects
      .map((p, idx) => {
        const team = teams.find((t) => t.id === p.teamId);
        const pBuilds = builds.filter((b) => b.projectId === p.id);
        const failed = pBuilds.filter((b) => b.status === 'Failed').length;
        const cfr = pBuilds.length ? Number(((failed / pBuilds.length) * 100).toFixed(1)) : 2.5;
        return {
          projectId: p.id,
          projectName: p.name,
          teamName: team?.name || 'Engineering',
          repository: p.repository,
          completedItems: 14 + idx * 5,
          avgLeadTimeHours: Number((14.8 + idx * 3.1).toFixed(1)),
          deployments: 4 + ((idx + 2) % 6) * 2,
          changeFailureRate: cfr,
          status: p.status,
        };
      })
      .filter((row) => {
        if (projectFilter !== 'all' && row.projectId !== projectFilter) return false;
        if (teamFilter !== 'all' && row.teamName !== teamFilter) return false;
        if (repoFilter !== 'all' && row.repository !== repoFilter) return false;
        if (selectedStage === 'deploy' && row.changeFailureRate === 0) return false;
        return true;
      });
  }, [projects, teams, projectFilter, teamFilter, repoFilter, selectedStage]);

  const columns: ColumnDef<DeliveryRow>[] = [
    { key: 'project', header: 'Project', sortValue: (r) => r.projectName, render: (r) => <span className="font-semibold">{r.projectName}</span> },
    { key: 'team', header: 'Team', sortValue: (r) => r.teamName, render: (r) => <span>{r.teamName}</span> },
    { key: 'completed', header: 'Completed Items', align: 'right', sortValue: (r) => r.completedItems, render: (r) => <span className="font-display font-semibold tabular-nums">{r.completedItems}</span> },
    { key: 'leadTime', header: 'Avg Lead Time', align: 'right', sortValue: (r) => r.avgLeadTimeHours, render: (r) => <span className="font-display font-semibold tabular-nums">{r.avgLeadTimeHours}h</span> },
    { key: 'deploys', header: 'Deployments', align: 'right', sortValue: (r) => r.deployments, render: (r) => <span className="font-display font-semibold tabular-nums">{r.deployments}</span> },
    { key: 'cfr', header: 'Change Failure Rate', align: 'right', sortValue: (r) => r.changeFailureRate, render: (r) => <span className="font-display font-semibold tabular-nums">{r.changeFailureRate}%</span> },
    { key: 'status', header: 'Status', sortValue: (r) => r.status, render: (r) => <StatusBadge label={r.status} tone={getToneForValue(r.status)} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery Intelligence"
        description="Understand how efficiently engineering work moves from planning to production."
        actions={
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#0E1320] border border-[var(--border-subtle)] dark:border-white/10">
            {DATE_RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDateRange(opt.value)}
                className={cn(
                  'px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer',
                  dateRange === opt.value
                    ? 'bg-[var(--bg-surface)] dark:bg-[#151C2F] text-[var(--accent-primary)] font-semibold dark:text-[#F48638] border border-[var(--border-subtle)] dark:border-white/15 shadow-xs'
                    : 'text-[var(--text-secondary)] dark:text-[#A1ADC2] hover:text-[var(--text-primary)] dark:hover:text-white'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        }
      />

      {/* DORA KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Deployment Frequency"
          value={latest?.deployments ?? 34}
          unit="/ week"
          deltaText="+9.7%"
          previousPeriodText="vs prior period"
          trendDirection="up"
          trendIsGood={true}
          sparkline={series.map((s) => s.deployments)}
          tooltip="Number of production releases per week across selected scope."
          icon={Rocket}
        />
        <MetricCard
          label="Lead Time for Changes"
          value={latest?.leadTimeHours ?? 21.4}
          unit="hrs"
          deltaText="-15.7%"
          previousPeriodText="faster than prior"
          trendDirection="down"
          trendIsGood={true}
          sparkline={series.map((s) => s.leadTimeHours)}
          tooltip="Average duration from initial commit to production deployment."
          icon={Clock}
        />
        <MetricCard
          label="Change Failure Rate"
          value={`${latest?.changeFailureRate ?? 4.2}%`}
          deltaText="-1.2 pts"
          previousPeriodText="DORA stability benchmark"
          trendDirection="down"
          trendIsGood={true}
          sparkline={series.map((s) => s.changeFailureRate)}
          tooltip="Share of deployments causing a production incident or rollback."
          icon={ShieldAlert}
        />
        <MetricCard
          label="Mean Time to Recovery"
          value={latest?.mttrHours ?? 1.4}
          unit="hrs"
          deltaText="-22%"
          previousPeriodText="vs prior period"
          trendDirection="down"
          trendIsGood={true}
          sparkline={series.map((s) => s.mttrHours)}
          tooltip="Average elapsed time to restore service after a failed release."
          icon={RefreshCw}
        />
      </div>

      {/* Allocation & Bottleneck Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card spotlight className="xl:col-span-6 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10 space-y-0.5">
            <h2 className="text-[15px] font-semibold">Investment Mix Across Delivery Scope</h2>
            <p className="text-xs text-[#5E687B] dark:text-[#8B97AE]">Hover or click a segment to inspect FTE allocation vs quarterly goal</p>
          </div>
          <EngineeringInvestmentBar
            categories={investmentCategories}
            selectedId={selectedInvestment}
            onSelect={setSelectedInvestment}
          />
        </Card>

        <Card spotlight className="xl:col-span-6 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10 space-y-0.5">
            <h2 className="text-[15px] font-semibold">SDLC Stage Latency &amp; Bottlenecks</h2>
            <p className="text-xs text-[#5E687B] dark:text-[#8B97AE]">Identify where lead time slows down across coding, pickup, review, and deploy</p>
          </div>
          <SdlcBottleneckBar
            stages={sdlcStages}
            selectedStageId={selectedStage}
            onSelectStage={setSelectedStage}
          />
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10 space-y-0.5">
            <h2 className="text-[15px] font-semibold">Lead Time Trend (Hours)</h2>
            <p className="text-xs text-[#5E687B] dark:text-[#8B97AE]">Commit-to-production vs pull request cycle duration</p>
          </div>
          {loadingScope ? (
            <Skeleton className="h-[255px] w-full rounded-lg" />
          ) : (
            <NexusLineChart
              data={series}
              xKey="week"
              height={255}
              unit="h"
              series={[
                { dataKey: 'leadTimeHours', name: 'Lead Time', color: CHART_COLORS.info },
                { dataKey: 'cycleTimeHours', name: 'Cycle Time', color: CHART_COLORS.orange },
              ]}
            />
          )}
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10 space-y-0.5">
            <h2 className="text-[15px] font-semibold">Deployment Frequency &amp; Throughput</h2>
            <p className="text-xs text-[#5E687B] dark:text-[#8B97AE]">Completed work items alongside weekly production releases</p>
          </div>
          {loadingScope ? (
            <Skeleton className="h-[255px] w-full rounded-lg" />
          ) : (
            <NexusAreaChart
              data={series}
              xKey="week"
              height={255}
              series={[
                { dataKey: 'throughput', name: 'Work Items Completed', color: CHART_COLORS.info },
                { dataKey: 'deployments', name: 'Deployments', color: CHART_COLORS.orange },
              ]}
            />
          )}
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10 space-y-0.5">
            <h2 className="text-[15px] font-semibold">Cycle Time Distribution</h2>
            <p className="text-xs text-[#5E687B] dark:text-[#8B97AE]">Pull request completion volume across time buckets</p>
          </div>
          <NexusBarChart
            data={cycleDistribution}
            xKey="bucket"
            height={250}
            series={[{ dataKey: 'count', name: 'Pull Requests', color: CHART_COLORS.orange }]}
          />
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10 space-y-0.5">
            <h2 className="text-[15px] font-semibold">Delivery Status Breakdown</h2>
            <p className="text-xs text-[#5E687B] dark:text-[#8B97AE]">Current stage distribution of active engineering items</p>
          </div>
          <NexusDonutChart data={statusBreakdown} height={250} centerLabel="Work Items" />
        </Card>
      </div>

      {/* Filters & Delivery Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <Select
            aria-label="Filter by project"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Projects' },
              ...projects.map((p) => ({ value: p.id, label: p.name })),
            ]}
          />
          <Select
            aria-label="Filter by team"
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Teams' },
              ...teams.map((t) => ({ value: t.name, label: t.name })),
            ]}
          />
          <Select
            aria-label="Filter by repository"
            value={repoFilter}
            onChange={(e) => setRepoFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Repositories' },
              ...projects.map((p) => ({ value: p.repository, label: p.repository.split('/')[1] })),
            ]}
          />
        </div>

        <DataTable data={rows} columns={columns} keyExtractor={(r) => r.projectId} />
      </div>
    </div>
  );
}
