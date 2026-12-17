import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { GitBranch, Kanban, ShieldCheck, Workflow } from 'lucide-react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { BackButton } from '@/src/components/ui/BackButton';
import { Card } from '@/src/components/ui/Card';
import { Select } from '@/src/components/ui/Input';
import { Tabs } from '@/src/components/ui/Tabs';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { Progress, EmptyState, Skeleton } from '@/src/components/ui/EmptyState';
import {
  EngineeringInvestmentBar,
  InvestmentCategory,
  NexusLineChart,
} from '@/src/components/charts/Charts';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { engineeringService } from '@/src/services/engineeringService';
import { CHART_COLORS } from '@/src/lib/constants';
import { formatDate, formatRelativeTime } from '@/src/lib/utils';

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { projects, risks } = useWorkspace();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedInv, setSelectedInv] = useState<string | null>(null);
  const [switchingProject, setSwitchingProject] = useState(false);
  const prevProjectId = useRef(projectId);

  useEffect(() => {
    if (prevProjectId.current !== projectId) {
      prevProjectId.current = projectId;
      setSwitchingProject(true);
      const t = window.setTimeout(() => setSwitchingProject(false), 220);
      return () => window.clearTimeout(t);
    }
  }, [projectId]);

  const project = projects.find((p) => p.id === projectId);

  const team = useMemo(
    () => (project ? engineeringService.getTeamById(project.teamId) : undefined),
    [project]
  );
  const prs = useMemo(
    () => (project ? engineeringService.getPullRequests(project.id) : []),
    [project]
  );
  const builds = useMemo(
    () => (project ? engineeringService.getBuilds(project.id) : []),
    [project]
  );
  const quality = useMemo(
    () => (project ? engineeringService.getQualityMetrics(project.id)[0] : undefined),
    [project]
  );
  const projectRisks = useMemo(
    () => (project ? risks.filter((r) => r.projectId === project.id) : []),
    [project, risks]
  );
  const deliverySeries = useMemo(
    () => (project ? engineeringService.getDeliverySeries('30d', project.id) : []),
    [project]
  );
  const sprint = engineeringService.getSprints().find((s) => s.projectId === project?.id) || engineeringService.getSprints()[0];

  const projectAllocation: InvestmentCategory[] = useMemo(() => {
    if (!project) return [];
    const bugPct = quality && quality.bugs > 4 ? 18 : 10;
    const debtPct = quality && quality.technicalDebtHours > 20 ? 24 : 16;
    const aiPct = 15;
    const featurePct = 100 - bugPct - debtPct - aiPct;
    return [
      {
        id: 'feature',
        label: 'Feature Work',
        percentage: featurePct,
        targetPercentage: 55,
        fte: (featurePct / 100) * 8,
        storyPoints: Math.round(sprint.plannedPoints * (featurePct / 100)),
        color: CHART_COLORS.info,
        summary: `Active roadmap delivery for ${project.name}.`,
      },
      {
        id: 'debt',
        label: 'Tech Debt',
        percentage: debtPct,
        targetPercentage: 18,
        fte: (debtPct / 100) * 8,
        storyPoints: Math.round(sprint.plannedPoints * (debtPct / 100)),
        color: CHART_COLORS.orange,
        summary: quality?.remediationFocus || 'Architecture & reliability maintenance.',
      },
      {
        id: 'ai',
        label: 'AI Tooling',
        percentage: aiPct,
        targetPercentage: 15,
        fte: (aiPct / 100) * 8,
        storyPoints: Math.round(sprint.plannedPoints * (aiPct / 100)),
        color: '#8B5CF6',
        summary: 'Copilot-assisted code generation and automated review checks.',
      },
      {
        id: 'bugs',
        label: 'Bugs',
        percentage: bugPct,
        targetPercentage: 12,
        fte: (bugPct / 100) * 8,
        storyPoints: Math.round(sprint.plannedPoints * (bugPct / 100)),
        color: CHART_COLORS.success,
        summary: 'Defect resolution and CI regression remediation.',
      },
    ];
  }, [project, quality, sprint.plannedPoints]);

  if (!project) {
    return (
      <div className="space-y-4">
        <BackButton fallbackTo="/projects" label="Back to Projects" />
        <EmptyState
          title="Project not found"
          description="This project identifier does not exist in your workspace."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${project.name} (${project.key})`}
        description={project.description}
        backTo="/projects"
        backLabel="All Projects"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              aria-label="Switch project"
              value={project.id}
              onChange={(e) => navigate(`/projects/${e.target.value}`)}
              options={projects.map((p) => ({ value: p.id, label: `${p.key} · ${p.name}` }))}
            />
            <StatusBadge label={project.status} tone={getToneForValue(project.status)} />
            <StatusBadge label={project.health} tone={getToneForValue(project.health)} />
          </div>
        }
      />

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'delivery', label: 'Delivery' },
          { id: 'sprint', label: 'Sprint' },
          { id: 'prs', label: 'Pull Requests', count: prs.length },
          { id: 'quality', label: 'Code Quality' },
          { id: 'cicd', label: 'CI/CD', count: builds.length },
          { id: 'risks', label: 'Risks', count: projectRisks.length },
        ]}
      />

      {switchingProject ? (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 space-y-5">
            <Card className="space-y-4">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-2 w-full" />
              <div className="grid sm:grid-cols-3 gap-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            </Card>
            <Card className="space-y-4">
              <Skeleton className="h-5 w-56" />
              <Skeleton className="h-28 w-full" />
            </Card>
          </div>
          <div className="lg:col-span-4">
            <Card className="space-y-3">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-44 w-full" />
            </Card>
          </div>
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="grid lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8 space-y-5">
                <Card spotlight className="space-y-4">
                  <div className="relative z-10 flex items-center justify-between">
                    <h2 className="text-[15px] font-semibold">Delivery &amp; Execution Progress</h2>
                    <span className="font-mono text-sm font-bold tabular-nums">{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} tone={project.health === 'Critical' ? 'danger' : 'orange'} />
                  <div className="relative z-10 grid sm:grid-cols-3 gap-4 pt-2 text-xs">
                    <div>
                      <span className="text-[#8A93A4] dark:text-[#707D94] block">Owner</span>
                      <span className="font-semibold">{project.owner}</span>
                    </div>
                    <div>
                      <span className="text-[#8A93A4] dark:text-[#707D94] block">Timeline</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {formatDate(project.startDate)} – {formatDate(project.targetDate)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#8A93A4] dark:text-[#707D94] block">Priority</span>
                      <span className="font-semibold">{project.priority}</span>
                    </div>
                  </div>
                </Card>

                <Card spotlight className="space-y-4">
                  <div className="relative z-10 pb-3 border-b border-[var(--border-subtle)] dark:border-white/10">
                    <h2 className="text-[15px] font-semibold">Project Investment Mix</h2>
                    <p className="text-xs text-[#5E687B] dark:text-[#8B97AE]">
                      Engineering effort allocation across roadmap work, tech debt, AI tooling, and bugs
                    </p>
                  </div>
                  <div className="relative z-10">
                    <EngineeringInvestmentBar
                      categories={projectAllocation}
                      selectedId={selectedInv}
                      onSelect={setSelectedInv}
                    />
                  </div>
                </Card>

                <Card className="space-y-3">
                  <h2 className="text-[15px] font-semibold">Connected Integration Context</h2>
                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[var(--border-subtle)] dark:border-white/10 flex items-center gap-3">
                      <span className="w-10 h-8 rounded-lg bg-gradient-to-b from-[#2A3040] to-[#1D222E] dark:from-[#333E54] dark:to-[#242C3D] border border-[#3B445B] dark:border-[#566585] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] flex items-center justify-center shrink-0">
                        <GitBranch className="w-4 h-4 stroke-[2.15]" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold">GitHub Repository</div>
                        <div className="font-display font-medium text-[#475569] dark:text-[#94A3B8] truncate">{project.repository}</div>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[var(--border-subtle)] dark:border-white/10 flex items-center gap-3">
                      <span className="w-10 h-8 rounded-lg bg-gradient-to-b from-[#EDF4FF] to-[#DFECFF] dark:from-[#1C365E] dark:to-[#142746] border border-[#ADCFFF] dark:border-[#3464A6] text-[#0052CC] dark:text-[#60A5FA] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0">
                        <Kanban className="w-4 h-4 stroke-[2.15]" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold">Jira Project Key</div>
                        <div className="font-display font-medium text-[#475569] dark:text-[#94A3B8] truncate">{project.key} · {sprint.name.split('—')[0].trim()}</div>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[var(--border-subtle)] dark:border-white/10 flex items-center gap-3">
                      <span className="w-10 h-8 rounded-lg bg-gradient-to-b from-[#E9FBF3] to-[#D9F5E9] dark:from-[#153C2E] dark:to-[#0E2B21] border border-[#9AE1C4] dark:border-[#266E54] text-[#098257] dark:text-[#34D399] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4 stroke-[2.15]" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold">SonarQube Gate</div>
                        <div className="font-display font-medium text-[#475569] dark:text-[#94A3B8] truncate tabular-nums">
                          {quality ? `${quality.qualityGate} (${quality.coverage}% cov)` : 'Pending analysis'}
                        </div>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[var(--border-subtle)] dark:border-white/10 flex items-center gap-3">
                      <span className="w-10 h-8 rounded-lg bg-gradient-to-b from-[#FFF4EB] to-[#FFE7D4] dark:from-[#402515] dark:to-[#2E1A0E] border border-[#F8C398] dark:border-[#7A4421] text-[#D4550C] dark:text-[#FB923C] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0">
                        <Workflow className="w-4 h-4 stroke-[2.15]" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold">Jenkins Pipelines</div>
                        <div className="font-display font-medium text-[#475569] dark:text-[#94A3B8] truncate tabular-nums">{builds.length} recent builds tracked</div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>

              <div className="lg:col-span-4 space-y-5">
                <Card className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[15px] font-semibold">Team Members</h2>
                    {team && (
                      <Link to={`/teams/${team.id}`} className="text-xs text-[var(--accent-primary)] dark:text-[#E87524] hover:underline">
                        {team.name}
                      </Link>
                    )}
                  </div>
                  <ul className="divide-y divide-[#E3E7EF] dark:divide-white/10">
                    {(team?.members || []).map((m) => (
                      <li key={m.id} className="py-2.5 flex items-center gap-2.5 text-xs">
                        <span className="w-7 h-7 rounded-full bg-[#20242D] dark:bg-[#151C2F] border border-transparent dark:border-white/15 text-white font-mono text-xs font-semibold flex items-center justify-center shrink-0">
                          {m.avatarInitials}
                        </span>
                        <div className="min-w-0">
                          <div className="font-medium truncate">{m.name}</div>
                          <div className="text-xs text-[#8A93A4] dark:text-[#707D94] truncate">{m.role}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'delivery' && (
            <Card className="flex flex-col gap-4">
              <div className="pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10 space-y-0.5">
                <h2 className="text-[15px] font-semibold">Delivery Velocity &amp; Lead Time Trend</h2>
                <p className="text-xs text-[#5E687B] dark:text-[#8B97AE]">Weekly deployments, lead time, and completed item throughput</p>
              </div>
              <NexusLineChart
                data={deliverySeries}
                xKey="week"
                height={285}
                series={[
                  { dataKey: 'deployments', name: 'Deployments', color: CHART_COLORS.orange },
                  { dataKey: 'leadTimeHours', name: 'Lead Time (hrs)', color: CHART_COLORS.info },
                  { dataKey: 'throughput', name: 'Throughput', color: CHART_COLORS.success },
                ]}
              />
            </Card>
          )}

          {activeTab === 'sprint' && (
            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[15px] font-semibold">{sprint.name}</h2>
                  <p className="text-[13px] font-display font-medium text-[#475569] dark:text-[#94A3B8] tabular-nums">
                    {sprint.completedPoints} / {sprint.plannedPoints} story points completed
                  </p>
                </div>
                <Link to="/sprints" className="text-xs text-[var(--accent-primary)] dark:text-[#E87524] hover:underline">Open Sprint Intelligence →</Link>
              </div>
              <div className="divide-y divide-[#E3E7EF] dark:divide-white/10">
                {sprint.issues.map((issue) => (
                  <div key={issue.key} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                    <div className="min-w-0">
                      <span className="font-display font-semibold text-[#64748B] mr-2">{issue.key}</span>
                      <span className="font-medium">{issue.summary}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-display font-semibold tabular-nums text-[#475569] dark:text-[#A1ADC2]">{issue.storyPoints} pts</span>
                      <StatusBadge label={issue.status} tone={getToneForValue(issue.status)} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeTab === 'prs' && (
            <Card className="space-y-3">
              <h2 className="text-[15px] font-semibold">Project Pull Requests</h2>
              {prs.length === 0 ? (
                <EmptyState title="No pull requests" description="No PRs recorded for this project." />
              ) : (
                <div className="divide-y divide-[#E3E7EF] dark:divide-white/10">
                  {prs.map((pr) => (
                    <div key={pr.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                      <div className="min-w-0">
                        <div className="font-semibold">
                          <span className="font-display font-semibold text-[#64748B] mr-1.5">{pr.id}</span>
                          {pr.title}
                        </div>
                        <div className="text-[#64748B] font-display font-medium mt-0.5 tabular-nums">
                          Author: {pr.author} · Reviewer: {pr.reviewer} · Age {pr.ageHours}h
                        </div>
                      </div>
                      <StatusBadge label={pr.status} tone={getToneForValue(pr.status)} />
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {activeTab === 'quality' && (
            <Card className="space-y-4">
              <h2 className="text-[15px] font-semibold">SonarQube Quality Metrics</h2>
              {quality ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[var(--border-subtle)] dark:border-white/10">
                    <span className="text-[#8A93A4] block">Gate</span>
                    <div className="mt-1"><StatusBadge label={quality.qualityGate} tone={getToneForValue(quality.qualityGate)} /></div>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[var(--border-subtle)] dark:border-white/10">
                    <span className="text-[#8A93A4] block">Coverage</span>
                    <span className="font-mono text-lg font-bold tabular-nums">{quality.coverage}%</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[var(--border-subtle)] dark:border-white/10">
                    <span className="text-[#8A93A4] block">Tech Debt</span>
                    <span className="font-mono text-lg font-bold tabular-nums">{quality.technicalDebtHours}h</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[var(--border-subtle)] dark:border-white/10">
                    <span className="text-[#8A93A4] block">Bugs</span>
                    <span className="font-mono text-lg font-bold tabular-nums">{quality.bugs}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[var(--border-subtle)] dark:border-white/10">
                    <span className="text-[#8A93A4] block">Duplications</span>
                    <span className="font-mono text-lg font-bold tabular-nums">{quality.duplications}%</span>
                  </div>
                </div>
              ) : (
                <EmptyState title="No quality metrics" description="No static analysis snapshot available yet for this project." />
              )}
            </Card>
          )}

          {activeTab === 'cicd' && (
            <Card className="space-y-3">
              <h2 className="text-[15px] font-semibold">Recent Jenkins Pipeline Runs</h2>
              {builds.length === 0 ? (
                <EmptyState title="No builds recorded" description="No pipeline runs exist for this project." />
              ) : (
                <div className="divide-y divide-[#E3E7EF] dark:divide-white/10">
                  {builds.map((b) => (
                    <div key={b.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="font-semibold">
                          {b.pipeline} <span className="font-display font-semibold">#{b.buildNumber}</span>
                        </div>
                        <div className="text-[#64748B] font-display font-medium tabular-nums">
                          {b.branch} ({b.commitHash}) · {formatRelativeTime(b.startedAt)} · {b.durationSec}s
                        </div>
                      </div>
                      <StatusBadge label={b.status} tone={getToneForValue(b.status)} />
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {activeTab === 'risks' && (
            <Card className="space-y-3">
              <h2 className="text-[15px] font-semibold">Project Risks</h2>
              {projectRisks.length === 0 ? (
                <EmptyState title="No active risks" description="No engineering risks are flagged for this project." />
              ) : (
                <div className="divide-y divide-[#E3E7EF] dark:divide-white/10">
                  {projectRisks.map((r) => (
                    <div key={r.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="font-semibold">
                          <span className="font-mono text-[#8A93A4] mr-1.5">{r.id}</span>
                          {r.title}
                        </div>
                        <div className="text-[#5E687B] dark:text-[#A1ADC2] mt-0.5">{r.mitigation}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge label={r.severity} tone={getToneForValue(r.severity)} />
                        <StatusBadge label={r.status} tone={getToneForValue(r.status)} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}
        </>
      )}
    </div>
  );
}
