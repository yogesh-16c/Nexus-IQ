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
    { key: 'repo', header: 'Repository', sortValue: (r) => r.repository, render: (r) => <span className="font-display font-medium text-xs text-[#64748B]">{r.repository.split('/')[1]}</span> },
    { key: 'gate', header: 'Quality Gate', sortValue: (r) => r.qualityGate, render: (r) => <StatusBadge label={r.qualityGate} tone={getToneForValue(r.qualityGate)} /> },
    { key: 'coverage', header: 'Coverage', align: 'right', sortValue: (r) => r.coverage, render: (r) => `${r.coverage}%` },
    { key: 'bugs', header: 'Bugs', align: 'right', sortValue: (r) => r.bugs, render: (r) => r.bugs },
    { key: 'vulns', header: 'Vulnerabilities (Demo)', align: 'right', sortValue: (r) => r.vulnerabilities, render: (r) => r.vulnerabilities },
    { key: 'debt', header: 'Technical Debt', align: 'right', sortValue: (r) => r.technicalDebtHours, render: (r) => `${r.technicalDebtHours}h` },
    { key: 'analyzed', header: 'Last Analysis', sortValue: (r) => r.lastAnalysis, render: (r) => <span className="text-xs text-[#697386] whitespace-nowrap">{formatDateTime(r.lastAnalysis)}</span> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Code Quality Intelligence"
        description="Track SonarQube quality gates, coverage trends, technical debt, and simulated static analysis findings."
      />

      <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] flex items-center gap-2.5 text-xs text-[#697386] dark:text-[#A6B0C2]">
        <ShieldAlert className="w-4 h-4 text-[#E87524] shrink-0" />
        <span>
          Illustrative Demo Notice: Quality metrics, code smells, and vulnerability counts shown here are simulated demonstration data, not live security scan findings.
        </span>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Quality Gates</span>
          <div className="font-display text-2xl font-bold tabular-nums">{passedCount}/{metrics.length}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Code Coverage</span>
          <div className="font-display text-2xl font-bold text-[#159B68] tabular-nums">{avgCoverage}%</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Technical Debt</span>
          <div className="font-display text-2xl font-bold tabular-nums">{totalDebt}h</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Open Bugs</span>
          <div className="font-display text-2xl font-bold text-[#D99A24] tabular-nums">{totalBugs}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Simulated Vulns</span>
          <div className="font-display text-2xl font-bold text-[#D9534F] tabular-nums">{totalVulns}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Duplications</span>
          <div className="font-display text-2xl font-bold tabular-nums">{avgDup}%</div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A] space-y-0.5">
            <h2 className="text-[15px] font-semibold">Coverage &amp; Technical Debt Trend</h2>
            <p className="text-xs text-[#697386] dark:text-[#9299A5]">Test coverage vs estimated remediation hours</p>
          </div>
          <NexusLineChart
            data={qualityTrendData}
            xKey="week"
            height={255}
            series={[
              { dataKey: 'coverage', name: 'Coverage (%)', color: CHART_COLORS.success },
              { dataKey: 'debtHours', name: 'Tech Debt (hrs)', color: CHART_COLORS.warning },
            ]}
          />
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A] space-y-0.5">
            <h2 className="text-[15px] font-semibold">Issue Severity Breakdown</h2>
            <p className="text-xs text-[#697386] dark:text-[#9299A5]">Aggregated static findings by severity level</p>
          </div>
          <NexusBarChart
            data={severityTotals}
            xKey="severity"
            height={255}
            series={[{ dataKey: 'count', name: 'Findings (Demo)', color: CHART_COLORS.orange }]}
          />
        </Card>

        <Card className="flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A] space-y-0.5">
            <h2 className="text-[15px] font-semibold">Project Quality Comparison</h2>
            <p className="text-xs text-[#697386] dark:text-[#9299A5]">Coverage percentage vs technical debt per project</p>
          </div>
          <NexusBarChart
            data={projectComparison}
            xKey="project"
            height={255}
            series={[
              { dataKey: 'coverage', name: 'Coverage %', color: CHART_COLORS.success },
              { dataKey: 'debt', name: 'Debt (hrs)', color: CHART_COLORS.warning },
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
              <span className="text-[#9299A5]">Last analyzed {formatDateTime(selectedRow.lastAnalysis)}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D]">
                <span className="text-[#9299A5] block">Coverage</span>
                <span className="text-lg font-bold tabular-nums">{selectedRow.coverage}%</span>
              </div>
              <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D]">
                <span className="text-[#9299A5] block">Technical Debt</span>
                <span className="text-lg font-bold tabular-nums">{selectedRow.technicalDebtHours}h</span>
              </div>
              <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D]">
                <span className="text-[#9299A5] block">Code Smells</span>
                <span className="text-lg font-bold tabular-nums">{selectedRow.codeSmells}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D]">
                <span className="text-[#9299A5] block">Duplications</span>
                <span className="text-lg font-bold tabular-nums">{selectedRow.duplications}%</span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-[#252A34] dark:text-[#F1F4F9]">Issue Severity Breakdown (Demo)</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-center">
                {Object.entries(selectedRow.issuesBySeverity).map(([sev, val]) => (
                  <div key={sev} className="p-2.5 rounded-lg border border-[#E5E8ED] dark:border-[#262E3D]">
                    <div className="capitalize text-xs text-[#9299A5]">{sev}</div>
                    <div className="font-bold text-sm tabular-nums mt-0.5">{val}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#FFF3E9] dark:bg-[#312015] border border-[#FAD7BC] dark:border-[#4F321E] space-y-1">
              <div className="font-semibold text-[#C25811] dark:text-[#FB923C]">Suggested Remediation Area</div>
              <p className="text-[#252A34] dark:text-[#E2E8F0] leading-relaxed">{selectedRow.remediationFocus}</p>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
