import { useMemo, useState } from 'react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { Card } from '@/src/components/ui/Card';
import { SearchInput, Select } from '@/src/components/ui/Input';
import { DataTable, ColumnDef } from '@/src/components/ui/DataTable';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { Dialog } from '@/src/components/ui/Dialog';
import { NexusBarChart, NexusDonutChart, NexusLineChart } from '@/src/components/charts/Charts';
import { engineeringService } from '@/src/services/engineeringService';
import { CHART_COLORS } from '@/src/lib/constants';
import { Build } from '@/src/types/engineering';
import { formatDateTime, formatRelativeTime } from '@/src/lib/utils';

export function CICDPage() {
  const builds = engineeringService.getBuilds();
  const [search, setSearch] = useState('');
  const [pipelineFilter, setPipelineFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedBuild, setSelectedBuild] = useState<Build | null>(null);

  const pipelines = useMemo(() => {
    const map = new Map<string, Build>();
    builds.forEach((b) => {
      if (!map.has(b.pipeline)) map.set(b.pipeline, b);
    });
    return Array.from(map.values());
  }, [builds]);

  const successCount = builds.filter((b) => b.status === 'Success').length;
  const failedCount = builds.filter((b) => b.status === 'Failed').length;
  const passRate = ((successCount / builds.length) * 100).toFixed(1);
  const avgDuration = Math.round(builds.reduce((acc, b) => acc + b.durationSec, 0) / builds.length);
  const deploymentCount = builds.filter((b) => b.pipeline.endsWith('-prod') && b.status === 'Success').length;

  const buildTrend = [
    { day: 'Dec 03', success: 7, failed: 0, avgSec: 218 },
    { day: 'Dec 04', success: 9, failed: 1, avgSec: 204 },
    { day: 'Dec 05', success: 8, failed: 0, avgSec: 198 },
    { day: 'Dec 06', success: 6, failed: 1, avgSec: 192 },
    { day: 'Dec 07', success: 8, failed: 0, avgSec: 195 },
    { day: 'Dec 08', success: 7, failed: 1, avgSec: 189 },
    { day: 'Dec 09', success: 10, failed: 1, avgSec: avgDuration },
  ];

  const statusMix = [
    { name: 'Success', value: successCount, color: CHART_COLORS.success },
    { name: 'Failed', value: failedCount, color: CHART_COLORS.danger },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return builds.filter((b) => {
      if (pipelineFilter !== 'all' && b.pipeline !== pipelineFilter) return false;
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.pipeline.toLowerCase().includes(q) ||
        b.branch.toLowerCase().includes(q) ||
        b.triggeredBy.toLowerCase().includes(q) ||
        b.commitHash.toLowerCase().includes(q)
      );
    });
  }, [builds, search, pipelineFilter, statusFilter]);

  const columns: ColumnDef<Build>[] = [
    { key: 'id', header: 'Build ID', sortValue: (r) => r.buildNumber, render: (r) => <span className="font-mono text-xs font-semibold">#{r.buildNumber}</span> },
    { key: 'pipeline', header: 'Pipeline', sortValue: (r) => r.pipeline, render: (r) => <span className="font-medium">{r.pipeline}</span> },
    { key: 'branch', header: 'Branch', sortValue: (r) => r.branch, render: (r) => <span className="font-display font-medium text-xs text-[var(--text-muted)]">{r.branch}</span> },
    { key: 'commit', header: 'Commit', render: (r) => <span className="font-display font-semibold text-xs">{r.commitHash}</span> },
    { key: 'actor', header: 'Triggered By', sortValue: (r) => r.triggeredBy, render: (r) => r.triggeredBy },
    { key: 'started', header: 'Started', sortValue: (r) => r.startedAt, render: (r) => <span className="text-xs whitespace-nowrap">{formatRelativeTime(r.startedAt)}</span> },
    { key: 'duration', header: 'Duration', align: 'right', sortValue: (r) => r.durationSec, render: (r) => `${Math.floor(r.durationSec / 60)}m ${r.durationSec % 60}s` },
    { key: 'status', header: 'Status', sortValue: (r) => r.status, render: (r) => <StatusBadge label={r.status} tone={getToneForValue(r.status)} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="CI/CD Intelligence"
        description="Monitor Jenkins pipeline stability, execution durations, failure patterns, and deployment activity."
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Total Pipelines</span>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">{pipelines.length}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Successful Builds</span>
          <div className="font-display text-2xl font-bold text-[#0D9488] dark:text-[#34D399] tabular-nums">{successCount}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Failed Builds</span>
          <div className="font-display text-2xl font-bold text-[#E11D48] dark:text-[#FB7185] tabular-nums">{failedCount}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Build Success Rate</span>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">{passRate}%</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Avg Build Duration</span>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {Math.floor(avgDuration / 60)}m {avgDuration % 60}s
          </div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Deployments</span>
          <div className="font-display text-2xl font-bold text-[var(--accent-primary)] tabular-nums">{deploymentCount}</div>
        </Card>
      </div>

      {/* Pipeline Health Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
        {pipelines.map((p) => (
          <Card
            key={p.pipeline}
            interactive
            padding="sm"
            onClick={() => setPipelineFilter(pipelineFilter === p.pipeline ? 'all' : p.pipeline)}
            className={pipelineFilter === p.pipeline ? 'border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]/30 bg-gradient-to-br from-[#F5EFFE]/70 to-[#FFF1EB]/70 dark:from-[#261B3D]/60 dark:to-[#2D1A18]/60' : ''}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[var(--border-subtle)] min-w-0">
              <span className="text-xs font-semibold text-[var(--text-primary)] truncate min-w-0 flex-1">{p.pipeline}</span>
              <StatusBadge label={p.status} tone={getToneForValue(p.status)} />
            </div>
            <div className="text-xs text-[var(--text-muted)] font-display font-medium truncate">{p.repository.split('/')[1]}</div>
            <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)] tabular-nums">
              <span className="truncate">{formatRelativeTime(p.startedAt)}</span>
              <span className="whitespace-nowrap shrink-0">{Math.floor(p.durationSec / 60)}m {p.durationSec % 60}s</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-0.5">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Build Activity Trend</h2>
            <p className="text-xs text-[var(--text-secondary)]">Daily passing vs failed pipeline executions</p>
          </div>
          <NexusBarChart
            data={buildTrend}
            xKey="day"
            height={255}
            stacked
            series={[
              { dataKey: 'success', name: 'Success', color: CHART_COLORS.success },
              { dataKey: 'failed', name: 'Failed', color: CHART_COLORS.danger },
            ]}
          />
        </Card>

        <Card className="lg:col-span-4 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-0.5">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Build Duration Trend (sec)</h2>
            <p className="text-xs text-[var(--text-secondary)]">Mean pipeline execution time in seconds</p>
          </div>
          <NexusLineChart
            data={buildTrend}
            xKey="day"
            height={255}
            unit="s"
            series={[{ dataKey: 'avgSec', name: 'Avg Duration', color: CHART_COLORS.orange }]}
          />
        </Card>

        <Card className="lg:col-span-3 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-0.5">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Pass / Fail Ratio</h2>
            <p className="text-xs text-[var(--text-secondary)]">Overall CI pipeline reliability</p>
          </div>
          <NexusDonutChart data={statusMix} height={255} centerLabel="Builds" />
        </Card>
      </div>

      {/* Filters & History Table */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search pipeline, branch, commit, or author..."
            className="flex-1"
          />
          <Select
            aria-label="Filter pipeline"
            value={pipelineFilter}
            onChange={(e) => setPipelineFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Pipelines' },
              ...pipelines.map((p) => ({ value: p.pipeline, label: p.pipeline })),
            ]}
          />
          <Select
            aria-label="Filter build status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'Success', label: 'Success' },
              { value: 'Failed', label: 'Failed' },
            ]}
          />
        </div>

        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(r) => r.id}
          onRowClick={(r) => setSelectedBuild(r)}
        />
      </div>

      {/* Build Detail Dialog */}
      <Dialog
        open={Boolean(selectedBuild)}
        onClose={() => setSelectedBuild(null)}
        title={selectedBuild ? `${selectedBuild.pipeline} #${selectedBuild.buildNumber}` : ''}
        description={selectedBuild ? `${selectedBuild.repository} · branch ${selectedBuild.branch}` : ''}
        size="lg"
      >
        {selectedBuild && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
              <div>
                <span className="text-[var(--text-muted)] block">Status</span>
                <div className="mt-1"><StatusBadge label={selectedBuild.status} tone={getToneForValue(selectedBuild.status)} /></div>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block">Commit</span>
                <span className="font-mono font-semibold text-[var(--text-primary)]">{selectedBuild.commitHash}</span>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block">Triggered By</span>
                <span className="font-semibold text-[var(--text-primary)]">{selectedBuild.triggeredBy}</span>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block">Started</span>
                <span className="font-semibold text-[var(--text-primary)]">{formatDateTime(selectedBuild.startedAt)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-[var(--text-primary)]">Execution Stages</h3>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {selectedBuild.stages.map((st) => (
                  <div key={st.name} className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-2">
                    <div>
                      <div className="font-medium text-[var(--text-primary)]">{st.name}</div>
                      <div className="text-xs text-[var(--text-muted)] tabular-nums">{st.durationSec}s</div>
                    </div>
                    <StatusBadge label={st.status} tone={getToneForValue(st.status)} />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-[var(--text-primary)]">Illustrative Build Logs</h3>
              <pre className="p-3.5 rounded-xl bg-[#111113] text-[#F1EFF7] border border-white/10 text-xs overflow-x-auto leading-relaxed">
                {selectedBuild.logs.join('\n')}
              </pre>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
