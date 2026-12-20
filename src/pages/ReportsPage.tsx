import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Download, Edit2, Eye, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Input, SearchInput, Select } from '@/src/components/ui/Input';
import { DataTable, ColumnDef } from '@/src/components/ui/DataTable';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { ConfirmDialog, Dialog } from '@/src/components/ui/Dialog';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { useAuth } from '@/src/context/AuthContext';
import { useNotifications } from '@/src/context/NotificationContext';
import { reportService } from '@/src/services/reportService';
import { Report, ReportCategory } from '@/src/types/report';
import { formatDate } from '@/src/lib/utils';
import { exportReportPdf } from '@/src/lib/pdfExport';
import { engineeringService } from '@/src/services/engineeringService';

const CATEGORIES: ReportCategory[] = [
  'Engineering Performance',
  'Delivery Performance',
  'Sprint Health',
  'Pull Request Analytics',
  'Code Quality',
  'CI/CD Health',
  'Risk Assessment',
];

export function ReportsPage() {
  const { projects, reports, setReports } = useWorkspace();
  const { session } = useAuth();
  const { pushToast } = useNotifications();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<Report | null>(null);
  const [renameText, setRenameText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Report | null>(null);

  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ReportCategory>('Engineering Performance');
  const [newProjectId, setNewProjectId] = useState('all');
  const [newPeriod, setNewPeriod] = useState('Dec 01 – Dec 09, 2026');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.projectName.toLowerCase().includes(q)
      );
    });
  }, [reports, search, categoryFilter]);

  const handleCreate = () => {
    if (!newName.trim()) return;
    const projectName =
      newProjectId === 'all'
        ? 'All Projects'
        : projects.find((p) => p.id === newProjectId)?.name || 'All Projects';

    const updated = reportService.create({
      name: newName,
      category: newCategory,
      projectId: newProjectId,
      projectName,
      period: newPeriod,
      owner: session?.user.name || 'Elena Vance',
    });
    setReports(updated);
    setCreateOpen(false);
    setNewName('');
    pushToast({ title: 'Report generated', description: newName, variant: 'success' });
  };

  const handleExportReport = (r: Report) => {
    const series = engineeringService.getDeliverySeries('30d', r.projectId);
    exportReportPdf(r, series);
    pushToast({ title: 'PDF report exported', description: `${r.name} saved with charts and analysis.`, variant: 'success' });
  };

  const columns: ColumnDef<Report>[] = [
    {
      key: 'name',
      header: 'Report Name',
      sortValue: (r) => r.name,
      render: (r) => (
        <div>
          <div className="font-semibold text-[var(--text-primary)]">{r.name}</div>
          <div className="text-xs text-[var(--text-muted)]">{r.period}</div>
        </div>
      ),
    },
    { key: 'category', header: 'Category', sortValue: (r) => r.category, render: (r) => r.category },
    { key: 'project', header: 'Project', sortValue: (r) => r.projectName, render: (r) => r.projectName },
    { key: 'created', header: 'Created', sortValue: (r) => r.createdAt, render: (r) => <span className="text-xs whitespace-nowrap">{formatDate(r.createdAt)}</span> },
    { key: 'owner', header: 'Owner', sortValue: (r) => r.owner, render: (r) => r.owner },
    { key: 'status', header: 'Status', sortValue: (r) => r.status, render: (r) => <StatusBadge label={r.status} tone={getToneForValue(r.status)} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            title="Open report"
            onClick={() => navigate(`/reports/${r.id}`)}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Rename report"
            onClick={() => {
              setRenameTarget(r);
              setRenameText(r.name);
            }}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Duplicate report"
            onClick={() => {
              setReports(reportService.duplicate(r.id));
              pushToast({ title: 'Report duplicated', variant: 'info' });
            }}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Export PDF"
            onClick={() => handleExportReport(r)}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Delete report"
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
        title="Engineering Reports"
        description="Create, view, copy, and download visual PDF reports on team progress and delivery."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            <span>Create Report</span>
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm" className="space-y-1.5">
          <span className="block text-xs text-[var(--text-secondary)]">Total Reports</span>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">{reports.length}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="block text-xs text-[var(--text-secondary)]">Saved / Published</span>
          <div className="font-display text-2xl font-bold text-[#0D9488] dark:text-[#34D399] tabular-nums">
            {reports.filter((r) => r.status === 'Published').length}
          </div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="block text-xs text-[var(--text-secondary)]">Draft Reports</span>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {reports.filter((r) => r.status === 'Draft').length}
          </div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="block text-xs text-[var(--text-secondary)]">Scheduled (Demo)</span>
          <div className="font-display text-2xl font-bold text-[var(--accent-primary)] tabular-nums">
            {reports.filter((r) => r.status === 'Scheduled (Demo)').length}
          </div>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search reports by title, category, or project..."
          className="flex-1"
        />
        <Select
          aria-label="Filter category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          options={[
            { value: 'all', label: 'All Categories' },
            ...CATEGORIES.map((c) => ({ value: c, label: c })),
          ]}
        />
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(r) => r.id}
        onRowClick={(r) => navigate(`/reports/${r.id}`)}
      />

      {/* Create Report Dialog */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Report"
        description="Creates a sample snapshot from current demo numbers. Automatic email sending is turned off in demo mode."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleCreate} disabled={!newName.trim()}>Generate Report</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Report Name"
            placeholder="e.g. December Delivery & Risk Summary"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <Select
            label="Category"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as ReportCategory)}
            options={CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          <Select
            label="Project Scope"
            value={newProjectId}
            onChange={(e) => setNewProjectId(e.target.value)}
            options={[
              { value: 'all', label: 'All Projects' },
              ...projects.map((p) => ({ value: p.id, label: p.name })),
            ]}
          />
          <Input
            label="Reporting Period"
            value={newPeriod}
            onChange={(e) => setNewPeriod(e.target.value)}
          />
        </div>
      </Dialog>

      {/* Rename Dialog */}
      <Dialog
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Rename Report"
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setRenameTarget(null)}>Cancel</Button>
            <Button
              size="sm"
              onClick={() => {
                if (renameTarget) {
                  setReports(reportService.rename(renameTarget.id, renameText));
                  setRenameTarget(null);
                  pushToast({ title: 'Report renamed', variant: 'success' });
                }
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <Input label="Report Name" value={renameText} onChange={(e) => setRenameText(e.target.value)} />
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Report"
        description={`Remove "${deleteTarget?.name}" from your saved demo reports?`}
        confirmLabel="Delete Report"
        onConfirm={() => {
          if (deleteTarget) {
            setReports(reportService.remove(deleteTarget.id));
            pushToast({ title: 'Report deleted', variant: 'warning' });
          }
        }}
      />
    </div>
  );
}
