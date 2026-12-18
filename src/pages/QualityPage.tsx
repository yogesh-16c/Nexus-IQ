import { useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { Card } from '@/src/components/ui/Card';
import { SearchInput, Select } from '@/src/components/ui/Input';
import { DataTable, ColumnDef } from '@/src/components/ui/DataTable';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { Drawer } from '@/src/components/ui/Drawer';
import { NexusBarChart, NexusLineChart } from '@/src/components/charts/Charts';
import { engineeringService } from '@/src/services/engineeringService';
import { CHART_COLORS } from '@/src/lib/constants';
import { QualityMetric } from '@/src/types/engineering';
import { formatDateTime } from '@/src/lib/utils';

export function QualityPage() {
  const metrics = engineeringService.getQualityMetrics();
  const [search, setSearch] = useState('');
  const [gateFilter, setGateFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [selectedRow, setSelectedRow] = useState<QualityMetric | null>(null);

  const avgCoverage = (metrics.reduce((a, m) => a + m.coverage, 0) / metrics.length).toFixed(1);
  const totalDebt = metrics.reduce((a, m) => a + m.technicalDebtHours, 0);
  const totalBugs = metrics.reduce((a, m) => a + m.bugs, 0);
  const totalVulns = metrics.reduce((a, m) => a + m.vulnerabilities, 0);
  const avgDup = (metrics.reduce((a, m) => a + m.duplications, 0) / metrics.length).toFixed(1);
  const passedCount = metrics.filter((m) => m.qualityGate === 'Passed').length;

  const qualityTrendData = [
    { week: 'Oct 21', coverage: 79.4, debtHours: 96 },
    { week: 'Nov 04', coverage: 80.6, debtHours: 92 },
    { week: 'Nov 18', coverage: 81.2, debtHours: 89 },
    { week: 'Dec 02', coverage: 81.9, debtHours: 86 },
    { week: 'Dec 09', coverage: Number(avgCoverage), debtHours: totalDebt },
  ];

  const severityTotals = useMemo(() => {
    const totals = { Blocker: 0, Critical: 0, Major: 0, Minor: 0, Info: 0 };
    metrics.forEach((m) => {
      totals.Blocker += m.issuesBySeverity.blocker;
      totals.Critical += m.issuesBySeverity.critical;
      totals.Major += m.issuesBySeverity.major;
      totals.Minor += m.issuesBySeverity.minor;
      totals.Info += m.issuesBySeverity.info;
    });
    return Object.entries(totals).map(([severity, count]) => ({ severity, count }));
  }, [metrics]);

  const projectComparison = metrics.map((m) => ({
    project: m.projectName.split(' ')[0],
    coverage: m.coverage,
    debt: m.technicalDebtHours,
  }));

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return metrics.filter((m) => {
      if (gateFilter !== 'all' && m.qualityGate !== gateFilter) return false;
      if (severityFilter === 'blocker' && m.issuesBySeverity.blocker === 0) return false;
      if (severityFilter === 'critical' && m.issuesBySeverity.critical === 0) return false;
      if (!q) return true;
      return m.projectName.toLowerCase().includes(q) || m.repository.toLowerCase().includes(q);
    });
  }, [metrics, search, gateFilter, severityFilter]);

  const columns: ColumnDef<QualityMetric>[] = [
    { key: 'project', header: 'Project', sortValue: (r) => r.projectName, render: (r) => <span className="font-semibold">{r.projectName}</span> },
    { key: 'repo', header: 'Repository', sortValue: (r) => r.repository, render: (r) => <span className="font-display font-medium text-xs text-[var(--text-muted)]">{r.repository.split('/')[1]}</span> },
    { key: 'gate', header: 'Quality Gate', sortValue: (r) => r.qualityGate, render: (r) => <StatusBadge label={r.qualityGate} tone={getToneForValue(r.qualityGate)} /> },
    { key: 'coverage', header: 'Coverage', align: 'right', sortValue: (r) => r.coverage, render: (r) => `${r.coverage}%` },
    { key: 'bugs', header: 'Bugs', align: 'right', sortValue: (r) => r.bugs, render: (r) => r.bugs },
    { key: 'vulns', header: 'Vulnerabilities (Demo)', align: 'right', sortValue: (r) => r.vulnerabilities, render: (r) => r.vulnerabilities },
    { key: 'debt', header: 'Technical Debt', align: 'right', sortValue: (r) => r.technicalDebtHours, render: (r) => `${r.technicalDebtHours}h` },
    { key: 'analyzed', header: 'Last Analysis', sortValue: (r) => r.lastAnalysis, render: (r) => <span className="text-xs text-[var(--text-secondary)] whitespace-nowrap">{formatDateTime(r.lastAnalysis)}</span> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Code Quality Intelligence"
        description="Track SonarQube quality gates, coverage trends, technical debt, and simulated static analysis findings."
      />

      <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/10 flex items-center gap-2.5 text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5]">
        <ShieldAlert className="w-4 h-4 text-[#7C3AED] dark:text-[#EE7444] shrink-0" />
        <span>
          Illustrative Demo Notice: Quality metrics, code smells, and vulnerability counts shown here are simulated demonstration data, not live security scan findings.
        </span>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)] dark:text-[#8E8BA0]">Quality Gates</span>
          <div className="font-display text-2xl font-bold tabular-nums">{passedCount}/{metrics.length}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)] dark:text-[#8E8BA0]">Code Coverage</span>
          <div className="font-display text-2xl font-bold text-emerald-700 dark:text-[#34D399] tabular-nums">{avgCoverage}%</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)] dark:text-[#8E8BA0]">Technical Debt</span>
          <div className="font-display text-2xl font-bold tabular-nums">{totalDebt}h</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)] dark:text-[#8E8BA0]">Open Bugs</span>
          <div className="font-display text-2xl font-bold text-amber-600 dark:text-[#FBBF24] tabular-nums">{totalBugs}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)] dark:text-[#8E8BA0]">Simulated Vulns</span>
          <div className="font-display text-2xl font-bold text-rose-600 dark:text-[#F87171] tabular-nums">{totalVulns}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)] dark:text-[#8E8BA0]">Duplications</span>
          <div className="font-display text-2xl font-bold tabular-nums">{avgDup}%</div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10 space-y-0.5">
            <h2 className="text-[15px] font-semibold">Coverage &amp; Technical Debt Trend</h2>
            <p className="text-xs text-[var(--text-secondary)] dark:text-[#8E8BA0]">Test coverage vs estimated remediation hours</p>
          </div>
          <NexusLineChart
            data={qualityTrendData}
            xKey="week"
            height={255}
            series={[
              { dataKey: 'coverage', name: 'Coverage (%)', color: CHART_COLORS.info },
              { dataKey: 'debtHours', name: 'Tech Debt (hrs)', color: CHART_COLORS.orange },
            ]}
          />
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10 space-y-0.5">
            <h2 className="text-[15px] font-semibold">Issue Severity Breakdown</h2>
            <p className="text-xs text-[var(--text-secondary)] dark:text-[#8E8BA0]">Aggregated static findings by severity level</p>
          </div>
          <NexusBarChart
            data={severityTotals}
            xKey="severity"
            height={255}
            series={[{ dataKey: 'count', name: 'Findings (Demo)', color: CHART_COLORS.info }]}
          />
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[var(--border-subtle)] dark:border-white/10 space-y-0.5">
            <h2 className="text-[15px] font-semibold">Project Quality Comparison</h2>
            <p className="text-xs text-[var(--text-secondary)] dark:text-[#8E8BA0]">Coverage percentage vs technical debt per project</p>
          </div>
          <NexusBarChart
            data={projectComparison}
            xKey="project"
            height={255}
            series={[
              { dataKey: 'coverage', name: 'Coverage %', color: CHART_COLORS.info },
              { dataKey: 'debt', name: 'Debt (hrs)', color: CHART_COLORS.orange },
            ]}
          />
        </Card>
      </div>

      {/* Filters & Table */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search projects or repositories..."
            className="flex-1"
          />
          <Select
            aria-label="Filter quality gate"
            value={gateFilter}
            onChange={(e) => setGateFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Quality Gates' },
              { value: 'Passed', label: 'Passed' },
              { value: 'Warning', label: 'Warning' },
              { value: 'Failed', label: 'Failed' },
            ]}
          />
          <Select
            aria-label="Filter severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Severities' },
              { value: 'blocker', label: 'Has Blocker Issues' },
              { value: 'critical', label: 'Has Critical Issues' },
            ]}
          />
        </div>

        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(r) => r.projectId}
          onRowClick={(r) => setSelectedRow(r)}
        />
      </div>

      {/* Quality Detail Drawer */}
      <Drawer
        open={Boolean(selectedRow)}
        onClose={() => setSelectedRow(null)}
        title={selectedRow ? `${selectedRow.projectName} · Quality Details` : ''}
        subtitle={selectedRow?.repository}
      >
        {selectedRow && (
          <div className="space-y-5 text-xs">
            <div className="flex items-center justify-between">
              <StatusBadge label={`Gate: ${selectedRow.qualityGate}`} tone={getToneForValue(selectedRow.qualityGate)} />
              <span className="text-[var(--text-muted)]">Last analyzed {formatDateTime(selectedRow.lastAnalysis)}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] border border-[var(--border-subtle)] dark:border-white/10">
                <span className="text-[var(--text-muted)] block">Coverage</span>
                <span className="text-lg font-bold tabular-nums">{selectedRow.coverage}%</span>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] border border-[var(--border-subtle)] dark:border-white/10">
                <span className="text-[var(--text-muted)] block">Technical Debt</span>
                <span className="text-lg font-bold tabular-nums">{selectedRow.technicalDebtHours}h</span>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] border border-[var(--border-subtle)] dark:border-white/10">
                <span className="text-[var(--text-muted)] block">Code Smells</span>
                <span className="text-lg font-bold tabular-nums">{selectedRow.codeSmells}</span>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] border border-[var(--border-subtle)] dark:border-white/10">
                <span className="text-[var(--text-muted)] block">Duplications</span>
                <span className="text-lg font-bold tabular-nums">{selectedRow.duplications}%</span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8]">Issue Severity Breakdown (Demo)</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-center">
                {Object.entries(selectedRow.issuesBySeverity).map(([sev, val]) => (
                  <div key={sev} className="p-2.5 rounded-xl border border-[var(--border-subtle)] dark:border-white/10">
                    <div className="capitalize text-xs text-[var(--text-muted)]">{sev}</div>
                    <div className="font-bold text-sm tabular-nums mt-0.5">{val}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-r from-[#F5EFFE] to-[#FFF1EB] dark:from-[#261B3D] dark:to-[#2D1A18] border border-[#DFD0FA] dark:border-[#A855F7]/30 space-y-1">
              <div className="font-semibold text-[var(--accent-primary)] dark:text-[#EE7444]">Suggested Remediation Area</div>
              <p className="text-[var(--text-primary)] dark:text-[#E2E8F0] leading-relaxed">{selectedRow.remediationFocus}</p>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
