import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, GitPullRequest } from 'lucide-react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { Card } from '@/src/components/ui/Card';
import { SearchInput, Select } from '@/src/components/ui/Input';
import { DataTable, ColumnDef } from '@/src/components/ui/DataTable';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { Drawer } from '@/src/components/ui/Drawer';
import { NexusBarChart, NexusDonutChart } from '@/src/components/charts/Charts';
import { engineeringService } from '@/src/services/engineeringService';
import { CHART_COLORS } from '@/src/lib/constants';
import { PullRequest, PullRequestStatus } from '@/src/types/engineering';
import { formatDate, formatDateTime, cn } from '@/src/lib/utils';

const STAGES: PullRequestStatus[] = ['Open', 'Review Pending', 'Approved', 'Merged'];

const STAGE_ACCENTS: Record<PullRequestStatus, { bar: string; dot: string }> = {
  Open: { bar: 'bg-[#3985D6]', dot: 'bg-[#3985D6]' },
  'Review Pending': { bar: 'bg-[#D99A24]', dot: 'bg-[#D99A24]' },
  Approved: { bar: 'bg-[#E87524]', dot: 'bg-[#E87524]' },
  Merged: { bar: 'bg-[#159B68]', dot: 'bg-[#159B68]' },
};

export function PullRequestsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const allPrs = engineeringService.getPullRequests();

  const [search, setSearch] = useState('');
  const [repoFilter, setRepoFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [authorFilter, setAuthorFilter] = useState('all');
  const [dateWindow, setDateWindow] = useState('all');
  const [selectedPr, setSelectedPr] = useState<PullRequest | null>(null);

  useEffect(() => {
    const paramId = searchParams.get('pr');
    if (paramId) {
      const match = allPrs.find((p) => p.id === paramId);
      if (match) setSelectedPr(match);
    }
  }, [searchParams, allPrs]);

  const repos = useMemo(() => Array.from(new Set(allPrs.map((p) => p.repository))), [allPrs]);
  const authors = useMemo(() => Array.from(new Set(allPrs.map((p) => p.author))), [allPrs]);

  const stageCounts = useMemo(() => {
    const counts: Record<PullRequestStatus, number> = {
      Open: 0,
      'Review Pending': 0,
      Approved: 0,
      Merged: 0,
    };
    allPrs.forEach((pr) => {
      counts[pr.status] += 1;
    });
    return counts;
  }, [allPrs]);

  const avgReviewTime = (
    allPrs.reduce((acc, p) => acc + p.reviewTimeHours, 0) / allPrs.length
  ).toFixed(1);
  const avgCycleTime = (
    allPrs.reduce((acc, p) => acc + p.ageHours, 0) / allPrs.length
  ).toFixed(1);

  const repoChartData = useMemo(() => {
    const map = new Map<string, { reviewTotal: number; ageTotal: number; count: number }>();
    allPrs.forEach((pr) => {
      const repoName = pr.repository.split('/')[1] || pr.repository;
      const entry = map.get(repoName) || { reviewTotal: 0, ageTotal: 0, count: 0 };
      entry.reviewTotal += pr.reviewTimeHours;
      entry.ageTotal += pr.ageHours;
      entry.count += 1;
      map.set(repoName, entry);
    });
    return Array.from(map.entries()).map(([repo, v]) => ({
      repo: repo.length > 14 ? `${repo.slice(0, 12)}…` : repo,
      avgReviewHours: Number((v.reviewTotal / v.count).toFixed(1)),
      avgAgeHours: Number((v.ageTotal / v.count).toFixed(1)),
    }));
  }, [allPrs]);

  const statusSlices = useMemo(
    () => [
      { name: 'Open', value: stageCounts.Open, color: CHART_COLORS.info },
      { name: 'Review Pending', value: stageCounts['Review Pending'], color: CHART_COLORS.warning },
      { name: 'Approved', value: stageCounts.Approved, color: CHART_COLORS.orange },
      { name: 'Merged', value: stageCounts.Merged, color: CHART_COLORS.success },
    ],
    [stageCounts]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allPrs.filter((pr) => {
      if (repoFilter !== 'all' && pr.repository !== repoFilter) return false;
      if (statusFilter !== 'all' && pr.status !== statusFilter) return false;
      if (authorFilter !== 'all' && pr.author !== authorFilter) return false;
      if (dateWindow === '48h' && pr.ageHours > 48) return false;
      if (!q) return true;
      return (
        pr.title.toLowerCase().includes(q) ||
        pr.id.toLowerCase().includes(q) ||
        pr.author.toLowerCase().includes(q)
      );
    });
  }, [allPrs, search, repoFilter, statusFilter, authorFilter, dateWindow]);

  const columns: ColumnDef<PullRequest>[] = [
    { key: 'id', header: 'PR ID', sortValue: (r) => r.number, render: (r) => <span className="font-mono text-xs font-semibold">{r.id}</span> },
    {
      key: 'title',
      header: 'Title',
      sortValue: (r) => r.title,
      render: (r) => (
        <div className="max-w-[280px]">
          <div className="font-medium truncate">{r.title}</div>
          <div className="text-xs text-[#64748B] font-display font-medium">+{r.additions} / -{r.deletions}</div>
        </div>
      ),
    },
    { key: 'repo', header: 'Repository', sortValue: (r) => r.repository, render: (r) => <span className="text-xs text-[#697386]">{r.repository.split('/')[1]}</span> },
    { key: 'author', header: 'Author', sortValue: (r) => r.author, render: (r) => r.author },
    { key: 'reviewer', header: 'Reviewer', sortValue: (r) => r.reviewer, render: (r) => r.reviewer },
    { key: 'created', header: 'Created', sortValue: (r) => r.createdAt, render: (r) => <span className="text-xs whitespace-nowrap">{formatDate(r.createdAt)}</span> },
    { key: 'age', header: 'Age', align: 'right', sortValue: (r) => r.ageHours, render: (r) => `${r.ageHours}h` },
    { key: 'status', header: 'Status', sortValue: (r) => r.status, render: (r) => <StatusBadge label={r.status} tone={getToneForValue(r.status)} /> },
    { key: 'reviewTime', header: 'Review Time', align: 'right', sortValue: (r) => r.reviewTimeHours, render: (r) => `${r.reviewTimeHours}h` },
  ];

  const closeDrawer = () => {
    setSelectedPr(null);
    if (searchParams.has('pr')) {
      searchParams.delete('pr');
      setSearchParams(searchParams, { replace: true });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pull Request Intelligence"
        description="Uncover review bottlenecks, pull request aging, and merge velocity across repositories."
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Open PRs</span>
          <div className="font-display text-2xl font-bold tabular-nums">{stageCounts.Open + stageCounts['Review Pending']}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Merged PRs</span>
          <div className="font-display text-2xl font-bold text-[#159B68] tabular-nums">{stageCounts.Merged}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Pending Reviews</span>
          <div className="font-display text-2xl font-bold text-[#D99A24] tabular-nums">{stageCounts['Review Pending']}</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Avg Review Time</span>
          <div className="font-display text-2xl font-bold tabular-nums">{avgReviewTime}h</div>
        </Card>
        <Card padding="sm" className="space-y-1.5">
          <span className="text-xs font-medium text-[#697386] dark:text-[#9299A5]">Avg PR Cycle Time</span>
          <div className="font-display text-2xl font-bold tabular-nums">{avgCycleTime}h</div>
        </Card>
      </div>

      {/* PR Workflow Visualization */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A]">
          <div className="space-y-0.5">
            <h2 className="text-[15px] font-semibold">Pull Request Workflow Stages</h2>
            <p className="text-xs text-[#697386] dark:text-[#9299A5]">
              Stage distribution across {allPrs.length} tracked pull requests
            </p>
          </div>
          <span className="text-xs text-[#9299A5]">Click a stage to filter table</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 items-stretch">
          {STAGES.map((stage, idx) => {
            const active = statusFilter === stage;
            const count = stageCounts[stage];
            const pct = allPrs.length ? Math.round((count / allPrs.length) * 100) : 0;
            const accent = STAGE_ACCENTS[stage];
            return (
              <div key={stage} className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setStatusFilter(active ? 'all' : stage)}
                  className={cn(
                    'flex-1 h-full min-h-[108px] p-4 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between gap-3 min-w-0',
                    active
                      ? 'border-[#E87524] bg-[#FFF3E9] dark:bg-[#312015]'
                      : 'border-[#E5E8ED] dark:border-[#262E3D] bg-[#F9FAFB] dark:bg-[#1C222D] hover:border-[#CFD5DF] dark:hover:border-[#39455A]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#697386] dark:text-[#A6B0C2] truncate">
                      <span className={cn('w-2 h-2 rounded-full shrink-0', accent.dot)} />
                      <span className="truncate">{stage}</span>
                    </span>
                    <span className="text-xs font-display font-semibold text-[#64748B] tabular-nums shrink-0">{pct}%</span>
                  </div>
                  <div className="font-display text-2xl font-bold tabular-nums text-[#252A34] dark:text-[#F1F4F9]">
                    {count}
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#E5E8ED] dark:bg-[#262E3D] overflow-hidden">
                    <div className={cn('h-full rounded-full transition-all', accent.bar)} style={{ width: `${pct}%` }} />
                  </div>
                </button>
                {idx < STAGES.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-[#9299A5] hidden xl:block shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* PR Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-8 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A] space-y-0.5">
            <h2 className="text-[15px] font-semibold">Review &amp; Cycle Time by Repository (Hours)</h2>
            <p className="text-xs text-[#697386] dark:text-[#9299A5]">Average review wait vs total pull request age per service</p>
          </div>
          <NexusBarChart
            data={repoChartData}
            xKey="repo"
            height={255}
            unit="h"
            series={[
              { dataKey: 'avgReviewHours', name: 'Avg Review Wait', color: CHART_COLORS.orange },
              { dataKey: 'avgAgeHours', name: 'Avg PR Age', color: CHART_COLORS.charcoal },
            ]}
          />
        </Card>

        <Card className="lg:col-span-4 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-[#EAEDF2] dark:border-[#242C3A] space-y-0.5">
            <h2 className="text-[15px] font-semibold">PR Stage Breakdown</h2>
            <p className="text-xs text-[#697386] dark:text-[#9299A5]">Proportion of open, reviewed, and merged PRs</p>
          </div>
          <NexusDonutChart data={statusSlices} height={255} centerLabel="Pull Requests" />
        </Card>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search PR ID, title, or author..."
          className="flex-1"
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            aria-label="Repository filter"
            value={repoFilter}
            onChange={(e) => setRepoFilter(e.target.value)}
            options={[{ value: 'all', label: 'All Repositories' }, ...repos.map((r) => ({ value: r, label: r.split('/')[1] }))]}
          />
          <Select
            aria-label="Status filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[{ value: 'all', label: 'All Statuses' }, ...STAGES.map((s) => ({ value: s, label: s }))]}
          />
          <Select
            aria-label="Author filter"
            value={authorFilter}
            onChange={(e) => setAuthorFilter(e.target.value)}
            options={[{ value: 'all', label: 'All Authors' }, ...authors.map((a) => ({ value: a, label: a }))]}
          />
          <Select
            aria-label="Date window filter"
            value={dateWindow}
            onChange={(e) => setDateWindow(e.target.value)}
            options={[
              { value: 'all', label: 'Any Age' },
              { value: '48h', label: 'Created ≤ 48h' },
            ]}
          />
        </div>
      </div>

      {/* PR Table */}
      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(r) => r.id}
        onRowClick={(r) => setSelectedPr(r)}
        pageSize={8}
      />

      {/* PR Detail Drawer */}
      <Drawer
        open={Boolean(selectedPr)}
        onClose={closeDrawer}
        title={selectedPr ? `${selectedPr.id} · ${selectedPr.title}` : ''}
        subtitle={selectedPr?.repository}
      >
        {selectedPr && (
          <div className="space-y-5 text-xs">
            <div className="flex items-center gap-2">
              <StatusBadge label={selectedPr.status} tone={getToneForValue(selectedPr.status)} />
              <span className="font-display font-medium text-[#64748B]">
                +{selectedPr.additions} / -{selectedPr.deletions} lines
              </span>
            </div>

            <p className="text-[13px] text-[#252A34] dark:text-[#E2E8F0] leading-relaxed">
              {selectedPr.description}
            </p>

            <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-[#F9FAFB] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D]">
              <div>
                <span className="text-[#9299A5] block">Author</span>
                <span className="font-semibold">{selectedPr.author}</span>
              </div>
              <div>
                <span className="text-[#9299A5] block">Assigned Reviewer</span>
                <span className="font-semibold">{selectedPr.reviewer}</span>
              </div>
              <div>
                <span className="text-[#9299A5] block">Created</span>
                <span className="font-semibold">{formatDateTime(selectedPr.createdAt)}</span>
              </div>
              <div>
                <span className="text-[#9299A5] block">Last Updated</span>
                <span className="font-semibold">{formatDateTime(selectedPr.updatedAt)}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9299A5]">
                Demo Activity Timeline
              </h3>
              <div className="space-y-2.5">
                {selectedPr.events.map((ev) => (
                  <div key={ev.id} className="p-3 rounded-lg border border-[#E5E8ED] dark:border-[#262E3D] flex items-start gap-3">
                    <GitPullRequest className="w-4 h-4 text-[#E87524] mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-medium text-[#252A34] dark:text-[#F1F4F9]">{ev.action}</div>
                      <div className="text-[#9299A5] mt-0.5">
                        {ev.actor} · {formatDateTime(ev.timestamp)}
                      </div>
                    </div>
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
