import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FileCode2, GitBranch, Kanban, Loader2, ShieldCheck, Workflow } from 'lucide-react';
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
import { githubImportService } from '@/src/services/githubImportService';
import { ImportedSourceFile } from '@/src/types/project';

export function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { projects, risks } = useWorkspace();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedInv, setSelectedInv] = useState<string | null>(null);
  const [switchingProject, setSwitchingProject] = useState(false);
  const [selectedFile, setSelectedFile] = useState<ImportedSourceFile | null>(null);
  const [fileContent, setFileContent] = useState<string>('');
  const [loadingFile, setLoadingFile] = useState(false);
  const prevProjectId = useRef(projectId);

  useEffect(() => {
    if (prevProjectId.current !== projectId) {
      prevProjectId.current = projectId;
      setSelectedFile(null);
      setFileContent('');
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
        summary: `Active planned work for ${project.name}.`,
      },
      {
        id: 'debt',
        label: 'Tech Debt',
        percentage: debtPct,
        targetPercentage: 18,
        fte: (debtPct / 100) * 8,
        storyPoints: Math.round(sprint.plannedPoints * (debtPct / 100)),
        color: CHART_COLORS.orange,
        summary: quality?.remediationFocus || 'Code cleanup and keeping things running smoothly.',
      },
      {
        id: 'ai',
        label: 'AI Tooling',
        percentage: aiPct,
        targetPercentage: 15,
        fte: (aiPct / 100) * 8,
        storyPoints: Math.round(sprint.plannedPoints * (aiPct / 100)),
        color: '#8B5CF6',
        summary: 'AI help for writing code and automated review checks.',
      },
      {
        id: 'bugs',
        label: 'Bugs',
        percentage: bugPct,
        targetPercentage: 12,
        fte: (bugPct / 100) * 8,
        storyPoints: Math.round(sprint.plannedPoints * (bugPct / 100)),
        color: CHART_COLORS.success,
        summary: 'Fixing bugs and failed CI checks.',
      },
    ];
  }, [project, quality, sprint.plannedPoints]);

  if (!project) {
    return (
      <div className="space-y-4">
        <BackButton fallbackTo="/projects" label="Back to Projects" />
        <EmptyState
          title="Project not found"
          description="We couldn’t find this project in your workspace."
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
          ...(project.sourceFiles && project.sourceFiles.length > 0
            ? [{ id: 'files', label: 'Source Files', count: project.sourceFileCount ?? project.sourceFiles.length }]
            : []),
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
                    <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Project Progress</h2>
                    <span className="font-mono text-sm font-bold text-[var(--text-primary)] tabular-nums">{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} tone={project.health === 'Critical' ? 'danger' : 'orange'} />
                  <div className="relative z-10 grid sm:grid-cols-3 gap-4 pt-2 text-xs">
                    <div>
                      <span className="text-[var(--text-muted)] block">Owner</span>
                      <span className="font-semibold text-[var(--text-primary)]">{project.owner}</span>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)] block">Timeline</span>
                      <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                        {formatDate(project.startDate)} – {formatDate(project.targetDate)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)] block">Priority</span>
                      <span className="font-semibold text-[var(--text-primary)]">{project.priority}</span>
                    </div>
                  </div>
                </Card>

                <Card spotlight className="space-y-4">
                  <div className="relative z-10 pb-3 border-b border-[var(--border-subtle)]">
                    <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Where Team Effort Goes</h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      How team time is split across new features, Tech Debt, AI tools, and bug fixes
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
                  <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Connected Tools</h2>
                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center gap-3">
                      <span className="w-10 h-8 rounded-lg bg-[#111113] dark:bg-[#232330] border border-[#2A2A35] text-white flex items-center justify-center shrink-0">
                        <GitBranch className="w-4 h-4 stroke-[2.15]" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-[var(--text-primary)]">GitHub Repository</div>
                        <div className="font-display font-medium text-[var(--text-secondary)] truncate">{project.repository}</div>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center gap-3">
                      <span className="w-10 h-8 rounded-lg bg-gradient-to-b from-[#F5EFFE] to-[#EDE2FD] dark:from-[#261B3D] dark:to-[#1D1530] border border-[#DEC9FA] dark:border-[#493275] text-[#7C3AED] dark:text-[#C084FC] flex items-center justify-center shrink-0">
                        <Kanban className="w-4 h-4 stroke-[2.15]" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-[var(--text-primary)]">Jira Project Key</div>
                        <div className="font-display font-medium text-[var(--text-secondary)] truncate">{project.key} · {sprint.name.split('—')[0].trim()}</div>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center gap-3">
                      <span className="w-10 h-8 rounded-lg bg-gradient-to-b from-[#E9FBF3] to-[#D9F5E9] dark:from-[#153C2E] dark:to-[#0E2B21] border border-[#9AE1C4] dark:border-[#266E54] text-[#098257] dark:text-[#34D399] flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4 stroke-[2.15]" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-[var(--text-primary)]">SonarQube Gate</div>
                        <div className="font-display font-medium text-[var(--text-secondary)] truncate tabular-nums">
                          {quality ? `${quality.qualityGate} (${quality.coverage}% cov)` : 'Waiting for first scan'}
                        </div>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center gap-3">
                      <span className="w-10 h-8 rounded-lg bg-gradient-to-b from-[#FFF1EB] to-[#FFE1D4] dark:from-[#3B2118] dark:to-[#291710] border border-[#F7C2AC] dark:border-[#6B3B2B] text-[#EA6A3B] dark:text-[#FB923C] flex items-center justify-center shrink-0">
                        <Workflow className="w-4 h-4 stroke-[2.15]" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-[var(--text-primary)]">Jenkins Pipelines</div>
                        <div className="font-display font-medium text-[var(--text-secondary)] truncate tabular-nums">{builds.length} recent builds tracked</div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>

              <div className="lg:col-span-4 space-y-5">
                <Card className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Team Members</h2>
                    {team && (
                      <Link to={`/teams/${team.id}`} className="text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                        {team.name}
                      </Link>
                    )}
                  </div>
                  <ul className="divide-y divide-[var(--border-subtle)]">
                    {(team?.members || []).map((m) => (
                      <li key={m.id} className="py-2.5 flex items-center gap-2.5 text-xs">
                        <span className="w-7 h-7 rounded-full nx-landing-btn-gradient text-white font-mono text-xs font-semibold flex items-center justify-center shrink-0">
                          {m.avatarInitials}
                        </span>
                        <div className="min-w-0">
                          <div className="font-medium text-[var(--text-primary)] truncate">{m.name}</div>
                          <div className="text-xs text-[var(--text-muted)] truncate">{m.role}</div>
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
              <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-0.5">
                <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Delivery Trends &amp; Lead Time</h2>
                <p className="text-xs text-[var(--text-secondary)]">Weekly releases, lead time, and finished tasks</p>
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">{sprint.name}</h2>
                  <p className="text-[13px] font-display font-medium text-[var(--text-secondary)] tabular-nums">
                    {sprint.completedPoints} / {sprint.plannedPoints} story points completed
                  </p>
                </div>
                <Link to="/sprints" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline">Open Sprints →</Link>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {sprint.issues.map((issue) => (
                  <div key={issue.key} className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="min-w-0 flex-1">
                      <span className="font-display font-semibold text-[var(--accent-primary)] mr-2">{issue.key}</span>
                      <span className="font-medium text-[var(--text-primary)]">{issue.summary}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-display font-semibold tabular-nums text-[var(--text-secondary)]">{issue.storyPoints} pts</span>
                      <StatusBadge label={issue.status} tone={getToneForValue(issue.status)} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeTab === 'prs' && (
            <Card className="space-y-3">
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Project Pull Requests</h2>
              {prs.length === 0 ? (
                <EmptyState title="No pull requests" description="No PRs recorded for this project." />
              ) : (
                <div className="divide-y divide-[var(--border-subtle)]">
                  {prs.map((pr) => (
                    <div key={pr.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-[var(--text-primary)]">
                          <span className="font-display font-semibold text-[var(--accent-primary)] mr-1.5">{pr.id}</span>
                          {pr.title}
                        </div>
                        <div className="text-[var(--text-muted)] font-display font-medium mt-0.5 tabular-nums">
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
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">SonarQube Quality Metrics</h2>
              {quality ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
                    <span className="text-[var(--text-muted)] block">Gate</span>
                    <div className="mt-1"><StatusBadge label={quality.qualityGate} tone={getToneForValue(quality.qualityGate)} /></div>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
                    <span className="text-[var(--text-muted)] block">Coverage</span>
                    <span className="font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums">{quality.coverage}%</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
                    <span className="text-[var(--text-muted)] block">Tech Debt</span>
                    <span className="font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums">{quality.technicalDebtHours}h</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
                    <span className="text-[var(--text-muted)] block">Bugs</span>
                    <span className="font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums">{quality.bugs}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
                    <span className="text-[var(--text-muted)] block">Duplications</span>
                    <span className="font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums">{quality.duplications}%</span>
                  </div>
                </div>
              ) : (
                <EmptyState title="No quality metrics" description="No code check results yet for this project." />
              )}
            </Card>
          )}

          {activeTab === 'cicd' && (
            <Card className="space-y-3">
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Recent Jenkins Pipeline Runs</h2>
              {builds.length === 0 ? (
                <EmptyState title="No builds recorded" description="No pipeline runs exist for this project." />
              ) : (
                <div className="divide-y divide-[var(--border-subtle)]">
                  {builds.map((b) => (
                    <div key={b.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <div className="font-semibold text-[var(--text-primary)]">
                          {b.pipeline} <span className="font-display font-semibold">#{b.buildNumber}</span>
                        </div>
                        <div className="text-[var(--text-muted)] font-display font-medium tabular-nums">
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
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Project Risks</h2>
              {projectRisks.length === 0 ? (
                <EmptyState title="No active risks" description="No engineering risks are flagged for this project." />
              ) : (
                <div className="divide-y divide-[var(--border-subtle)]">
                  {projectRisks.map((r) => (
                    <div key={r.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-[var(--text-primary)]">
                          <span className="font-mono text-[var(--text-muted)] mr-1.5">{r.id}</span>
                          {r.title}
                        </div>
                        <div className="text-[var(--text-secondary)] mt-0.5">{r.mitigation}</div>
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

          {activeTab === 'files' && project.sourceFiles && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <Card padding="sm" className="lg:col-span-5 space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
                  <div>
                    <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">Imported Source Files</h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      {project.sourceType === 'github' ? 'GitHub' : 'Local'} · {project.defaultBranch || 'main'} ·{' '}
                      {project.sourceFileCount ?? project.sourceFiles.length} files
                    </p>
                  </div>
                  {project.primaryLanguage && (
                    <StatusBadge label={project.primaryLanguage} tone="info" />
                  )}
                </div>
                <div className="max-h-[460px] overflow-y-auto divide-y divide-[var(--border-subtle)]">
                  {project.sourceFiles.map((file) => {
                    const active = selectedFile?.path === file.path;
                    return (
                      <button
                        key={file.path}
                        type="button"
                        onClick={async () => {
                          setSelectedFile(file);
                          if (file.preview) {
                            setFileContent(file.preview);
                            return;
                          }
                          if (project.sourceType === 'github') {
                            setLoadingFile(true);
                            try {
                              const content = await githubImportService.fetchGitHubFileContent(
                                project.repository,
                                project.defaultBranch || 'main',
                                file.path
                              );
                              setFileContent(content);
                            } catch (err) {
                              setFileContent(err instanceof Error ? err.message : 'Unable to load file preview.');
                            } finally {
                              setLoadingFile(false);
                            }
                          } else {
                            setFileContent('Preview was not saved for this large or non-text local file.');
                          }
                        }}
                        className={`w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left text-xs rounded-lg transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--bg-surface-subtle)] text-[var(--accent-primary)] font-semibold'
                            : 'hover:bg-[var(--bg-surface-subtle)] text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0 font-mono">
                          <FileCode2 className="w-3.5 h-3.5 shrink-0 text-[var(--text-muted)]" />
                          <span className="truncate">{file.path}</span>
                        </span>
                        {file.size !== undefined && (
                          <span className="text-[11px] text-[var(--text-muted)] shrink-0 tabular-nums">
                            {file.size < 1024 ? `${file.size} B` : `${(file.size / 1024).toFixed(1)} KB`}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </Card>

              <Card className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
                  <h2 className="text-[14px] font-semibold font-mono text-[var(--text-primary)] truncate">
                    {selectedFile ? selectedFile.path : 'Select a file to inspect'}
                  </h2>
                  {selectedFile?.size !== undefined && (
                    <span className="text-xs text-[var(--text-muted)] shrink-0 tabular-nums">
                      {selectedFile.size < 1024 ? `${selectedFile.size} B` : `${(selectedFile.size / 1024).toFixed(1)} KB`}
                    </span>
                  )}
                </div>

                {!selectedFile ? (
                  <EmptyState
                    title="Choose a source file"
                    description="Click any file on the left to view its contents."
                  />
                ) : loadingFile ? (
                  <div className="py-12 flex items-center justify-center gap-2 text-xs text-[var(--text-secondary)]">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading file from GitHub...</span>
                  </div>
                ) : (
                  <pre className="p-3.5 rounded-xl bg-[#111113] text-[#F1EFF7] border border-white/10 text-xs overflow-auto max-h-[430px] leading-relaxed font-mono">
                    {fileContent}
                  </pre>
                )}
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}
