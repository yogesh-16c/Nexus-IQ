import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { Card } from '@/src/components/ui/Card';
import { SearchInput } from '@/src/components/ui/Input';
import { DataTable, ColumnDef } from '@/src/components/ui/DataTable';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { NexusBarChart } from '@/src/components/charts/Charts';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { engineeringService } from '@/src/services/engineeringService';
import { CHART_COLORS } from '@/src/lib/constants';
import { Team } from '@/src/types/team';

export function TeamsPage() {
  const { projects } = useWorkspace();
  const navigate = useNavigate();
  const teams = engineeringService.getTeams();
  const [search, setSearch] = useState('');

  const totalEngineers = teams.reduce((acc, t) => acc + t.members.length, 0);
  const totalWip = teams.reduce((acc, t) => acc + t.openWorkItems, 0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.manager.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    );
  }, [teams, search]);

  const teamChartData = teams.map((t) => ({
    team: t.name.split(' ')[0],
    throughput: t.weeklyThroughput,
    wip: t.openWorkItems,
    completion: t.sprintCompletionRate,
  }));

  const columns: ColumnDef<Team>[] = [
    {
      key: 'name',
      header: 'Team',
      sortValue: (r) => r.name,
      render: (r) => (
        <div>
          <div className="font-semibold text-[var(--text-primary)]">{r.name}</div>
          <div className="text-xs text-[var(--text-muted)] truncate max-w-[260px]">{r.description}</div>
        </div>
      ),
    },
    { key: 'manager', header: 'Manager', sortValue: (r) => r.manager, render: (r) => r.manager },
    { key: 'members', header: 'Members', align: 'right', sortValue: (r) => r.members.length, render: (r) => r.members.length },
    {
      key: 'projects',
      header: 'Projects',
      sortValue: (r) => r.projectIds.length,
      render: (r) => (
        <span className="text-xs text-[var(--text-secondary)]">
          {r.projectIds.map((id) => projects.find((p) => p.id === id)?.key || id).join(', ')}
        </span>
      ),
    },
    { key: 'wip', header: 'Open Work', align: 'right', sortValue: (r) => r.openWorkItems, render: (r) => r.openWorkItems },
    { key: 'health', header: 'Delivery Health', sortValue: (r) => r.deliveryHealth, render: (r) => <StatusBadge label={r.deliveryHealth} tone={getToneForValue(r.deliveryHealth)} /> },
    { key: 'status', header: 'Status', sortValue: (r) => r.status, render: (r) => <StatusBadge label={r.status} tone={getToneForValue(r.status)} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Engineering Teams"
        description="See how teams are doing, how steady their delivery is, and how review work is shared."
      />

      {/* Team Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Total Teams</span>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">{teams.length}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Active Engineers</span>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">{totalEngineers}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Active Projects</span>
          <div className="font-display text-2xl font-bold text-[var(--accent-primary)] tabular-nums">{projects.length}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Work in Progress</span>
          <div className="font-display text-2xl font-bold text-[var(--accent-secondary)] tabular-nums">{totalWip}</div>
        </Card>
      </div>

      {/* Team Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-0.5">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Team Completed Work &amp; Open Tasks</h2>
            <p className="text-xs text-[var(--text-secondary)]">Tasks finished each week vs tasks still in progress</p>
          </div>
          <NexusBarChart
            data={teamChartData}
            xKey="team"
            height={255}
            series={[
              { dataKey: 'throughput', name: 'Weekly Throughput', color: CHART_COLORS.orange },
              { dataKey: 'wip', name: 'Open Work Items', color: CHART_COLORS.charcoal },
            ]}
          />
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-0.5">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Sprint Completion Consistency (%)</h2>
            <p className="text-xs text-[var(--text-secondary)]">Average share of planned sprint work finished by each team</p>
          </div>
          <NexusBarChart
            data={teamChartData}
            xKey="team"
            height={255}
            unit="%"
            series={[{ dataKey: 'completion', name: 'Completion Rate', color: CHART_COLORS.success }]}
          />
        </Card>
      </div>

      {/* Search & Team Table */}
      <div className="space-y-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search teams or engineering managers..."
          className="max-w-md"
        />
        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(r) => r.id}
          onRowClick={(r) => navigate(`/teams/${r.id}`)}
        />
      </div>
    </div>
  );
}
