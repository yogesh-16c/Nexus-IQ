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
        <EmptyState title="Team not found" description="No engineering team matches this identifier." />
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Members</span>
          <div className="font-display text-2xl font-bold tabular-nums">{team.members.length}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Weekly Throughput</span>
          <div className="font-display text-2xl font-bold tabular-nums">{team.weeklyThroughput} items</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Avg PR Review Wait</span>
          <div className="font-display text-2xl font-bold tabular-nums">{team.avgReviewHours}h</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Sprint Completion</span>
          <div className="font-display text-2xl font-bold text-[#159B68] tabular-nums">{team.sprintCompletionRate}%</div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-5">
          <Card className="flex flex-col gap-4">
            <div className="pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A] space-y-0.5">
              <h2 className="text-[15px] font-semibold">Team Delivery &amp; Cycle Time Trend</h2>
              <p className="text-xs text-[#697386] dark:text-[#9299A5]">Completed items vs pull request cycle duration</p>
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
            <h2 className="text-[15px] font-semibold">Assigned Projects & Sprint Health</h2>
            <div className="space-y-3">
              {assignedProjects.map((proj) => (
                <Link
                  key={proj.id}
                  to={`/projects/${proj.id}`}
                  className="block p-3.5 rounded-lg border border-[#E5E8ED] dark:border-[#262E3D] hover:border-[#E87524] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5 font-semibold text-[13px]">
                      <span className="w-8 h-6 rounded-md bg-gradient-to-b from-[#FFF4EB] to-[#FFE7D4] dark:from-[#402515] dark:to-[#2E1A0E] border border-[#F8C398] dark:border-[#7A4421] text-[#D4550C] dark:text-[#FB923C] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0">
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
            <h2 className="text-[15px] font-semibold">Active PR Workflow ({prs.length})</h2>
            <div className="divide-y divide-[#E5E8ED] dark:divide-[#262E3D] text-xs">
              {prs.slice(0, 4).map((pr) => (
                <div key={pr.id} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="truncate font-medium">
                    <span className="font-display font-semibold text-[#64748B] mr-1.5">{pr.id}</span>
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
            <h2 className="text-[15px] font-semibold flex items-center gap-2.5">
              <span className="w-9 h-8 rounded-lg bg-gradient-to-b from-[#EDF4FF] to-[#DFECFF] dark:from-[#1C365E] dark:to-[#142746] border border-[#ADCFFF] dark:border-[#3464A6] text-[#0052CC] dark:text-[#60A5FA] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0">
                <Users className="w-4 h-4 stroke-[2.15]" />
              </span>
              <span>Team Roster &amp; Focus</span>
            </h2>
            <ul className="divide-y divide-[#E5E8ED] dark:divide-[#262E3D]">
              {team.members.map((m) => (
                <li key={m.id} className="py-2.5 flex items-center gap-2.5 text-xs">
                  <span className="w-7 h-7 rounded-full bg-[#20242D] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {m.avatarInitials}
                  </span>
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{m.name}</div>
                    <div className="text-xs text-[#697386] truncate">
                      {m.role} · {m.focusArea}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-[15px] font-semibold">Recent Team Activity</h2>
            <ul className="space-y-3 text-xs">
              {team.recentActivity.map((act) => (
                <li key={act.id} className="pb-2.5 border-b last:border-b-0 border-[#E5E8ED] dark:border-[#262E3D]">
                  <p className="text-[#252A34] dark:text-[#E2E8F0] leading-relaxed">{act.text}</p>
                  <span className="text-xs text-[#9299A5]">{formatRelativeTime(act.timestamp)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
