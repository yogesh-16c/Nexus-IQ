import {
  DELIVERY_WEEKLY_SERIES,
  SEED_BUILDS,
  SEED_INSIGHTS,
  SEED_QUALITY_METRICS,
} from '@/src/data/engineeringMetrics';
import { SEED_PULL_REQUESTS } from '@/src/data/pullRequests';
import { SEED_RISKS } from '@/src/data/risks';
import { SEED_SPRINTS } from '@/src/data/sprints';
import { SEED_TEAMS } from '@/src/data/teams';
import { DateRangeValue, STORAGE_KEYS } from '@/src/lib/constants';
import { safeJsonParse } from '@/src/lib/utils';
import {
  Build,
  DeliveryWeeklyPoint,
  NexusInsight,
  PullRequest,
  QualityMetric,
  Sprint,
} from '@/src/types/engineering';
import { Risk, RiskStatus } from '@/src/types/risk';
import { Team } from '@/src/types/team';

export const engineeringService = {
  getPullRequests(projectId?: string): PullRequest[] {
    if (!projectId || projectId === 'all') return SEED_PULL_REQUESTS;
    return SEED_PULL_REQUESTS.filter((pr) => pr.projectId === projectId);
  },

  getSprints(): Sprint[] {
    return SEED_SPRINTS;
  },

  getBuilds(projectId?: string): Build[] {
    if (!projectId || projectId === 'all') return SEED_BUILDS;
    return SEED_BUILDS.filter((b) => b.projectId === projectId);
  },

  getQualityMetrics(projectId?: string): QualityMetric[] {
    if (!projectId || projectId === 'all') return SEED_QUALITY_METRICS;
    return SEED_QUALITY_METRICS.filter((q) => q.projectId === projectId);
  },

  getTeams(): Team[] {
    return SEED_TEAMS;
  },

  getTeamById(id: string): Team | undefined {
    return SEED_TEAMS.find((t) => t.id === id);
  },

  getInsights(projectId?: string): NexusInsight[] {
    if (!projectId || projectId === 'all') return SEED_INSIGHTS;
    return SEED_INSIGHTS.filter((i) => i.affectedProjectId === projectId);
  },

  getDeliverySeries(range: DateRangeValue, projectId?: string): DeliveryWeeklyPoint[] {
    const sliceCount = range === '7d' ? 3 : range === '14d' ? 4 : range === '30d' ? 6 : DELIVERY_WEEKLY_SERIES.length;
    const base = DELIVERY_WEEKLY_SERIES.slice(-sliceCount);
    if (!projectId || projectId === 'all') return base;

    // Deterministic per-project scaling factor so filtering updates charts meaningfully
    const hash = projectId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const scale = 0.25 + (hash % 4) * 0.08;
    const leadOffset = ((hash % 5) - 2) * 1.8;

    return base.map((point) => ({
      ...point,
      deployments: Math.max(2, Math.round(point.deployments * scale)),
      throughput: Math.max(5, Math.round(point.throughput * scale)),
      leadTimeHours: Number(Math.max(8, point.leadTimeHours + leadOffset).toFixed(1)),
      cycleTimeHours: Number(Math.max(4, point.cycleTimeHours + leadOffset * 0.5).toFixed(1)),
    }));
  },

  getRisks(): Risk[] {
    const stored = safeJsonParse<Risk[] | null>(localStorage.getItem(STORAGE_KEYS.RISKS), null);
    if (stored && Array.isArray(stored) && stored.length > 0) {
      return stored;
    }
    localStorage.setItem(STORAGE_KEYS.RISKS, JSON.stringify(SEED_RISKS));
    return SEED_RISKS;
  },

  saveRisks(risks: Risk[]): Risk[] {
    localStorage.setItem(STORAGE_KEYS.RISKS, JSON.stringify(risks));
    return risks;
  },

  updateRisk(
    id: string,
    patch: Partial<Pick<Risk, 'owner' | 'status'>>,
    actorName = 'Elena Vance',
    note?: string
  ): Risk[] {
    const risks = engineeringService.getRisks().map((r) => {
      if (r.id !== id) return r;
      const nextStatus: RiskStatus = patch.status ?? r.status;
      const historyEntry =
        patch.status || patch.owner
          ? [
              ...r.history,
              {
                status: nextStatus,
                changedBy: actorName,
                timestamp: new Date().toISOString(),
                note:
                  note ||
                  (patch.status
                    ? `Status updated to ${patch.status}`
                    : `Owner assigned to ${patch.owner}`),
              },
            ]
          : r.history;
      return {
        ...r,
        ...patch,
        history: historyEntry,
      };
    });
    return engineeringService.saveRisks(risks);
  },
};
