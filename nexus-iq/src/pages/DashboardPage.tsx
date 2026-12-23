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
  Settings2,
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
import { cn, formatDateTime, formatRelativeTime } from '@/src/lib/utils';
import { exportDashboardPdf } from '@/src/lib/pdfExport';
import { ConfigureIntegrationModal } from '@/src/components/integrations/ConfigureIntegrationModal';
import { Integration } from '@/src/types/integration';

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
  const [configTarget, setConfigTarget] = useState<Integration | null>(null);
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
        summary: 'Main product features like Checkout v3, SSO Federation, and Payments API.',
      },
      {
        id: 'debt',
        label: 'Tech Debt',
        percentage: debt,
        targetPercentage: 18,
        fte: (debt / 100) * 40,
        storyPoints: Math.round(activeSprint.plannedPoints * (debt / 100)),
        color: CHART_COLORS.orange,
        summary: 'Cleaning up old code, speeding up database links, and fixing shaky CI setups.',
      },
      {
        id: 'ai',
        label: 'AI Tooling',
        percentage: ai,
        targetPercentage: 15,
        fte: (ai / 100) * 40,
        storyPoints: Math.round(activeSprint.plannedPoints * (ai / 100)),
        color: '#8B5CF6',
        summary: 'AI helpers for PR reviews, writing tests, and spotting risks early.',
      },
      {
        id: 'bugs',
        label: 'Bugs',
        percentage: bugs,
        targetPercentage: 12,
        fte: (bugs / 100) * 40,
        storyPoints: Math.round(activeSprint.plannedPoints * (bugs / 100)),
        color: CHART_COLORS.success,
        summary: 'Fixing errors in webhooks and currency display.',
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
        detail: `Average time from first commit until a PR is ready for review (${openPrs.length + mergedPrs.length} PRs tracked).`,
        ownerHint: 'Commerce & Core Platform',
      },
      {
        id: 'pickup',
        label: 'Review Pickup',
        hours: pickupHrs,
        slaHours: 4,
        status: pickupHrs > 4 ? 'Elevated' : 'Healthy',
        color: '#8B5CF6',
        detail: `${pendingReviews.length} PRs are still waiting for someone to start reviewing them.`,
        ownerHint: 'Backup reviewers on rotation',
      },
      {
        id: 'review',
        label: 'Review',
        hours: reviewHrs,
        slaHours: 8,
        status: reviewHrs > 8 ? 'Bottleneck' : 'Healthy',
        color: CHART_COLORS.orange,
        detail: `Code reviews are the biggest slowdown right now (+18.3% slower than before) in Core Payments API.`,
        ownerHint: `${pendingReviews.length} waiting for review`,
      },
      {
        id: 'deploy',
        label: 'Deploy',
        hours: deployHrs,
        slaHours: 3,
        status: failedBuilds >= 2 ? 'Bottleneck' : 'Healthy',
        color: failedBuilds >= 2 ? CHART_COLORS.danger : CHART_COLORS.success,
        detail: `${failedBuilds} failed Jenkins runs slowed down releases out of ${builds.length} builds.`,
        ownerHint: `${buildPassRate}% builds passed`,
      },
    ];
  }, [latestDelivery, avgReviewHours, avgBuildSec, failedBuilds, openPrs.length, mergedPrs.length, pendingReviews.length, builds.length, buildPassRate]);

  const handleRefresh = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setLastRefreshed(new Date().toISOString());
      setRefreshing(false);
      pushToast({
        title: 'Dashboard numbers refreshed',
        description: 'Latest sample data loaded across all connected tools.',
        variant: 'success',
      });
    }, 320);
  };

  const handleExport = () => {
    const scopeLabel =
      projectId === 'all'
        ? `All Projects (${projects.length})`
        : projects.find((p) => p.id === projectId)?.name || 'Selected Project';
    const dateRangeLabel = DATE_RANGE_OPTIONS.find((d) => d.value === dateRange)?.label || dateRange;
    const approvedPrs = pullRequests.filter((p) => p.status === 'Approved').length;
    const openOnlyPrs = pullRequests.filter((p) => p.status === 'Open').length;

    exportDashboardPdf({
      scopeLabel,
      dateRangeLabel,
      kpis: [
        { label: 'Active Projects', value: `${activeProjectsCount}`, delta: '+1 vs last quarter', accent: 'primary' },
        { label: 'Deployment Frequency', value: `${latestDelivery?.deployments ?? 34}/wk`, delta: '+9.7% vs previous', accent: 'coral' },
        { label: 'Average Lead Time', value: `${latestDelivery?.leadTimeHours ?? 21.4} hrs`, delta: '-15.7% faster', accent: 'emerald' },
        { label: 'PR Cycle Time', value: `${latestDelivery?.cycleTimeHours ?? 16.8} hrs`, delta: '+18.3% review wait', accent: 'amber' },
        { label: 'Change Failure Rate', value: `${latestDelivery?.changeFailureRate ?? 4.2}%`, delta: '-1.2 pts vs previous', accent: 'emerald' },
        { label: 'Engineering Health', value: `${healthScore}/100`, delta: '-2 pts overall score', accent: healthScore >= 80 ? 'emerald' : 'amber' },
      ],
      investmentCategories: investmentCategories.map((c) => ({
        label: c.label,
        percentage: c.percentage,
        fte: c.fte,
        color: c.color,
      })),
      sdlcStages: sdlcStages.map((s) => ({
        label: s.label,
        hours: s.hours,
        slaHours: s.slaHours,
        status: s.status,
        color: s.color,
      })),
      deliverySeries,
      prBreakdown: [
        { label: 'Open', value: openOnlyPrs, color: CHART_COLORS.info },
        { label: 'Review Pending', value: pendingReviews.length, color: CHART_COLORS.warning },
        { label: 'Approved', value: approvedPrs, color: CHART_COLORS.orange },
        { label: 'Merged', value: mergedPrs.length, color: CHART_COLORS.success },
      ],
      risks: stageFilteredRisks,
      integrations,
      qualityMetrics,
      builds,
      insights: stageFilteredInsights,
      healthScore,
      buildPassRate,
      avgCoverage,
      avgReviewHours,
    });

    pushToast({
      title: 'PDF report downloaded',
      description: 'Saved your visual overview report with diagrams and analysis.',
      variant: 'success',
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
        description="See how fast your team ships, where time is spent, where work gets stuck, and what needs attention."
        actions={
          <>
            {/* Quick-Filter Date Range Pills */}
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] overflow-x-auto max-w-full">
              {DATE_RANGE_OPTIONS.map((opt) => {
                const active = dateRange === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDateRange(opt.value)}
                    className={cn(
                      'px-2.5 py-1 text-xs font-mono font-medium rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer',
                      active
                        ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)] font-semibold border border-[var(--border-subtle)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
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
              className="w-full sm:w-auto"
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

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text-secondary)] -mt-4">
        <span className="font-display font-semibold tracking-[-0.01em] tabular-nums">
          Latest data snapshot · Updated {formatDateTime(lastRefreshed)}
        </span>
        <span className="font-display font-medium tracking-[-0.01em] tabular-nums">
          Showing: {projectId === 'all' ? `${projects.length} projects` : projects.find((p) => p.id === projectId)?.name} · {DATE_RANGE_OPTIONS.find((d) => d.value === dateRange)?.label}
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
            tooltip="How many unfinished projects are currently included."
            icon={FolderKanban}
            onClick={() => navigate('/projects')}
          />
          <MetricCard
            label="Deployment Frequency"
            value={latestDelivery?.deployments ?? 34}
            unit="/ wk"
            deltaText="+9.7%"
            previousPeriodText="vs previous period"
            trendDirection="up"
            trendIsGood={true}
            sparkline={deliverySeries.map((d) => d.deployments)}
            tooltip="How many times per week new code goes live through Jenkins pipelines."
            icon={Rocket}
            onClick={() => navigate('/delivery')}
          />
          <MetricCard
            label="Average Lead Time"
            value={latestDelivery?.leadTimeHours ?? 21.4}
            unit="hrs"
            deltaText="-15.7%"
            previousPeriodText="faster than before"
            trendDirection="down"
            trendIsGood={true}
            sparkline={deliverySeries.map((d) => d.leadTimeHours)}
            tooltip="Typical time from writing code (commit) to going live in production."
            icon={Clock}
            onClick={() => navigate('/delivery')}
          />
          <MetricCard
            label="PR Cycle Time"
            value={latestDelivery?.cycleTimeHours ?? 16.8}
            unit="hrs"
            deltaText="+18.3%"
            previousPeriodText="longer review wait"
            trendDirection="up"
            trendIsGood={false}
            sparkline={deliverySeries.map((d) => d.cycleTimeHours)}
            tooltip="Average time from opening a Pull Request until it gets merged."
            icon={GitPullRequest}
            onClick={() => navigate('/pull-requests')}
          />
          <MetricCard
            label="Change Failure Rate"
            value={`${latestDelivery?.changeFailureRate ?? 4.2}%`}
            deltaText="-1.2 pts"
            previousPeriodText="vs previous period"
            trendDirection="down"
            trendIsGood={true}
            sparkline={deliverySeries.map((d) => d.changeFailureRate)}
            tooltip="Percent of releases that broke and needed a quick fix or rollback."
            icon={ShieldAlert}
            onClick={() => navigate('/delivery')}
          />
          <MetricCard
            label="Engineering Health"
            value={healthScore}
            unit="/ 100"
            deltaText="-2 pts"
            previousPeriodText="overall score"
            trendDirection="down"
            trendIsGood={false}
            sparkline={[86, 85, 84, 84, 83, healthScore]}
            tooltip="An overall score built from delivery speed, code quality gates, CI stability, and open risks."
            icon={Activity}
            onClick={() => navigate('/risks')}
          />
        </section>
      )}

      {/* Jellyfish-Inspired Engineering Investment & SDLC Bottleneck Intelligence */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card spotlight className="xl:col-span-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)]">
            <div className="space-y-0.5">
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Where Team Effort Goes</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Click a section to see how team time (FTE) is split across work types
              </p>
            </div>
            <Link to="/delivery" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0">
              See Full Split →
            </Link>
          </div>

          <EngineeringInvestmentBar
            categories={investmentCategories}
            selectedId={selectedInvestment}
            onSelect={setSelectedInvestment}
          />
        </Card>

        <Card spotlight className="xl:col-span-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)]">
            <div className="space-y-0.5">
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Where Code Gets Stuck (SDLC Flow)</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Click any step to check target wait times (SLA) and filter the risks below
              </p>
            </div>
            <Link to="/pull-requests" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0">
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
          title="Connected Engineering Tools"
          description="Live status from your code, sprint, code quality, and CI/CD tools in one place."
          action={
            <Link to="/integrations" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1">
              <span>Manage tools</span>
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
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">{item.name}</h3>
                    <p className="text-[13px] font-display font-medium text-[var(--text-muted)] truncate tabular-nums">
                      Sync {item.lastSyncAt ? formatRelativeTime(item.lastSyncAt) : 'Not synced'}
                    </p>
                  </div>
                </div>
                <StatusBadge label={item.status} tone={getToneForValue(item.status)} />
              </div>

              <div className="relative z-10 grid grid-cols-2 gap-x-4 gap-y-2 pt-2.5 border-t border-[var(--border-subtle)] text-xs">
                {summaryRows.map((row) => (
                  <div key={row.k}>
                    <span className="block text-xs font-medium text-[var(--text-muted)]">{row.k}</span>
                    <span className="font-display font-semibold text-[var(--text-primary)] tabular-nums">{row.v}</span>
                  </div>
                ))}
              </div>

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfigTarget(item);
                  }}
                  className="text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:border-[var(--accent-primary)]/50 transition-colors cursor-pointer"
                >
                  <Settings2 className="w-3 h-3" />
                  <span>Configure</span>
                </button>
                <div className="text-xs font-semibold text-[var(--accent-primary)] inline-flex items-center gap-1">
                  <span>View details</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </Card>
            );
          })}
        </div>
      </section>

      {/* Delivery Analytics + Sprint Health */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-7 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)]">
            <div className="space-y-0.5">
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Delivery Trends &amp; Lead Time</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                How often code ships each week compared to average lead time (in hours)
              </p>
            </div>
            <Link to="/delivery" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0">
              Explore Delivery →
            </Link>
          </div>
          {switchingScope ? (
            <Skeleton className="h-[270px] w-full rounded-2xl" />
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
          <div className="flex flex-wrap items-start justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)]">
            <div className="space-y-0.5 min-w-0">
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Sprint Health · {activeSprint.name.split('—')[0].trim()}</h2>
              <p className="text-[13px] font-display font-medium text-[var(--text-secondary)] tabular-nums">
                {activeSprint.completedPoints} of {activeSprint.plannedPoints} pts ({sprintPct}%)
              </p>
            </div>
            <Link to="/sprints" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline shrink-0 whitespace-nowrap">
              Sprint Details →
            </Link>
          </div>

          <Progress value={sprintPct} tone={sprintBlockedTasks > 0 ? 'warning' : 'success'} />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[var(--text-muted)] block">Completed</span>
              <span className="font-mono text-sm font-bold text-[var(--text-primary)] tabular-nums">{sprintCompletedTasks} tasks</span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[var(--text-muted)] block">Remaining</span>
              <span className="font-mono text-sm font-bold text-[var(--text-primary)] tabular-nums">{sprintRemainingTasks} tasks</span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[var(--text-muted)] block">Blocked</span>
              <span className="font-mono text-sm font-bold text-[#E11D48] dark:text-[#FB7185] tabular-nums">{sprintBlockedTasks} tasks</span>
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)]">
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
          <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-0.5">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Weekly Completed Work</h2>
            <p className="text-xs text-[var(--text-secondary)]">Tasks finished by the team each week (Throughput)</p>
          </div>
          {switchingScope ? (
            <Skeleton className="h-[255px] w-full rounded-2xl" />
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
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)]">
            <div className="space-y-0.5">
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Pull Request Intelligence</h2>
              <p className="text-[13px] font-display font-medium text-[var(--text-secondary)] tabular-nums">
                {openPrs.length} open · {mergedPrs.length} merged · {pendingReviews.length} pending · {avgReviewHours}h avg review
              </p>
            </div>
            <Link to="/pull-requests" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0">
              All Pull Requests →
            </Link>
          </div>

          <div className="overflow-x-auto border border-[var(--border-subtle)] rounded-2xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[var(--bg-surface-subtle)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  <th className="px-3 py-2.5 font-semibold">PR</th>
                  <th className="px-3 py-2.5 font-semibold">Repository</th>
                  <th className="px-3 py-2.5 font-semibold">Reviewer</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Age</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {pullRequests.slice(0, 5).map((pr) => (
                  <tr
                    key={pr.id}
                    onClick={() => navigate(`/pull-requests?pr=${pr.id}`)}
                    className="hover:bg-[var(--bg-surface-subtle)] cursor-pointer transition-colors"
                  >
                    <td className="px-3 py-2.5 font-medium max-w-[230px] truncate text-[var(--text-primary)]">
                      <span className="font-display font-semibold text-[var(--text-muted)] mr-1.5">{pr.id}</span>
                      {pr.title}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-[var(--text-secondary)]">{pr.repository.split('/')[1]}</td>
                    <td className="px-3 py-2.5 text-[var(--text-primary)]">{pr.reviewer}</td>
                    <td className="px-3 py-2.5 text-right font-display font-semibold text-[var(--text-primary)] tabular-nums">{pr.ageHours}h</td>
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
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)]">
            <h2 className="text-[15px] font-semibold flex items-center gap-2.5 text-[var(--text-primary)]">
              <span className="w-9 h-8 rounded-lg bg-gradient-to-b from-[#E9FBF3] to-[#D9F5E9] dark:from-[#153C2E] dark:to-[#0E2B21] border border-[#9AE1C4] dark:border-[#266E54] text-[#098257] dark:text-[#34D399] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 stroke-[2.15]" />
              </span>
              <span>Code Quality Health</span>
            </h2>
            <Link to="/quality" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0">
              Details →
            </Link>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Coverage Index</span>
              <span className="font-mono font-semibold tabular-nums">{avgCoverage}%</span>
            </div>
            <Progress value={Number(avgCoverage)} tone={Number(avgCoverage) >= 80 ? 'success' : 'warning'} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1 min-w-0">
              <span className="text-[var(--text-muted)] block">Quality Gates</span>
              <span className="font-mono text-base font-bold text-[var(--text-primary)] tabular-nums">
                {qualityMetrics.filter((q) => q.qualityGate === 'Passed').length}/{qualityMetrics.length} Passed
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1 min-w-0">
              <span className="text-[var(--text-muted)] block">Avg Coverage</span>
              <span className="font-mono text-base font-bold text-[var(--text-primary)] tabular-nums">{avgCoverage}%</span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1 min-w-0">
              <span className="text-[var(--text-muted)] block">Technical Debt</span>
              <span className="font-mono text-base font-bold text-[var(--text-primary)] tabular-nums">{totalDebt}h</span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1 min-w-0">
              <span className="text-[var(--text-muted)] block">Bugs / Vulns</span>
              <span className="font-mono text-base font-bold text-[var(--text-primary)] tabular-nums">
                {totalBugs} / {totalVulns}
              </span>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)]">
            <h2 className="text-[15px] font-semibold flex items-center gap-2.5 text-[var(--text-primary)]">
              <span className="w-9 h-8 rounded-lg bg-gradient-to-b from-[#FFF1EB] to-[#FFE1D4] dark:from-[#3B2118] dark:to-[#291710] border border-[#F7C2AC] dark:border-[#6B3B2B] text-[#EA6A3B] dark:text-[#FB923C] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0">
                <Workflow className="w-4 h-4 stroke-[2.15]" />
              </span>
              <span>CI/CD Stability</span>
            </h2>
            <Link to="/cicd" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0">
              Pipelines →
            </Link>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Pipeline Pass Rate</span>
              <span className="font-mono font-semibold tabular-nums">{buildPassRate}%</span>
            </div>
            <Progress value={Number(buildPassRate)} tone={Number(buildPassRate) >= 85 ? 'success' : 'warning'} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1 min-w-0">
              <span className="text-[var(--text-muted)] block">Build Success Rate</span>
              <span className="font-mono text-base font-bold text-[var(--text-primary)] tabular-nums">{buildPassRate}%</span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1 min-w-0">
              <span className="text-[var(--text-muted)] block">Failed Builds</span>
              <span className="font-mono text-base font-bold text-[#E11D48] dark:text-[#FB7185] tabular-nums">{failedBuilds}</span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1 min-w-0">
              <span className="text-[var(--text-muted)] block">Avg Duration</span>
              <span className="font-mono text-base font-bold text-[var(--text-primary)] tabular-nums">
                {Math.floor(avgBuildSec / 60)}m {avgBuildSec % 60}s
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1 min-w-0">
              <span className="text-[var(--text-muted)] block">Total Runs</span>
              <span className="font-mono text-base font-bold text-[var(--text-primary)] tabular-nums">{builds.length}</span>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-subtle)]">
            <h2 className="text-[15px] font-semibold flex items-center gap-2.5 text-[var(--text-primary)]">
              <span className="w-9 h-8 rounded-lg bg-gradient-to-b from-[#FFF0F0] to-[#FDE2E2] dark:from-[#3D1A1C] dark:to-[#2B1214] border border-[#F6B4B4] dark:border-[#752D30] text-[#E11D48] dark:text-[#FB7185] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4 stroke-[2.15]" />
              </span>
              <span>
                Risk Overview {selectedStage ? `· ${selectedStage}` : ''}
              </span>
            </h2>
            <Link to="/risks" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0">
              View all risks →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-[#FEF2F2] dark:bg-[#311A1B] border border-[#F8CCCC] dark:border-[#4E2627] space-y-1">
              <span className="text-[#BE123C] dark:text-[#FB7185] block">Critical</span>
              <span className="font-mono text-lg font-bold text-[#BE123C] dark:text-[#FB7185] tabular-nums">
                {criticalRiskCount}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#FEF8EC] dark:bg-[#2F2514] border border-[#F6DFB0] dark:border-[#4D3B1A] space-y-1">
              <span className="text-[#B45309] dark:text-[#FBBF24] block">High</span>
              <span className="font-mono text-lg font-bold text-[#B45309] dark:text-[#FBBF24] tabular-nums">
                {highRiskCount}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[var(--text-secondary)] block">Medium</span>
              <span className="font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums">{mediumRiskCount}</span>
            </div>
          </div>
          <div className="pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] leading-relaxed">
            {stageFilteredRisks[0] ? (
              <>
                Top priority: <span className="font-medium text-[var(--text-primary)]">{stageFilteredRisks[0].title}</span>
              </>
            ) : (
              'No open risks for the step you picked.'
            )}
          </div>
        </Card>
      </section>

      {/* Nexus Insights */}
      <section className="space-y-3">
        <SectionHeader
          title={selectedStage ? `Nexus Insights · Filtered by ${selectedStage}` : 'Nexus Insights'}
          description="Key findings from your team data and simple next steps to try."
          action={
            <Link to="/copilot" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline">
              Ask Copilot →
            </Link>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stageFilteredInsights.map((insight) => (
            <Card key={insight.id} spotlight className="flex flex-col justify-between gap-3">
              <div className="relative z-10 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge label={insight.severity} tone={getToneForValue(insight.severity)} />
                  <span className="text-[13px] font-display font-semibold text-[var(--text-muted)]">{insight.affectedProjectName}</span>
                </div>
                <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
                  {insight.title}
                </h3>
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                  {insight.explanation}
                </p>
              </div>

              <div className="relative z-10 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-display text-[13px] font-semibold text-[var(--text-secondary)] tabular-nums">
                  {insight.supportingMetric}
                </span>
                <button
                  type="button"
                  onClick={() => navigate(insight.targetRoute)}
                  className="font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1 active:scale-[0.98] cursor-pointer"
                >
                  <span>Investigate</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <ConfigureIntegrationModal
        integration={configTarget}
        open={Boolean(configTarget)}
        onClose={() => setConfigTarget(null)}
      />
    </div>
  );
}
