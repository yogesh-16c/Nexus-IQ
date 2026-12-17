import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Clock,
  Download,
  FolderKanban,
  GitPullRequest,
  RefreshCw,
  Rocket,
  ShieldAlert,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import { PageHeader, SectionHeader } from '@/src/components/ui/PageHeader';
import { Button } from '@/src/components/ui/Button';
import { Select } from '@/src/components/ui/Input';
import { MetricCard } from '@/src/components/ui/MetricCard';
import { Card } from '@/src/components/ui/Card';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { ProviderIcon } from '@/src/components/ui/ProviderIcon';
import { Progress, Skeleton } from '@/src/components/ui/EmptyState';
import {
  EngineeringInvestmentBar,
  InvestmentCategory,
  NexusAreaChart,
  NexusBarChart,
  NexusLineChart,
  SdlcBottleneckBar,
  SdlcStage,
} from '@/src/components/charts/Charts';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { useNotifications } from '@/src/context/NotificationContext';
import { engineeringService } from '@/src/services/engineeringService';
import { CHART_COLORS, DATE_RANGE_OPTIONS, DateRangeValue } from '@/src/lib/constants';
import { cn, downloadCsv, formatDateTime, formatRelativeTime } from '@/src/lib/utils';

export function DashboardPage() {
  const { projects, integrations, risks } = useWorkspace();
  const { pushToast } = useNotifications();
  const navigate = useNavigate();

  const [dateRange, setDateRange] = useState<DateRangeValue>('30d');
  const [projectId, setProjectId] = useState<string>('all');
  const [lastRefreshed, setLastRefreshed] = useState<string>(new Date().toISOString());
  const [refreshing, setRefreshing] = useState(false);
  const [switchingScope, setSwitchingScope] = useState(false);
  const [selectedStage, setSelectedStage] = useState<SdlcStage['id'] | null>(null);
  const [selectedInvestment, setSelectedInvestment] = useState<string | null>(null);
  const didMountRef = useRef(false);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    setSwitchingScope(true);
    const t = window.setTimeout(() => setSwitchingScope(false), 240);
    return () => window.clearTimeout(t);
  }, [dateRange, projectId]);

  const deliverySeries = useMemo(
    () => engineeringService.getDeliverySeries(dateRange, projectId),
    [dateRange, projectId]
  );
  const pullRequests = useMemo(() => engineeringService.getPullRequests(projectId), [projectId]);
  const builds = useMemo(() => engineeringService.getBuilds(projectId), [projectId]);
  const qualityMetrics = useMemo(() => engineeringService.getQualityMetrics(projectId), [projectId]);
  const insights = useMemo(() => engineeringService.getInsights(projectId), [projectId]);
  const sprints = engineeringService.getSprints();
  const activeSprint = sprints.find((s) => s.status === 'Active') || sprints[0];

  const activeProjectsCount = useMemo(() => {
    const filtered = projectId === 'all' ? projects : projects.filter((p) => p.id === projectId);
    return filtered.filter((p) => p.status !== 'Completed').length;
  }, [projects, projectId]);

  const openPrs = pullRequests.filter((pr) => pr.status === 'Open' || pr.status === 'Review Pending');
  const mergedPrs = pullRequests.filter((pr) => pr.status === 'Merged');
  const pendingReviews = pullRequests.filter((pr) => pr.status === 'Review Pending');
  const avgReviewHours = pullRequests.length
    ? (pullRequests.reduce((acc, p) => acc + p.reviewTimeHours, 0) / pullRequests.length).toFixed(1)
    : '0.0';

  const latestDelivery = deliverySeries[deliverySeries.length - 1];
  const avgCoverage = qualityMetrics.length
    ? (qualityMetrics.reduce((acc, q) => acc + q.coverage, 0) / qualityMetrics.length).toFixed(1)
    : '0.0';
  const totalDebt = qualityMetrics.reduce((acc, q) => acc + q.technicalDebtHours, 0);
  const totalBugs = qualityMetrics.reduce((acc, q) => acc + q.bugs, 0);
  const totalVulns = qualityMetrics.reduce((acc, q) => acc + q.vulnerabilities, 0);

  const successBuilds = builds.filter((b) => b.status === 'Success').length;
  const failedBuilds = builds.filter((b) => b.status === 'Failed').length;
  const buildPassRate = builds.length ? ((successBuilds / builds.length) * 100).toFixed(1) : '0.0';
  const avgBuildSec = builds.length
    ? Math.round(builds.reduce((acc, b) => acc + b.durationSec, 0) / builds.length)
    : 0;

  const filteredRisks = projectId === 'all' ? risks : risks.filter((r) => r.projectId === projectId);
  const openRisks = filteredRisks.filter((r) => r.status !== 'Resolved');

  const stageFilteredRisks = useMemo(() => {
    if (!selectedStage) return openRisks;
    const keywordMap: Record<SdlcStage['id'], string[]> = {
      coding: ['coverage', 'debt', 'refactor', 'test'],
      pickup: ['review', 'reviewer', 'wait', 'pr'],
      review: ['review', 'pr', 'bottleneck', 'blocked'],
      deploy: ['ci', 'pipeline', 'build', 'deploy', 'kafka', 'settlement'],
    };
    const keywords = keywordMap[selectedStage];
    const matched = openRisks.filter((r) =>
      keywords.some((kw) => `${r.title} ${r.description} ${r.category}`.toLowerCase().includes(kw))
    );
    return matched.length > 0 ? matched : openRisks;
  }, [openRisks, selectedStage]);

  const stageFilteredInsights = useMemo(() => {
    if (!selectedStage) return insights;
    const routeMap: Record<SdlcStage['id'], string[]> = {
      coding: ['/quality', '/delivery'],
      pickup: ['/pull-requests'],
      review: ['/pull-requests', '/risks'],
      deploy: ['/cicd', '/delivery', '/risks'],
    };
    const routes = routeMap[selectedStage];
    const matched = insights.filter((i) => routes.includes(i.targetRoute));
    return matched.length > 0 ? matched : insights;
  }, [insights, selectedStage]);

  const criticalRiskCount = stageFilteredRisks.filter((r) => r.severity === 'Critical').length;
  const highRiskCount = stageFilteredRisks.filter((r) => r.severity === 'High').length;
  const mediumRiskCount = stageFilteredRisks.filter((r) => r.severity === 'Medium').length;

  const healthScore = Math.max(
    62,
    Math.round(92 - criticalRiskCount * 4 - failedBuilds * 1.5 - (Number(avgReviewHours) > 10 ? 3 : 0))
  );

  // Jellyfish-style investment allocation derived deterministically from active scope
  const investmentCategories: InvestmentCategory[] = useMemo(() => {
    const scopeOffset = projectId === 'all' ? 0 : (projectId.length % 5) - 2;
    const feat = Math.max(46, Math.min(62, 54 + scopeOffset * 2));
    const debt = Math.max(14, Math.min(25, 19 - scopeOffset));
    const ai = 16;
    const bugs = 100 - feat - debt - ai;
    return [
      {
        id: 'feature',
        label: 'Feature Work',
        percentage: feat,
        targetPercentage: 55,
        fte: (feat / 100) * 40,
        storyPoints: Math.round(activeSprint.plannedPoints * (feat / 100)),
        color: CHART_COLORS.info,
        summary: 'Roadmap initiatives across Checkout v3, SSO Federation, and Payments API.',
      },
      {
        id: 'debt',
        label: 'Tech Debt',
        percentage: debt,
        targetPercentage: 18,
        fte: (debt / 100) * 40,
        storyPoints: Math.round(activeSprint.plannedPoints * (debt / 100)),
        color: CHART_COLORS.orange,
        summary: 'Settlement connection pool hardening and CI container isolation.',
      },
      {
        id: 'ai',
        label: 'AI Tooling',
        percentage: ai,
        targetPercentage: 15,
        fte: (ai / 100) * 40,
        storyPoints: Math.round(activeSprint.plannedPoints * (ai / 100)),
        color: '#8B5CF6',
        summary: 'Automated PR review assistants, test generation, and risk correlation.',
      },
      {
        id: 'bugs',
        label: 'Bugs',
        percentage: bugs,
        targetPercentage: 12,
        fte: (bugs / 100) * 40,
        storyPoints: Math.round(activeSprint.plannedPoints * (bugs / 100)),
        color: CHART_COLORS.success,
        summary: 'Defect remediation across webhook mappers and currency formatting.',
      },
    ];
  }, [projectId, activeSprint.plannedPoints]);

  // Interactive SDLC Bottleneck Stages synced with current filter scope
  const sdlcStages: SdlcStage[] = useMemo(() => {
    const cycleHrs = latestDelivery?.cycleTimeHours ?? 16.8;
    const reviewHrs = Number(avgReviewHours) || 8.4;
    const codingHrs = Number(Math.max(4.5, cycleHrs * 0.48).toFixed(1));
    const pickupHrs = Number(Math.max(1.8, reviewHrs * 0.42).toFixed(1));
    const deployHrs = Number(Math.max(1.1, (avgBuildSec / 60) * 0.7 + failedBuilds * 0.6).toFixed(1));
    return [
      {
        id: 'coding',
        label: 'Coding',
        hours: codingHrs,
        slaHours: 12,
        status: codingHrs > 12 ? 'Elevated' : 'Healthy',
        color: CHART_COLORS.info,
        detail: `Median time from first commit to PR ready for review across ${openPrs.length + mergedPrs.length} tracked PRs.`,
        ownerHint: 'Commerce & Core Platform',
      },
      {
        id: 'pickup',
        label: 'Review Pickup',
        hours: pickupHrs,
        slaHours: 4,
        status: pickupHrs > 4 ? 'Elevated' : 'Healthy',
        color: '#8B5CF6',
        detail: `${pendingReviews.length} PRs currently awaiting initial peer review assignment.`,
        ownerHint: 'Secondary reviewer rotation',
      },
      {
        id: 'review',
        label: 'Review',
        hours: reviewHrs,
        slaHours: 8,
        status: reviewHrs > 8 ? 'Bottleneck' : 'Healthy',
        color: CHART_COLORS.orange,
        detail: `Review cycles account for the primary latency spike (+18.3% vs prior period) in Core Payments API.`,
        ownerHint: `${pendingReviews.length} pending reviews`,
      },
      {
        id: 'deploy',
        label: 'Deploy',
        hours: deployHrs,
        slaHours: 3,
        status: failedBuilds >= 2 ? 'Bottleneck' : 'Healthy',
        color: failedBuilds >= 2 ? CHART_COLORS.danger : CHART_COLORS.success,
        detail: `${failedBuilds} failed Jenkins runs impacted promotion latency across ${builds.length} builds.`,
        ownerHint: `${buildPassRate}% pipeline pass`,
      },
    ];
  }, [latestDelivery, avgReviewHours, avgBuildSec, failedBuilds, openPrs.length, mergedPrs.length, pendingReviews.length, builds.length, buildPassRate]);

  const handleRefresh = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setLastRefreshed(new Date().toISOString());
      setRefreshing(false);
      pushToast({
        title: 'Engineering metrics refreshed',
        description: 'Demo snapshot updated across connected tool datasets.',
        variant: 'success',
      });
    }, 320);
  };

  const handleExport = () => {
    downloadCsv(
      `nexusiq-overview-${dateRange}.csv`,
      ['Metric', 'Value', 'Scope'],
      [
        ['Active Projects', activeProjectsCount, projectId],
        ['Deployment Frequency (weekly)', latestDelivery?.deployments ?? 0, dateRange],
        ['Average Lead Time (hours)', latestDelivery?.leadTimeHours ?? 0, dateRange],
        ['Average PR Review Time (hours)', avgReviewHours, projectId],
        ['Change Failure Rate (%)', latestDelivery?.changeFailureRate ?? 0, dateRange],
        ['Engineering Health Score', `${healthScore}/100`, projectId],
        ['Build Success Rate (%)', buildPassRate, projectId],
        ['Open Risks', stageFilteredRisks.length, projectId],
      ]
    );
    pushToast({
      title: 'Overview exported',
      description: 'Downloaded CSV summary for current filter scope.',
      variant: 'info',
    });
  };

  const sprintCompletedTasks = activeSprint.issues.filter((i) => i.status === 'Done').length;
  const sprintBlockedTasks = activeSprint.issues.filter((i) => i.status === 'Blocked').length;
  const sprintRemainingTasks = activeSprint.issues.length - sprintCompletedTasks;
  const sprintPct = Math.round((activeSprint.completedPoints / activeSprint.plannedPoints) * 100);

  return (
    <div className="space-y-7">
      <PageHeader
        title="Engineering Overview"
        description="Monitor engineering performance, investment allocation, SDLC bottlenecks, and delivery risk."
        actions={
          <>
            {/* Quick-Filter Date Range Pills */}
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#0E1320] border border-[var(--border-subtle)] dark:border-white/10">
              {DATE_RANGE_OPTIONS.map((opt) => {
                const active = dateRange === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDateRange(opt.value)}
                    className={cn(
                      'px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer',
                      active
                        ? 'bg-[var(--bg-surface)] dark:bg-[#151C2F] text-[var(--accent-primary)] font-semibold dark:text-[#F48638] border border-[var(--border-subtle)] dark:border-white/15 shadow-xs'
                        : 'text-[var(--text-secondary)] dark:text-[#A1ADC2] hover:text-[var(--text-primary)] dark:hover:text-white'
                    )}
                  >
                    {opt.value}
                  </button>
                );
              })}
            </div>

            <Select
              aria-label="Project filter"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              options={[
                { value: 'all', label: 'All Projects' },
                ...projects.map((p) => ({ value: p.id, label: `${p.key} · ${p.name}` })),
              ]}
            />
            <Button variant="outline" size="md" onClick={handleRefresh} loading={refreshing}>
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </Button>
            <Button variant="secondary" size="md" onClick={handleExport}>
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text-secondary)] dark:text-[#94A3B8] -mt-4">
        <span className="font-display font-semibold tracking-[-0.01em] tabular-nums">
          Live telemetry snapshot · Refreshed {formatDateTime(lastRefreshed)}
        </span>
        <span className="font-display font-medium tracking-[-0.01em] tabular-nums">
          Scope: {projectId === 'all' ? `${projects.length} projects` : projects.find((p) => p.id === projectId)?.name} · {DATE_RANGE_OPTIONS.find((d) => d.value === dateRange)?.label}
        </span>
      </div>

      {/* 6 KPI Cards with CountUp & Inline SVG Sparklines (with shimmer skeleton when switching scope) */}
      {switchingScope ? (
        <section aria-label="Loading KPIs" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Card key={idx} padding="sm" className="p-4 sm:p-5 space-y-4">
              <Skeleton className="h-4 w-24" />
              <div className="flex items-center justify-between">
                <Skeleton className="h-7 w-16" />
                <Skeleton className="h-8 w-16" />
              </div>
              <Skeleton className="h-3 w-28" />
            </Card>
          ))}
        </section>
      ) : (
        <section aria-label="Key Engineering KPIs" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-4">
          <MetricCard
            label="Active Projects"
            value={activeProjectsCount}
            unit="projects"
            deltaText="+1"
            previousPeriodText="vs last quarter"
            trendDirection="up"
            trendIsGood={true}
            sparkline={[4, 4, 5, 5, 5, activeProjectsCount]}
            tooltip="Number of non-completed engineering projects in scope."
            icon={FolderKanban}
            onClick={() => navigate('/projects')}
          />
          <MetricCard
            label="Deployment Frequency"
            value={latestDelivery?.deployments ?? 34}
            unit="/ wk"
            deltaText="+9.7%"
            previousPeriodText="vs prior period"
            trendDirection="up"
            trendIsGood={true}
            sparkline={deliverySeries.map((d) => d.deployments)}
            tooltip="Weekly production deployments across monitored Jenkins pipelines."
            icon={Rocket}
            onClick={() => navigate('/delivery')}
          />
          <MetricCard
            label="Average Lead Time"
            value={latestDelivery?.leadTimeHours ?? 21.4}
            unit="hrs"
            deltaText="-15.7%"
            previousPeriodText="faster than prior"
            trendDirection="down"
            trendIsGood={true}
            sparkline={deliverySeries.map((d) => d.leadTimeHours)}
            tooltip="Median elapsed time from commit to production deployment."
            icon={Clock}
            onClick={() => navigate('/delivery')}
          />
          <MetricCard
            label="PR Cycle Time"
            value={latestDelivery?.cycleTimeHours ?? 16.8}
            unit="hrs"
            deltaText="+18.3%"
            previousPeriodText="slower review wait"
            trendDirection="up"
            trendIsGood={false}
            sparkline={deliverySeries.map((d) => d.cycleTimeHours)}
            tooltip="Average elapsed time from pull request creation to merge."
            icon={GitPullRequest}
            onClick={() => navigate('/pull-requests')}
          />
          <MetricCard
            label="Change Failure Rate"
            value={`${latestDelivery?.changeFailureRate ?? 4.2}%`}
            deltaText="-1.2 pts"
            previousPeriodText="vs prior period"
            trendDirection="down"
            trendIsGood={true}
            sparkline={deliverySeries.map((d) => d.changeFailureRate)}
            tooltip="Percentage of deployments requiring rollback or hotfix."
            icon={ShieldAlert}
            onClick={() => navigate('/delivery')}
          />
          <MetricCard
            label="Engineering Health"
            value={healthScore}
            unit="/ 100"
            deltaText="-2 pts"
            previousPeriodText="composite index"
            trendDirection="down"
            trendIsGood={false}
            sparkline={[86, 85, 84, 84, 83, healthScore]}
            tooltip="Composite index combining delivery flow, quality gates, CI stability, and open risks."
            icon={Activity}
            onClick={() => navigate('/risks')}
          />
        </section>
      )}

      {/* Jellyfish-Inspired Engineering Investment & SDLC Bottleneck Intelligence */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card spotlight className="xl:col-span-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10">
            <div className="space-y-0.5">
              <h2 className="text-[15px] font-semibold">Engineering Investment &amp; Allocation</h2>
              <p className="text-xs text-[#5E687B] dark:text-[#8B97AE]">
                Interactive FTE &amp; sprint allocation across strategic engineering categories
              </p>
            </div>
            <Link to="/delivery" className="text-xs font-medium text-[var(--accent-primary)] dark:text-[#E87524] hover:underline whitespace-nowrap shrink-0">
              Allocation Breakdown →
            </Link>
          </div>

          <EngineeringInvestmentBar
            categories={investmentCategories}
            selectedId={selectedInvestment}
            onSelect={setSelectedInvestment}
          />
        </Card>

        <Card spotlight className="xl:col-span-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10">
            <div className="space-y-0.5">
              <h2 className="text-[15px] font-semibold">SDLC Bottleneck &amp; PR Flow Bar</h2>
              <p className="text-xs text-[#5E687B] dark:text-[#8B97AE]">
                Select any phase to inspect SLA variance and filter active risks below
              </p>
            </div>
            <Link to="/pull-requests" className="text-xs font-medium text-[var(--accent-primary)] dark:text-[#E87524] hover:underline whitespace-nowrap shrink-0">
              PR Queue →
            </Link>
          </div>

          <SdlcBottleneckBar
            stages={sdlcStages}
            selectedStageId={selectedStage}
            onSelectStage={setSelectedStage}
          />
        </Card>
      </section>

      {/* Connected Engineering Stack */}
      <section className="space-y-3">
        <SectionHeader
          title="Connected Engineering Stack"
          description="Unified status across source control, sprint tracking, code quality, and CI/CD."
          action={
            <Link to="/integrations" className="text-xs font-medium text-[var(--accent-primary)] dark:text-[#E87524] hover:underline inline-flex items-center gap-1">
              <span>Manage integrations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {integrations.map((item) => {
            const summaryRows =
              item.provider === 'github'
                ? [
                    { k: 'Repositories', v: `${projects.length}` },
                    { k: 'Open PRs', v: `${openPrs.length}` },
                    { k: 'Weekly Commits', v: '96' },
                    { k: 'Avg Review', v: `${avgReviewHours}h` },
                  ]
                : item.provider === 'jira'
                ? [
                    { k: 'Active Sprint', v: 'Sprint 48' },
                    { k: 'Open Issues', v: `${sprintRemainingTasks}` },
                    { k: 'Blocked Issues', v: `${sprintBlockedTasks}` },
                    { k: 'Sprint Progress', v: `${sprintPct}%` },
                  ]
                : item.provider === 'sonarqube'
                ? [
                    { k: 'Quality Gates', v: `${qualityMetrics.filter((q) => q.qualityGate === 'Passed').length}/${qualityMetrics.length} Pass` },
                    { k: 'Avg Coverage', v: `${avgCoverage}%` },
                    { k: 'Tech Debt', v: `${totalDebt}h` },
                    { k: 'Bugs / Vulns', v: `${totalBugs} / ${totalVulns}` },
                  ]
                : [
                    { k: 'Pipelines', v: '5 active' },
                    { k: 'Pass Rate', v: `${buildPassRate}%` },
                    { k: 'Failed Builds', v: `${failedBuilds}` },
                    { k: 'Avg Duration', v: `${Math.floor(avgBuildSec / 60)}m ${avgBuildSec % 60}s` },
                  ];

            return (
              <Card
                key={item.id}
                interactive
                onClick={() => navigate(`/integrations?provider=${item.provider}`)}
                className="flex flex-col justify-between gap-4"
              >
                <div className="relative z-10 flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <ProviderIcon provider={item.provider} />
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[#1D222B] dark:text-[#F1F5F9] truncate">{item.name}</h3>
                      <p className="text-[13px] font-display font-medium text-[#64748B] dark:text-[#8B97AE] truncate tabular-nums">
                        Sync {item.lastSyncAt ? formatRelativeTime(item.lastSyncAt) : 'Not synced'}
                      </p>
                    </div>
                  </div>
                  <StatusBadge label={item.status} tone={getToneForValue(item.status)} />
                </div>

                <div className="relative z-10 grid grid-cols-2 gap-x-4 gap-y-2 pt-2.5 border-t border-[var(--border-subtle)] dark:border-white/10 text-xs">
                  {summaryRows.map((row) => (
                    <div key={row.k}>
                      <span className="block text-xs font-medium text-[#64748B] dark:text-[#8B97AE]">{row.k}</span>
                      <span className="font-display font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">{row.v}</span>
                    </div>
                  ))}
                </div>

                <div className="relative z-10 text-xs font-medium text-[var(--accent-primary)] dark:text-[#E87524] inline-flex items-center gap-1">
                  <span>View details</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Delivery Analytics + Sprint Health */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-7 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10">
            <div className="space-y-0.5">
              <h2 className="text-[15px] font-semibold">Delivery Trends &amp; Lead Time</h2>
              <p className="text-xs text-[#5E687B] dark:text-[#8B97AE]">
                Weekly deployment cadence vs average lead time (hours)
              </p>
            </div>
            <Link to="/delivery" className="text-xs font-medium text-[var(--accent-primary)] dark:text-[#E87524] hover:underline whitespace-nowrap shrink-0">
              Explore Delivery →
            </Link>
          </div>
          {switchingScope ? (
            <Skeleton className="h-[270px] w-full rounded-lg" />
          ) : (
            <NexusLineChart
              data={deliverySeries}
              xKey="week"
              height={270}
              series={[
                { dataKey: 'deployments', name: 'Deployments', color: CHART_COLORS.orange },
                { dataKey: 'leadTimeHours', name: 'Lead Time (hrs)', color: CHART_COLORS.info },
                { dataKey: 'cycleTimeHours', name: 'PR Cycle (hrs)', color: CHART_COLORS.slate, dashed: true },
              ]}
            />
          )}
        </Card>

        <Card className="xl:col-span-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10">
            <div className="space-y-0.5 min-w-0">
              <h2 className="text-[15px] font-semibold">Sprint Health · {activeSprint.name.split('—')[0].trim()}</h2>
              <p className="text-[13px] font-display font-medium text-[#475569] dark:text-[#94A3B8] tabular-nums">
                {activeSprint.completedPoints} of {activeSprint.plannedPoints} pts ({sprintPct}%)
              </p>
            </div>
            <Link to="/sprints" className="text-xs font-medium text-[var(--accent-primary)] dark:text-[#E87524] hover:underline shrink-0 whitespace-nowrap">
              Sprint Details →
            </Link>
          </div>

          <Progress value={sprintPct} tone={sprintBlockedTasks > 0 ? 'warning' : 'success'} />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 space-y-1">
              <span className="text-[#8A93A4] dark:text-[#707D94] block">Completed</span>
              <span className="font-mono text-sm font-bold tabular-nums">{sprintCompletedTasks} tasks</span>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 space-y-1">
              <span className="text-[#8A93A4] dark:text-[#707D94] block">Remaining</span>
              <span className="font-mono text-sm font-bold tabular-nums">{sprintRemainingTasks} tasks</span>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 space-y-1">
              <span className="text-[#8A93A4] dark:text-[#707D94] block">Blocked</span>
              <span className="font-mono text-sm font-bold text-[#D9534F] tabular-nums">{sprintBlockedTasks} tasks</span>
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)] dark:border-white/10">
            <NexusAreaChart
              data={activeSprint.burndown}
              xKey="day"
              height={180}
              unit=" pts"
              series={[
                { dataKey: 'ideal', name: 'Ideal Points', color: CHART_COLORS.muted, dashed: true },
                { dataKey: 'actual', name: 'Remaining Points', color: CHART_COLORS.orange },
              ]}
            />
          </div>
        </Card>
      </section>

      {/* Throughput + PR Intelligence */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-5 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10 space-y-0.5">
            <h2 className="text-[15px] font-semibold">Weekly Throughput</h2>
            <p className="text-xs text-[#5E687B] dark:text-[#8B97AE]">Completed engineering work items per week</p>
          </div>
          {switchingScope ? (
            <Skeleton className="h-[255px] w-full rounded-lg" />
          ) : (
            <NexusBarChart
              data={deliverySeries}
              xKey="week"
              height={255}
              series={[{ dataKey: 'throughput', name: 'Completed Items', color: CHART_COLORS.charcoal }]}
            />
          )}
        </Card>

        <Card className="xl:col-span-7 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10">
            <div className="space-y-0.5">
              <h2 className="text-[15px] font-semibold">Pull Request Intelligence</h2>
              <p className="text-[13px] font-display font-medium text-[#475569] dark:text-[#94A3B8] tabular-nums">
                {openPrs.length} open · {mergedPrs.length} merged · {pendingReviews.length} pending · {avgReviewHours}h avg review
              </p>
            </div>
            <Link to="/pull-requests" className="text-xs font-medium text-[var(--accent-primary)] dark:text-[#E87524] hover:underline whitespace-nowrap shrink-0">
              All Pull Requests →
            </Link>
          </div>

          <div className="overflow-x-auto border border-[#E3E7EF] dark:border-white/10 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border-b border-[#E3E7EF] dark:border-white/10 text-[#5E687B] dark:text-[#A1ADC2]">
                  <th className="px-3 py-2.5 font-semibold">PR</th>
                  <th className="px-3 py-2.5 font-semibold">Repository</th>
                  <th className="px-3 py-2.5 font-semibold">Reviewer</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Age</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E7EF] dark:divide-white/10">
                {pullRequests.slice(0, 5).map((pr) => (
                  <tr
                    key={pr.id}
                    onClick={() => navigate(`/pull-requests?pr=${pr.id}`)}
                    className="hover:bg-[#F9FAFC] dark:hover:bg-[#151C2F]/60 cursor-pointer transition-colors"
                  >
                    <td className="px-3 py-2.5 font-medium max-w-[230px] truncate">
                      <span className="font-display font-semibold text-[#64748B] mr-1.5">{pr.id}</span>
                      {pr.title}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-[#475569] dark:text-[#94A3B8]">{pr.repository.split('/')[1]}</td>
                    <td className="px-3 py-2.5">{pr.reviewer}</td>
                    <td className="px-3 py-2.5 text-right font-display font-semibold tabular-nums">{pr.ageHours}h</td>
                    <td className="px-3 py-2.5">
                      <StatusBadge label={pr.status} tone={getToneForValue(pr.status)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* Code Quality & CI/CD Health + Risk Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10">
            <h2 className="text-[15px] font-semibold flex items-center gap-2.5">
              <span className="w-9 h-8 rounded-lg bg-gradient-to-b from-[#E9FBF3] to-[#D9F5E9] dark:from-[#153C2E] dark:to-[#0E2B21] border border-[#9AE1C4] dark:border-[#266E54] text-[#098257] dark:text-[#34D399] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 stroke-[2.15]" />
              </span>
              <span>Code Quality Health</span>
            </h2>
            <Link to="/quality" className="text-xs font-medium text-[var(--accent-primary)] dark:text-[#E87524] hover:underline whitespace-nowrap shrink-0">
              Details →
            </Link>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#5E687B] dark:text-[#8B97AE]">
              <span>Coverage Index</span>
              <span className="font-mono font-semibold tabular-nums">{avgCoverage}%</span>
            </div>
            <Progress value={Number(avgCoverage)} tone={Number(avgCoverage) >= 80 ? 'success' : 'warning'} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 space-y-1 min-w-0">
              <span className="text-[#8A93A4] dark:text-[#707D94] block">Quality Gates</span>
              <span className="font-mono text-base font-bold tabular-nums">
                {qualityMetrics.filter((q) => q.qualityGate === 'Passed').length}/{qualityMetrics.length} Passed
              </span>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 space-y-1 min-w-0">
              <span className="text-[#8A93A4] dark:text-[#707D94] block">Avg Coverage</span>
              <span className="font-mono text-base font-bold tabular-nums">{avgCoverage}%</span>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 space-y-1 min-w-0">
              <span className="text-[#8A93A4] dark:text-[#707D94] block">Technical Debt</span>
              <span className="font-mono text-base font-bold tabular-nums">{totalDebt}h</span>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 space-y-1 min-w-0">
              <span className="text-[#8A93A4] dark:text-[#707D94] block">Bugs / Vulns</span>
              <span className="font-mono text-base font-bold tabular-nums">
                {totalBugs} / {totalVulns}
              </span>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10">
            <h2 className="text-[15px] font-semibold flex items-center gap-2.5">
              <span className="w-9 h-8 rounded-lg bg-gradient-to-b from-[#FFF4EB] to-[#FFE7D4] dark:from-[#402515] dark:to-[#2E1A0E] border border-[#F8C398] dark:border-[#7A4421] text-[#D4550C] dark:text-[#FB923C] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0">
                <Workflow className="w-4 h-4 stroke-[2.15]" />
              </span>
              <span>CI/CD Stability</span>
            </h2>
            <Link to="/cicd" className="text-xs font-medium text-[var(--accent-primary)] dark:text-[#E87524] hover:underline whitespace-nowrap shrink-0">
              Pipelines →
            </Link>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#5E687B] dark:text-[#8B97AE]">
              <span>Pipeline Pass Rate</span>
              <span className="font-mono font-semibold tabular-nums">{buildPassRate}%</span>
            </div>
            <Progress value={Number(buildPassRate)} tone={Number(buildPassRate) >= 85 ? 'success' : 'warning'} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 space-y-1 min-w-0">
              <span className="text-[#8A93A4] dark:text-[#707D94] block">Build Success Rate</span>
              <span className="font-mono text-base font-bold tabular-nums">{buildPassRate}%</span>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 space-y-1 min-w-0">
              <span className="text-[#8A93A4] dark:text-[#707D94] block">Failed Builds</span>
              <span className="font-mono text-base font-bold text-[#D9534F] tabular-nums">{failedBuilds}</span>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 space-y-1 min-w-0">
              <span className="text-[#8A93A4] dark:text-[#707D94] block">Avg Duration</span>
              <span className="font-mono text-base font-bold tabular-nums">
                {Math.floor(avgBuildSec / 60)}m {avgBuildSec % 60}s
              </span>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 space-y-1 min-w-0">
              <span className="text-[#8A93A4] dark:text-[#707D94] block">Total Runs</span>
              <span className="font-mono text-base font-bold tabular-nums">{builds.length}</span>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10">
            <h2 className="text-[15px] font-semibold flex items-center gap-2.5">
              <span className="w-9 h-8 rounded-lg bg-gradient-to-b from-[#FFF0F0] to-[#FDE2E2] dark:from-[#3D1A1C] dark:to-[#2B1214] border border-[#F6B4B4] dark:border-[#752D30] text-[#C83733] dark:text-[#F87171] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4 stroke-[2.15]" />
              </span>
              <span>
                Risk Overview {selectedStage ? `· ${selectedStage}` : ''}
              </span>
            </h2>
            <Link to="/risks" className="text-xs font-medium text-[var(--accent-primary)] dark:text-[#E87524] hover:underline whitespace-nowrap shrink-0">
              View all risks →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#311A1B] border border-[#F8CCCC] dark:border-[#4E2627] space-y-1">
              <span className="text-[#B93A37] dark:text-[#F87171] block">Critical</span>
              <span className="font-mono text-lg font-bold text-[#B93A37] dark:text-[#F87171] tabular-nums">
                {criticalRiskCount}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-[#FEF8EC] dark:bg-[#2F2514] border border-[#F6DFB0] dark:border-[#4D3B1A] space-y-1">
              <span className="text-[#A16D0F] dark:text-[#FBBF24] block">High</span>
              <span className="font-mono text-lg font-bold text-[#A16D0F] dark:text-[#FBBF24] tabular-nums">
                {highRiskCount}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[#E3E7EF] dark:border-white/10 space-y-1">
              <span className="text-[#5E687B] dark:text-[#8B97AE] block">Medium</span>
              <span className="font-mono text-lg font-bold tabular-nums">{mediumRiskCount}</span>
            </div>
          </div>
          <div className="pt-2 border-t border-[var(--border-subtle)] dark:border-white/10 text-xs text-[#5E687B] dark:text-[#8B97AE] leading-relaxed">
            {stageFilteredRisks[0] ? (
              <>
                Top priority: <span className="font-medium text-[#1D222B] dark:text-[#F1F5F9]">{stageFilteredRisks[0].title}</span>
              </>
            ) : (
              'No open risks matching selected SDLC phase.'
            )}
          </div>
        </Card>
      </section>

      {/* Nexus Insights */}
      <section className="space-y-3">
        <SectionHeader
          title={selectedStage ? `Nexus Insights · Filtered by ${selectedStage}` : 'Nexus Insights'}
          description="Correlated engineering signals and recommended operational actions."
          action={
            <Link to="/copilot" className="text-xs font-medium text-[var(--accent-primary)] dark:text-[#E87524] hover:underline">
              Ask Engineering Copilot →
            </Link>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stageFilteredInsights.map((insight) => (
            <Card key={insight.id} spotlight className="flex flex-col justify-between gap-3">
              <div className="relative z-10 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge label={insight.severity} tone={getToneForValue(insight.severity)} />
                  <span className="text-[13px] font-display font-semibold text-[#64748B]">{insight.affectedProjectName}</span>
                </div>
                <h3 className="text-[15px] font-semibold text-[#1D222B] dark:text-[#F1F5F9]">
                  {insight.title}
                </h3>
                <p className="text-[13px] text-[#475569] dark:text-[#A1ADC2] leading-relaxed">
                  {insight.explanation}
                </p>
              </div>

              <div className="relative z-10 pt-3 border-t border-[var(--border-subtle)] dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-display text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8] tabular-nums">
                  {insight.supportingMetric}
                </span>
                <button
                  type="button"
                  onClick={() => navigate(insight.targetRoute)}
                  className="font-medium text-[var(--accent-primary)] dark:text-[#E87524] hover:underline inline-flex items-center gap-1 active:scale-[0.98] cursor-pointer"
                >
                  <span>Investigate</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
