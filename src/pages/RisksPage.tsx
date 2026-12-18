import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { SearchInput, Select } from '@/src/components/ui/Input';
import { DataTable, ColumnDef } from '@/src/components/ui/DataTable';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { Drawer } from '@/src/components/ui/Drawer';
import { NexusBarChart, NexusDonutChart } from '@/src/components/charts/Charts';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { useAuth } from '@/src/context/AuthContext';
import { useNotifications } from '@/src/context/NotificationContext';
import { engineeringService } from '@/src/services/engineeringService';
import { CHART_COLORS } from '@/src/lib/constants';
import { Risk, RiskCategory, RiskStatus } from '@/src/types/risk';
import { formatDate, formatDateTime } from '@/src/lib/utils';

const CATEGORIES: RiskCategory[] = [
  'Delivery Risk',
  'Code Quality Risk',
  'CI/CD Risk',
  'Sprint Risk',
  'Dependency Risk',
  'Operational Risk',
];

const OWNERS = ['Elena Vance', 'Priya Nair', 'Marcus Chen', 'Liam Gallagher', 'Jonas Weber', 'Samuel Okafor', 'David Kovács'];

export function RisksPage() {
  const { projects, risks, setRisks } = useWorkspace();
  const { session } = useAuth();
  const { pushToast } = useNotifications();

  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedRiskId, setSelectedRiskId] = useState<string | null>(null);

  const selectedRisk = useMemo(
    () => risks.find((r) => r.id === selectedRiskId) || null,
    [risks, selectedRiskId]
  );

  const criticalCount = risks.filter((r) => r.severity === 'Critical' && r.status !== 'Resolved').length;
  const highCount = risks.filter((r) => r.severity === 'High' && r.status !== 'Resolved').length;
  const mediumCount = risks.filter((r) => r.severity === 'Medium' && r.status !== 'Resolved').length;
  const resolvedCount = risks.filter((r) => r.status === 'Resolved').length;

  const severityChartData = useMemo(
    () => [
      { name: 'Critical', value: criticalCount, color: CHART_COLORS.danger },
      { name: 'High', value: highCount, color: CHART_COLORS.warning },
      { name: 'Medium', value: mediumCount, color: CHART_COLORS.info },
      { name: 'Resolved', value: resolvedCount, color: CHART_COLORS.success },
    ].filter((s) => s.value > 0),
    [criticalCount, highCount, mediumCount, resolvedCount]
  );

  const categoryChartData = useMemo(
    () =>
      CATEGORIES.map((cat) => ({
        category: cat.replace(' Risk', ''),
        open: risks.filter((r) => r.category === cat && r.status !== 'Resolved').length,
        resolved: risks.filter((r) => r.category === cat && r.status === 'Resolved').length,
      })).filter((c) => c.open > 0 || c.resolved > 0),
    [risks]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return risks.filter((r) => {
      if (severityFilter !== 'all' && r.severity !== severityFilter) return false;
      if (projectFilter !== 'all' && r.projectId !== projectFilter) return false;
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.owner.toLowerCase().includes(q)
      );
    });
  }, [risks, search, severityFilter, projectFilter, categoryFilter]);

  const handleUpdateRisk = (id: string, patch: Partial<Pick<Risk, 'owner' | 'status'>>, note?: string) => {
    const updated = engineeringService.updateRisk(id, patch, session?.user.name || 'Elena Vance', note);
    setRisks(updated);
    pushToast({
      title: `Risk ${id} updated`,
      description: note || (patch.status ? `Marked as ${patch.status}` : `Assigned to ${patch.owner}`),
      variant: patch.status === 'Resolved' ? 'success' : 'info',
    });
  };

  const columns: ColumnDef<Risk>[] = [
    {
      key: 'title',
      header: 'Risk Title',
      sortValue: (r) => r.title,
      render: (r) => (
        <div className="max-w-[280px]">
          <div className="font-semibold text-[var(--text-primary)] truncate">{r.title}</div>
          <div className="text-xs text-[var(--accent-primary)] font-display font-semibold">{r.id}</div>
        </div>
      ),
    },
    { key: 'category', header: 'Category', sortValue: (r) => r.category, render: (r) => <span className="text-xs">{r.category}</span> },
    {
      key: 'project',
      header: 'Project',
      sortValue: (r) => projects.find((p) => p.id === r.projectId)?.name || '',
      render: (r) => <span className="text-xs">{projects.find((p) => p.id === r.projectId)?.key || '—'}</span>,
    },
    { key: 'severity', header: 'Severity', sortValue: (r) => r.severity, render: (r) => <StatusBadge label={r.severity} tone={getToneForValue(r.severity)} /> },
    { key: 'impact', header: 'Impact', sortValue: (r) => r.impact, render: (r) => r.impact },
    { key: 'prob', header: 'Probability', sortValue: (r) => r.probability, render: (r) => r.probability },
    { key: 'owner', header: 'Owner', sortValue: (r) => r.owner, render: (r) => r.owner },
    { key: 'status', header: 'Status', sortValue: (r) => r.status, render: (r) => <StatusBadge label={r.status} tone={getToneForValue(r.status)} /> },
    { key: 'detected', header: 'Detected', sortValue: (r) => r.detectedDate, render: (r) => <span className="text-xs whitespace-nowrap">{formatDate(r.detectedDate)}</span> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Engineering Risk Center"
        description="Identify delivery, quality and operational risks before they become larger problems."
      />

      <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
        <AlertTriangle className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
        <span>
          Illustrative Demo Data: Risk indicators, supporting evidence, and status updates are simulated in LocalStorage.
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Critical Risks</span>
          <div className="font-display text-2xl font-bold text-[#E11D48] dark:text-[#FB7185] tabular-nums">{criticalCount}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">High Risks</span>
          <div className="font-display text-2xl font-bold text-[#D99A24] tabular-nums">{highCount}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Medium Risks</span>
          <div className="font-display text-2xl font-bold text-[var(--accent-primary)] tabular-nums">{mediumCount}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Resolved Risks</span>
          <div className="font-display text-2xl font-bold text-[#0D9488] dark:text-[#34D399] tabular-nums">{resolvedCount}</div>
        </Card>
      </div>

      {/* Risk Visual Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-0.5">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Risk Severity Distribution</h2>
            <p className="text-xs text-[var(--text-secondary)]">Active threat tiers vs resolved items</p>
          </div>
          <NexusDonutChart data={severityChartData} height={250} centerLabel="Tracked Risks" />
        </Card>

        <Card className="lg:col-span-8 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-0.5">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Risks by Engineering Domain</h2>
            <p className="text-xs text-[var(--text-secondary)]">Open vs resolved risk count across delivery categories</p>
          </div>
          <NexusBarChart
            data={categoryChartData}
            xKey="category"
            height={250}
            stacked
            series={[
              { dataKey: 'open', name: 'Active Risks', color: CHART_COLORS.orange },
              { dataKey: 'resolved', name: 'Resolved', color: CHART_COLORS.success },
            ]}
          />
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search risk ID, title, or owner..."
          className="flex-1"
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            aria-label="Filter severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Severities' },
              { value: 'Critical', label: 'Critical' },
              { value: 'High', label: 'High' },
              { value: 'Medium', label: 'Medium' },
              { value: 'Low', label: 'Low' },
            ]}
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
          <Select
            aria-label="Filter project"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Projects' },
              ...projects.map((p) => ({ value: p.id, label: p.name })),
            ]}
          />
        </div>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(r) => r.id}
        onRowClick={(r) => setSelectedRiskId(r.id)}
      />

      {/* Risk Detail Drawer */}
      <Drawer
        open={Boolean(selectedRisk)}
        onClose={() => setSelectedRiskId(null)}
        title={selectedRisk ? `${selectedRisk.id} · ${selectedRisk.title}` : ''}
        subtitle={
          selectedRisk
            ? `${selectedRisk.category} · ${projects.find((p) => p.id === selectedRisk.projectId)?.name || ''}`
            : ''
        }
        footer={
          selectedRisk && selectedRisk.status !== 'Resolved' ? (
            <Button
              size="sm"
              variant="primary"
              onClick={() => handleUpdateRisk(selectedRisk.id, { status: 'Resolved' }, 'Marked resolved from Risk Center')}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark Resolved</span>
            </Button>
          ) : undefined
        }
      >
        {selectedRisk && (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label={selectedRisk.severity} tone={getToneForValue(selectedRisk.severity)} />
              <StatusBadge label={selectedRisk.status} tone={getToneForValue(selectedRisk.status)} />
              <span className="text-[var(--text-secondary)]">
                Impact: <strong>{selectedRisk.impact}</strong> · Probability: <strong>{selectedRisk.probability}</strong>
              </span>
            </div>

            <p className="text-[13px] text-[var(--text-primary)] leading-relaxed">
              {selectedRisk.description}
            </p>

            {/* Interactive Controls */}
            <div className="grid sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
              <Select
                label="Assigned Owner"
                value={selectedRisk.owner}
                onChange={(e) => handleUpdateRisk(selectedRisk.id, { owner: e.target.value })}
                options={OWNERS.map((o) => ({ value: o, label: o }))}
              />
              <Select
                label="Risk Status"
                value={selectedRisk.status}
                onChange={(e) => handleUpdateRisk(selectedRisk.id, { status: e.target.value as RiskStatus })}
                options={[
                  { value: 'Open', label: 'Open' },
                  { value: 'Mitigating', label: 'Mitigating' },
                  { value: 'Monitoring', label: 'Monitoring' },
                  { value: 'Resolved', label: 'Resolved' },
                ]}
              />
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-[var(--text-primary)]">Supporting Evidence (Illustrative)</h3>
              <ul className="space-y-1.5 list-disc pl-4 text-[var(--text-secondary)]">
                {selectedRisk.evidence.map((ev, i) => (
                  <li key={i}>{ev}</li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-xl bg-gradient-to-br from-[#F5EFFE] to-[#FFF1EB] dark:from-[#261B3D] dark:to-[#2D1A18] border border-[var(--border-subtle)] space-y-1">
              <div className="font-semibold text-[var(--accent-primary)]">Suggested Mitigation</div>
              <p className="text-[var(--text-primary)] leading-relaxed">{selectedRisk.mitigation}</p>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-[var(--text-primary)]">Status History</h3>
              <div className="space-y-2">
                {selectedRisk.history.map((h, i) => (
                  <div key={i} className="p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">{h.status}</span>
                      <span className="text-[var(--text-muted)]">{formatDateTime(h.timestamp)}</span>
                    </div>
                    <div className="text-[var(--text-secondary)] mt-0.5">{h.note} — {h.changedBy}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
