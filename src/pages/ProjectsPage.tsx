import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Edit2, Eye, Plus, Trash2, Upload } from 'lucide-react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { DataTable, ColumnDef } from '@/src/components/ui/DataTable';
import { Input, SearchInput, Select, Textarea } from '@/src/components/ui/Input';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { Progress } from '@/src/components/ui/EmptyState';
import { ConfirmDialog, Dialog } from '@/src/components/ui/Dialog';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { useNotifications } from '@/src/context/NotificationContext';
import { projectService } from '@/src/services/projectService';
import { engineeringService } from '@/src/services/engineeringService';
import { Project, ProjectPriority, ProjectStatus } from '@/src/types/project';
import { formatDate } from '@/src/lib/utils';
import { ImportGitRepoModal } from '@/src/components/projects/ImportGitRepoModal';

const projectSchema = z.object({
  name: z.string().min(2, 'Project name is required'),
  key: z.string().min(2, 'Key must be 2–6 chars').max(6, 'Key max 6 chars'),
  description: z.string().min(8, 'Write a short description'),
  owner: z.string().min(2, 'Owner is required'),
  teamId: z.string().min(1, 'Team is required'),
  startDate: z.string().min(1, 'Start date is required'),
  targetDate: z.string().min(1, 'Target date is required'),
  priority: z.enum(['Critical', 'High', 'Medium', 'Low']),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

export function ProjectsPage() {
  const { projects, setProjects } = useWorkspace();
  const { pushToast } = useNotifications();
  const navigate = useNavigate();
  const teams = engineeringService.getTeams();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [ownerFilter, setOwnerFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: '',
      key: '',
      description: '',
      owner: 'Elena Vance',
      teamId: teams[0]?.id || 'team-platform',
      startDate: '2026-12-10',
      targetDate: '2027-02-28',
      priority: 'High',
    },
  });

  const owners = useMemo(() => Array.from(new Set(projects.map((p) => p.owner))), [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (ownerFilter !== 'all' && p.owner !== ownerFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.key.toLowerCase().includes(q) ||
        p.owner.toLowerCase().includes(q)
      );
    });
  }, [projects, search, statusFilter, ownerFilter]);

  const openCreateModal = () => {
    setEditingProject(null);
    reset({
      name: '',
      key: '',
      description: '',
      owner: 'Elena Vance',
      teamId: teams[0]?.id || 'team-platform',
      startDate: '2026-12-10',
      targetDate: '2027-02-28',
      priority: 'High',
    });
    setModalOpen(true);
  };

  const openEditModal = (project: Project) => {
    setEditingProject(project);
    reset({
      name: project.name,
      key: project.key,
      description: project.description,
      owner: project.owner,
      teamId: project.teamId,
      startDate: project.startDate,
      targetDate: project.targetDate,
      priority: project.priority,
    });
    setModalOpen(true);
  };

  const onSubmit = (values: ProjectFormValues) => {
    if (editingProject) {
      const updated = projectService.update(editingProject.id, {
        ...values,
        key: values.key.toUpperCase(),
        priority: values.priority as ProjectPriority,
      });
      setProjects(updated);
      pushToast({ title: 'Project updated', description: values.name, variant: 'success' });
    } else {
      const created = projectService.create({
        name: values.name,
        key: values.key,
        description: values.description,
        owner: values.owner,
        teamId: values.teamId,
        startDate: values.startDate,
        targetDate: values.targetDate,
        priority: values.priority as ProjectPriority,
      });
      setProjects(created);
      pushToast({ title: 'Project created', description: `${values.key.toUpperCase()} · ${values.name}`, variant: 'success' });
    }
    setModalOpen(false);
  };

  const handleStatusChange = (project: Project, status: ProjectStatus) => {
    const updated = projectService.updateStatus(project.id, status);
    setProjects(updated);
    pushToast({ title: 'Status updated', description: `${project.name} marked ${status}`, variant: 'info' });
  };

  const columns: ColumnDef<Project>[] = [
    {
      key: 'name',
      header: 'Project',
      sortValue: (r) => r.name,
      render: (r) => (
        <div className="min-w-[180px]">
          <div className="font-semibold text-[var(--text-primary)]">{r.name}</div>
          <div className="text-xs text-[var(--text-muted)] font-display font-medium">
            {r.repository}
            {r.sourceFileCount ? ` · ${r.sourceFileCount} files` : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'key',
      header: 'Key',
      sortValue: (r) => r.key,
      render: (r) => <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">{r.key}</span>,
    },
    {
      key: 'owner',
      header: 'Owner',
      sortValue: (r) => r.owner,
      render: (r) => <span>{r.owner}</span>,
    },
    {
      key: 'team',
      header: 'Team',
      sortValue: (r) => teams.find((t) => t.id === r.teamId)?.name || '',
      render: (r) => (
        <span className="text-[var(--text-secondary)]">
          {teams.find((t) => t.id === r.teamId)?.name || 'Engineering'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (r) => r.status,
      render: (r) => (
        <div onClick={(e) => e.stopPropagation()}>
          <select
            aria-label={`Change status for ${r.name}`}
            value={r.status}
            onChange={(e) => handleStatusChange(r, e.target.value as ProjectStatus)}
            className="text-xs px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-primary)]"
          >
            <option value="Active">Active</option>
            <option value="At Risk">At Risk</option>
            <option value="Completed">Completed</option>
            <option value="On Hold">On Hold</option>
          </select>
        </div>
      ),
    },
    {
      key: 'progress',
      header: 'Progress',
      sortValue: (r) => r.progress,
      render: (r) => (
        <div className="w-28 space-y-1">
          <div className="flex justify-between text-xs tabular-nums">
            <span>{r.progress}%</span>
          </div>
          <Progress value={r.progress} tone={r.health === 'Critical' ? 'danger' : r.health === 'Needs Attention' ? 'warning' : 'success'} />
        </div>
      ),
    },
    {
      key: 'health',
      header: 'Health',
      sortValue: (r) => r.health,
      render: (r) => <StatusBadge label={r.health} tone={getToneForValue(r.health)} />,
    },
    {
      key: 'updated',
      header: 'Updated',
      sortValue: (r) => r.updatedAt,
      render: (r) => <span className="text-xs text-[var(--text-muted)] whitespace-nowrap">{formatDate(r.updatedAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            title="View project details"
            onClick={() => navigate(`/projects/${r.id}`)}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Edit project"
            onClick={() => openEditModal(r)}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Delete project"
            onClick={() => setDeleteTarget(r)}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[#E11D48] hover:bg-[#FEF2F2] dark:hover:bg-[#311A1B] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="See project progress, health, and team activity."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setImportOpen(true)}>
              <Upload className="w-4 h-4" />
              <span>Import</span>
            </Button>
            <Button onClick={openCreateModal}>
              <Plus className="w-4 h-4" />
              <span>Create Project</span>
            </Button>
          </div>
        }
      />

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm">
          <span className="text-xs text-[var(--text-secondary)]">Total Projects</span>
          <div className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">{projects.length}</div>
        </Card>
        <Card padding="sm">
          <span className="text-xs text-[var(--text-secondary)]">Active Projects</span>
          <div className="mt-1 font-display text-2xl font-bold text-[var(--accent-primary)] tabular-nums">
            {projects.filter((p) => p.status === 'Active').length}
          </div>
        </Card>
        <Card padding="sm">
          <span className="text-xs text-[var(--text-secondary)]">Completed Projects</span>
          <div className="mt-1 font-display text-2xl font-bold text-[#0D9488] dark:text-[#34D399] tabular-nums">
            {projects.filter((p) => p.status === 'Completed').length}
          </div>
        </Card>
        <Card padding="sm">
          <span className="text-xs text-[var(--text-secondary)]">At-Risk Projects</span>
          <div className="mt-1 font-display text-2xl font-bold text-[#E11D48] dark:text-[#FB7185] tabular-nums">
            {projects.filter((p) => p.status === 'At Risk').length}
          </div>
        </Card>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search projects by name, key, or owner..."
          className="flex-1"
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'Active', label: 'Active' },
              { value: 'At Risk', label: 'At Risk' },
              { value: 'Completed', label: 'Completed' },
              { value: 'On Hold', label: 'On Hold' },
            ]}
          />
          <Select
            aria-label="Filter by owner"
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Owners' },
              ...owners.map((o) => ({ value: o, label: o })),
            ]}
          />
        </div>
      </div>

      {/* Project Table */}
      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(r) => r.id}
        onRowClick={(r) => navigate(`/projects/${r.id}`)}
        pageSize={8}
        emptyTitle="No projects match your filters"
        emptyDescription="Create a new engineering project or clear your search filters."
        emptyActionLabel="Reset filters"
        onEmptyAction={() => {
          setSearch('');
          setStatusFilter('all');
          setOwnerFilter('all');
        }}
      />

      {/* Create / Edit Modal */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProject ? `Edit ${editingProject.name}` : 'Create Project'}
        description="Saved only in this browser's demo workspace."
        size="lg"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="project-form" size="sm">
              {editingProject ? 'Save Changes' : 'Create Project'}
            </Button>
          </>
        }
      >
        <form id="project-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <Input
                label="Project Name"
                placeholder="e.g. Realtime Billing Engine"
                error={errors.name?.message}
                {...register('name')}
              />
            </div>
            <Input
              label="Project Key"
              placeholder="RBE"
              error={errors.key?.message}
              {...register('key')}
            />
          </div>

          <Textarea
            label="Description"
            rows={3}
            placeholder="Briefly describe what this project will build and achieve..."
            error={errors.description?.message}
            {...register('description')}
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Owner"
              placeholder="Elena Vance"
              error={errors.owner?.message}
              {...register('owner')}
            />
            <Select
              label="Team"
              options={teams.map((t) => ({ value: t.id, label: t.name }))}
              error={errors.teamId?.message}
              {...register('teamId')}
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <Input
              label="Start Date"
              type="date"
              error={errors.startDate?.message}
              {...register('startDate')}
            />
            <Input
              label="Target Date"
              type="date"
              error={errors.targetDate?.message}
              {...register('targetDate')}
            />
            <Select
              label="Priority"
              options={[
                { value: 'Critical', label: 'Critical' },
                { value: 'High', label: 'High' },
                { value: 'Medium', label: 'Medium' },
                { value: 'Low', label: 'Low' },
              ]}
              {...register('priority')}
            />
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Project"
        description={`Remove "${deleteTarget?.name}" from your demo workspace? This only changes your local demo data.`}
        confirmLabel="Delete Project"
        onConfirm={() => {
          if (deleteTarget) {
            setProjects(projectService.remove(deleteTarget.id));
            pushToast({ title: 'Project removed', description: deleteTarget.name, variant: 'warning' });
          }
        }}
      />

      <ImportGitRepoModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={(proj) => navigate(`/projects/${proj.id}`)}
      />
    </div>
  );
}
