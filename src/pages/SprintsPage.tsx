import { useMemo, useState } from 'react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { Card } from '@/src/components/ui/Card';
import { Select, SearchInput } from '@/src/components/ui/Input';
import { Progress } from '@/src/components/ui/EmptyState';
import { DataTable, ColumnDef } from '@/src/components/ui/DataTable';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { Dialog } from '@/src/components/ui/Dialog';
import { NexusAreaChart, NexusBarChart, NexusDonutChart } from '@/src/components/charts/Charts';
import { engineeringService } from '@/src/services/engineeringService';
import { CHART_COLORS } from '@/src/lib/constants';
import { SprintIssue } from '@/src/types/engineering';
import { formatDate } from '@/src/lib/utils';

export function SprintsPage() {
  const sprints = engineeringService.getSprints();
  const [selectedId, setSelectedId] = useState(sprints[0].id);
  const [compareId, setCompareId] = useState(sprints[1]?.id || sprints[0].id);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedIssue, setSelectedIssue] = useState<SprintIssue | null>(null);

  const sprint = useMemo(
    () => sprints.find((s) => s.id === selectedId) || sprints[0],
    [sprints, selectedId]
  );
  const compareSprint = useMemo(
    () => sprints.find((s) => s.id === compareId) || sprints[0],
    [sprints, compareId]
  );

  const remainingPoints = Math.max(0, sprint.plannedPoints - sprint.completedPoints);
  const completionPct = Math.round((sprint.completedPoints / sprint.plannedPoints) * 100);

  const velocityTrend = sprints
    .slice()
    .reverse()
    .map((s) => ({
      name: s.name.split('—')[0].trim(),
      planned: s.plannedPoints,
      completed: s.completedPoints,
    }));

  const statusDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    sprint.issues.forEach((i) => {
      counts[i.status] = (counts[i.status] || 0) + 1;
    });
    const palette: Record<string, string> = {
      Done: CHART_COLORS.success,
      'In Review': CHART_COLORS.orange,
      'In Progress': CHART_COLORS.info,
      Blocked: CHART_COLORS.danger,
      'To Do': CHART_COLORS.muted,
    };
    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: palette[name] || CHART_COLORS.slate,
    }));
  }, [sprint]);

  const filteredIssues = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sprint.issues.filter((i) => {
      if (statusFilter !== 'all' && i.status !== statusFilter) return false;
      if (!q) return true;
      return (
        i.key.toLowerCase().includes(q) ||
        i.summary.toLowerCase().includes(q) ||
        i.assignee.toLowerCase().includes(q)
      );
    });
  }, [sprint, search, statusFilter]);

  const columns: ColumnDef<SprintIssue>[] = [
    { key: 'key', header: 'Issue Key', sortValue: (r) => r.key, render: (r) => <span className="font-mono text-xs font-semibold">{r.key}</span> },
    { key: 'summary', header: 'Summary', sortValue: (r) => r.summary, render: (r) => <span className="font-medium">{r.summary}</span> },
    { key: 'assignee', header: 'Assignee', sortValue: (r) => r.assignee, render: (r) => r.assignee },
    { key: 'priority', header: 'Priority', sortValue: (r) => r.priority, render: (r) => <StatusBadge label={r.priority} tone={getToneForValue(r.priority)} /> },
    { key: 'status', header: 'Status', sortValue: (r) => r.status, render: (r) => <StatusBadge label={r.status} tone={getToneForValue(r.status)} /> },
    { key: 'points', header: 'Story Points', align: 'right', sortValue: (r) => r.storyPoints, render: (r) => r.storyPoints },
    { key: 'due', header: 'Due Date', sortValue: (r) => r.dueDate, render: (r) => formatDate(r.dueDate) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sprint Intelligence"
        description="Track sprint burndown, velocity trends, blocked tasks, and compare past sprints."
        actions={
          <Select
            aria-label="Select sprint"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            options={sprints.map((s) => ({ value: s.id, label: s.name }))}
          />
        }
      />

      {/* Sprint Overview Strip */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">{sprint.name}</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {formatDate(sprint.startDate)} – {formatDate(sprint.endDate)} · 2-week sprint
            </p>
          </div>
          <StatusBadge label={sprint.status} tone={getToneForValue(sprint.status)} />
        </div>

        <Progress value={completionPct} tone={sprint.blockedItems > 0 ? 'warning' : 'success'} />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-1 text-xs">
          <div>
            <span className="text-[var(--text-muted)] block">Planned Points</span>
            <span className="text-xl font-bold text-[var(--text-primary)] tabular-nums">{sprint.plannedPoints} pts</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">Completed Points</span>
            <span className="text-xl font-bold text-[#0D9488] dark:text-[#34D399] tabular-nums">{sprint.completedPoints} pts</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">Remaining Points</span>
            <span className="text-xl font-bold text-[var(--text-primary)] tabular-nums">{remainingPoints} pts</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">Completion Rate</span>
            <span className="text-xl font-bold text-[var(--accent-primary)] tabular-nums">{completionPct}%</span>
          </div>
        </div>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-0.5">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Sprint Burndown</h2>
            <p className="text-xs text-[var(--text-secondary)]">Remaining Story Points vs ideal 2-week pace</p>
          </div>
          <NexusAreaChart
            data={sprint.burndown}
            xKey="day"
            height={255}
            unit=" pts"
            series={[
              { dataKey: 'ideal', name: 'Target Pace', color: CHART_COLORS.muted, dashed: true },
              { dataKey: 'actual', name: 'Actual Remaining', color: CHART_COLORS.orange },
            ]}
          />
        </Card>

        <Card className="lg:col-span-4 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-0.5">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Velocity & Completion History</h2>
            <p className="text-xs text-[var(--text-secondary)]">Planned vs finished Story Points across recent sprints</p>
          </div>
          <NexusBarChart
            data={velocityTrend}
            xKey="name"
            height={255}
            unit=" pts"
            series={[
              { dataKey: 'planned', name: 'Planned', color: CHART_COLORS.slate },
              { dataKey: 'completed', name: 'Completed', color: CHART_COLORS.success },
            ]}
          />
        </Card>

        <Card className="lg:col-span-3 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-0.5">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Work Status Mix</h2>
            <p className="text-xs text-[var(--text-secondary)]">Sprint tasks grouped by current status</p>
          </div>
          <NexusDonutChart data={statusDistribution} height={255} centerLabel="Tasks" />
        </Card>
      </div>

      {/* Sprint Comparison */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Sprint Comparison</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Compare {sprint.name.split('—')[0].trim()} with a previous sprint
            </p>
          </div>
          <Select
            aria-label="Compare against sprint"
            value={compareId}
            onChange={(e) => setCompareId(e.target.value)}
            options={sprints.map((s) => ({ value: s.id, label: `Compare: ${s.name}` }))}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {[
            { label: 'Velocity', a: `${sprint.completedPoints} pts`, b: `${compareSprint.completedPoints} pts` },
            { label: 'Completion', a: `${completionPct}%`, b: `${Math.round((compareSprint.completedPoints / compareSprint.plannedPoints) * 100)}%` },
            { label: 'Extra Work Added', a: `+${sprint.scopeAddedPoints} pts`, b: `+${compareSprint.scopeAddedPoints} pts` },
            { label: 'Blocked Work', a: `${sprint.blockedItems} items`, b: `${compareSprint.blockedItems} items` },
            { label: 'Tasks Moved from Last Sprint', a: `${sprint.carryoverItems} items`, b: `${compareSprint.carryoverItems} items` },
          ].map((m) => (
            <div key={m.label} className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
              <div className="text-[var(--text-muted)]">{m.label}</div>
              <div className="mt-1 text-base font-bold text-[var(--text-primary)] tabular-nums">{m.a}</div>
              <div className="text-xs text-[var(--text-secondary)] tabular-nums">Previous sprint: {m.b}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Sprint Work Table */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search issues by key, summary, or assignee..."
            className="flex-1"
          />
          <Select
            aria-label="Filter issue status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'Done', label: 'Done' },
              { value: 'In Review', label: 'In Review' },
              { value: 'In Progress', label: 'In Progress' },
              { value: 'Blocked', label: 'Blocked' },
              { value: 'To Do', label: 'To Do' },
            ]}
          />
        </div>

        <DataTable
          data={filteredIssues}
          columns={columns}
          keyExtractor={(r) => r.key}
          onRowClick={(r) => setSelectedIssue(r)}
        />
      </div>

      {/* Issue Detail Dialog */}
      <Dialog
        open={Boolean(selectedIssue)}
        onClose={() => setSelectedIssue(null)}
        title={selectedIssue ? `${selectedIssue.key} · ${selectedIssue.type}` : ''}
        description={selectedIssue?.summary}
      >
        {selectedIssue && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-[var(--text-muted)] block">Assignee</span>
              <span className="font-semibold text-[var(--text-primary)]">{selectedIssue.assignee}</span>
            </div>
            <div>
              <span className="text-[var(--text-muted)] block">Story Points</span>
              <span className="font-semibold text-[var(--text-primary)] tabular-nums">{selectedIssue.storyPoints}</span>
            </div>
            <div>
              <span className="text-[var(--text-muted)] block">Priority</span>
              <div className="mt-1"><StatusBadge label={selectedIssue.priority} tone={getToneForValue(selectedIssue.priority)} /></div>
            </div>
            <div>
              <span className="text-[var(--text-muted)] block">Status</span>
              <div className="mt-1"><StatusBadge label={selectedIssue.status} tone={getToneForValue(selectedIssue.status)} /></div>
            </div>
            <div>
              <span className="text-[var(--text-muted)] block">Due Date</span>
              <span className="font-semibold text-[var(--text-primary)]">{formatDate(selectedIssue.dueDate)}</span>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
