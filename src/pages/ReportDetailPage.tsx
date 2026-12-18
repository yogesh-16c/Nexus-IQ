import { useParams } from 'react-router-dom';
import { Download, Printer } from 'lucide-react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { BackButton } from '@/src/components/ui/BackButton';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { NexusLineChart } from '@/src/components/charts/Charts';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { engineeringService } from '@/src/services/engineeringService';
import { CHART_COLORS } from '@/src/lib/constants';
import { downloadCsv, formatDate } from '@/src/lib/utils';

export function ReportDetailPage() {
  const { reportId } = useParams<{ reportId: string }>();
  const { reports } = useWorkspace();
  const report = reports.find((r) => r.id === reportId);

  if (!report) {
    return (
      <div className="space-y-4">
        <BackButton fallbackTo="/reports" label="Back to Reports" />
        <EmptyState title="Report not found" description="The requested report does not exist in demo state." />
      </div>
    );
  }

  const series = engineeringService.getDeliverySeries('30d', report.projectId);

  return (
    <div className="space-y-6">
      <PageHeader
        title={report.name}
        description={`${report.category} · ${report.projectName} · Period: ${report.period}`}
        backTo="/reports"
        backLabel="All Reports"
        actions={
          <div className="flex flex-wrap items-center gap-2 no-print">
            <StatusBadge label={report.status} tone={getToneForValue(report.status)} />
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                downloadCsv(
                  `${report.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`,
                  ['Metric', 'Value', 'Delta'],
                  report.kpis.map((k) => [k.label, k.value, k.delta])
                )
              }
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={() => window.print()}>
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </Button>
          </div>
        }
      />

      <Card className="space-y-2">
        <div className="text-xs text-[var(--text-muted)]">
          Prepared by {report.owner} · Generated {formatDate(report.createdAt)} · Illustrative demonstration data
        </div>
        <p className="text-[14px] text-[var(--text-primary)] leading-relaxed">{report.summary}</p>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {report.kpis.map((k) => (
          <Card key={k.label} padding="sm" className="space-y-1.5">
            <span className="text-xs font-medium text-[var(--text-secondary)]">{k.label}</span>
            <div className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums">{k.value}</div>
            <div className="text-xs text-[var(--text-muted)]">{k.delta}</div>
          </Card>
        ))}
      </div>

      <Card className="flex flex-col gap-4">
        <div className="pb-3.5 border-b border-[var(--border-subtle)] space-y-0.5">
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Correlated Delivery &amp; Throughput Trend</h2>
          <p className="text-xs text-[var(--text-secondary)]">Weekly deployment frequency vs average lead time</p>
        </div>
        <NexusLineChart
          data={series}
          xKey="week"
          height={260}
          series={[
            { dataKey: 'deployments', name: 'Deployments', color: CHART_COLORS.orange },
            { dataKey: 'leadTimeHours', name: 'Lead Time (hrs)', color: CHART_COLORS.info },
          ]}
        />
      </Card>

      <div className="grid md:grid-cols-2 gap-5">
        <Card className="space-y-3">
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Key Observations</h2>
          <ul className="space-y-2 list-disc pl-4 text-[13px] text-[var(--text-secondary)] leading-relaxed">
            {report.observations.map((o, i) => (
              <li key={i}>{o}</li>
            ))}
          </ul>
        </Card>
        <Card className="space-y-3">
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Recommendations</h2>
          <ul className="space-y-2 list-disc pl-4 text-[13px] text-[var(--text-secondary)] leading-relaxed">
            {report.recommendations.map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
