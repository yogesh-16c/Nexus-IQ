import { Link, useParams } from 'react-router-dom';
import { FolderKanban, Users } from 'lucide-react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { BackButton } from '@/src/components/ui/BackButton';
import { Card } from '@/src/components/ui/Card';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { EmptyState, Progress } from '@/src/components/ui/EmptyState';
import { NexusLineChart } from '@/src/components/charts/Charts';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { engineeringService } from '@/src/services/engineeringService';
import { CHART_COLORS } from '@/src/lib/constants';
import { formatRelativeTime } from '@/src/lib/utils';

export function TeamDetailPage() {
  const { teamId } = useParams<{ teamId: string }>();
  const { projects } = useWorkspace();
  const team = engineeringService.getTeamById(teamId || '');

  if (!team) {
    return (
      <div className="space-y-4">
        <BackButton fallbackTo="/teams" label="Back to Teams" />
        <EmptyState title="Team not found" description="We couldn’t find this team in your workspace." />
      </div>
    );
  }

  const assignedProjects = projects.filter((p) => team.projectIds.includes(p.id));
  const deliveryTrend = engineeringService.getDeliverySeries('30d', assignedProjects[0]?.id);
  const prs = assignedProjects.flatMap((p) => engineeringService.getPullRequests(p.id));

  return (
    <div className="space-y-6">
      <PageHeader
        title={team.name}
        description={`${team.description} · Managed by ${team.manager}`}
        backTo="/teams"
        backLabel="All Teams"
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge label={team.deliveryHealth} tone={getToneForValue(team.deliveryHealth)} />
            <StatusBadge label={team.status} tone={getToneForValue(team.status)} />
          </div>
        }
      />

      {/* Team Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Members</span>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">{team.members.length}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Weekly Throughput</span>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">{team.weeklyThroughput} items</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Avg PR Review Wait</span>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">{team.avgReviewHours}h</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Sprint Completion</span>
          <div className="font-display text-2xl font-bold text-[#0D9488] dark:text-[#34D399] tabular-nums">{team.sprintCompletionRate}%</div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-5">
          <Card className="flex flex-col gap-4">
            <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-0.5">
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Team Delivery &amp; Cycle Time Trend</h2>
              <p className="text-xs text-[var(--text-secondary)]">Tasks finished vs how long PRs take to merge</p>
            </div>
            <NexusLineChart
              data={deliveryTrend}
              xKey="week"
              height={255}
              series={[
                { dataKey: 'throughput', name: 'Throughput', color: CHART_COLORS.orange },
                { dataKey: 'cycleTimeHours', name: 'PR Cycle (hrs)', color: CHART_COLORS.info },
              ]}
            />
          </Card>

          <Card className="space-y-3">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Assigned Projects & Sprint Health</h2>
            <div className="space-y-3">
              {assignedProjects.map((proj) => (
                <Link
                  key={proj.id}
                  to={`/projects/${proj.id}`}
                  className="block p-3.5 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] transition-colors bg-[var(--bg-surface-subtle)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5 font-semibold text-[13px] text-[var(--text-primary)]">
                      <span className="w-8 h-6 rounded-lg bg-gradient-to-b from-[#FFF1EB] to-[#FFE1D4] dark:from-[#3B2118] dark:to-[#291710] border border-[#F7C2AC] dark:border-[#6B3B2B] text-[#EA6A3B] dark:text-[#FB923C] flex items-center justify-center shrink-0">
                        <FolderKanban className="w-3.5 h-3.5 stroke-[2.15]" />
                      </span>
                      <span>{proj.name} ({proj.key})</span>
                    </div>
                    <StatusBadge label={proj.health} tone={getToneForValue(proj.health)} />
                  </div>
                  <Progress value={proj.progress} />
                </Link>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Active PR Workflow ({prs.length})</h2>
            <div className="divide-y divide-[var(--border-subtle)] text-xs">
              {prs.slice(0, 4).map((pr) => (
                <div key={pr.id} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="truncate font-medium text-[var(--text-primary)]">
                    <span className="font-display font-semibold text-[var(--accent-primary)] mr-1.5">{pr.id}</span>
                    {pr.title}
                  </span>
                  <StatusBadge label={pr.status} tone={getToneForValue(pr.status)} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <Card className="space-y-3">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)] flex items-center gap-2.5">
              <span className="w-9 h-8 rounded-lg bg-gradient-to-b from-[#F5EFFE] to-[#EDE2FD] dark:from-[#261B3D] dark:to-[#1D1530] border border-[#DEC9FA] dark:border-[#493275] text-[#7C3AED] dark:text-[#C084FC] flex items-center justify-center shrink-0">
                <Users className="w-4 h-4 stroke-[2.15]" />
              </span>
              <span>Team Members &amp; Focus</span>
            </h2>
            <ul className="divide-y divide-[var(--border-subtle)]">
              {team.members.map((m) => (
                <li key={m.id} className="py-2.5 flex items-center gap-2.5 text-xs">
                  <span className="w-7 h-7 rounded-full nx-landing-btn-gradient text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {m.avatarInitials}
                  </span>
                  <div className="min-w-0">
                    <div className="font-semibold text-[var(--text-primary)] truncate">{m.name}</div>
                    <div className="text-xs text-[var(--text-muted)] truncate">
                      {m.role} · {m.focusArea}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Recent Team Activity</h2>
            <ul className="space-y-3 text-xs">
              {team.recentActivity.map((act) => (
                <li key={act.id} className="pb-2.5 border-b last:border-b-0 border-[var(--border-subtle)]">
                  <p className="text-[var(--text-primary)] leading-relaxed">{act.text}</p>
                  <span className="text-xs text-[var(--text-muted)]">{formatRelativeTime(act.timestamp)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
