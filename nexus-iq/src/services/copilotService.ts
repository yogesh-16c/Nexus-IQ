import { SEED_COPILOT_CONVERSATIONS } from '@/src/data/demoData';
import { STORAGE_KEYS } from '@/src/lib/constants';
import { safeJsonParse } from '@/src/lib/utils';
import { CopilotConversation, CopilotMessage } from '@/src/types/report';
import { engineeringService } from './engineeringService';
import { projectService } from './projectService';

export interface CopilotContextFilter {
  projectId: string;
  dateRange: string;
  source: string;
}

export const copilotService = {
  getConversations(): CopilotConversation[] {
    const stored = safeJsonParse<CopilotConversation[] | null>(
      localStorage.getItem(STORAGE_KEYS.COPILOT_CONVERSATIONS),
      null
    );
    if (stored && Array.isArray(stored) && stored.length > 0) {
      return stored;
    }
    localStorage.setItem(STORAGE_KEYS.COPILOT_CONVERSATIONS, JSON.stringify(SEED_COPILOT_CONVERSATIONS));
    return SEED_COPILOT_CONVERSATIONS;
  },

  saveConversations(convs: CopilotConversation[]): CopilotConversation[] {
    localStorage.setItem(STORAGE_KEYS.COPILOT_CONVERSATIONS, JSON.stringify(convs));
    return convs;
  },

  createConversation(title = 'New Engineering Inquiry'): CopilotConversation {
    const now = new Date().toISOString();
    const conv: CopilotConversation = {
      id: `conv-${Date.now()}`,
      title,
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    const all = copilotService.getConversations();
    copilotService.saveConversations([conv, ...all]);
    return conv;
  },

  renameConversation(id: string, title: string): CopilotConversation[] {
    const convs = copilotService.getConversations().map((c) =>
      c.id === id ? { ...c, title: title.trim() || c.title, updatedAt: new Date().toISOString() } : c
    );
    return copilotService.saveConversations(convs);
  },

  deleteConversation(id: string): CopilotConversation[] {
    const convs = copilotService.getConversations().filter((c) => c.id !== id);
    return copilotService.saveConversations(convs);
  },

  clearConversationMessages(id: string): CopilotConversation[] {
    const convs = copilotService.getConversations().map((c) =>
      c.id === id ? { ...c, messages: [], updatedAt: new Date().toISOString() } : c
    );
    return copilotService.saveConversations(convs);
  },

  generateSimulatedResponse(prompt: string, filter: CopilotContextFilter): CopilotMessage {
    const q = prompt.toLowerCase();
    const projects = projectService.getAll();
    const risks = engineeringService.getRisks();
    const prs = engineeringService.getPullRequests(filter.projectId);
    const builds = engineeringService.getBuilds(filter.projectId);
    const quality = engineeringService.getQualityMetrics(filter.projectId);
    const selectedProject = projects.find((p) => p.id === filter.projectId);
    const scopeLabel = selectedProject ? selectedProject.name : 'all connected projects';

    const openRisks = risks.filter((r) => r.status !== 'Resolved');
    const failedBuilds = builds.filter((b) => b.status === 'Failed');
    const pendingPrs = prs.filter((p) => p.status === 'Review Pending' || p.status === 'Open');

    if (q.includes('health') || q.includes('summarize') || q.includes('overview')) {
      return {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        timestamp: new Date().toISOString(),
        isSimulatedNotice: true,
        content: `Simulated briefing for ${scopeLabel} (${filter.dateRange}, source: ${filter.source}): Delivery output remains steady, while PR review queuing and Telemetry Ingestion CI failures represent the primary drag on overall engineering health.`,
        metrics: [
          { label: 'Active Projects', value: `${projects.filter((p) => p.status !== 'Completed').length}`, trend: `${projects.filter((p) => p.status === 'At Risk').length} at risk` },
          { label: 'Open / Pending PRs', value: `${pendingPrs.length}`, trend: '16.8h avg cycle' },
          { label: 'Open Risks', value: `${openRisks.length}`, trend: `${openRisks.filter((r) => r.severity === 'Critical').length} critical` },
          { label: 'Failed Builds', value: `${failedBuilds.length}`, trend: `${builds.length} total runs` },
        ],
        evidence: [
          { label: 'Highest-risk project', value: 'Telemetry Ingestion Pipeline (TIP)', source: 'Risk Center' },
          { label: 'Strongest delivery cadence', value: 'Checkout Experience v3 (92% sprint completion)', source: 'Jira' },
        ],
        affectedProject: selectedProject
          ? { id: selectedProject.id, name: selectedProject.name }
          : { id: 'proj-data-pipeline', name: 'Telemetry Ingestion Pipeline' },
        recommendations: [
          'Unblock Jenkins integration testcontainer timeouts on telemetry-ingestion-ci.',
          'Prioritize senior review on PR #421 and PR #420.',
        ],
        targetLink: { label: 'View Engineering Overview', to: '/dashboard' },
      };
    }

    if (q.includes('risk') || q.includes('danger') || q.includes('blocker')) {
      const topRisk = openRisks[0];
      return {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        timestamp: new Date().toISOString(),
        isSimulatedNotice: true,
        content: `There are currently ${openRisks.length} active engineering risks across the demonstration dataset (${openRisks.filter((r) => r.severity === 'Critical').length} Critical, ${openRisks.filter((r) => r.severity === 'High').length} High). Telemetry Ingestion Pipeline and Core Payments API carry the highest combined delivery and CI exposure.`,
        metrics: [
          { label: 'Critical Risks', value: `${openRisks.filter((r) => r.severity === 'Critical').length}` },
          { label: 'High Risks', value: `${openRisks.filter((r) => r.severity === 'High').length}` },
          { label: 'Resolved Risks', value: `${risks.filter((r) => r.status === 'Resolved').length}` },
        ],
        evidence: topRisk
          ? topRisk.evidence.map((ev, idx) => ({
              label: `Evidence #${idx + 1}`,
              value: ev,
              source: 'Risk Center' as const,
            }))
          : [],
        affectedProject: { id: 'proj-data-pipeline', name: 'Telemetry Ingestion Pipeline' },
        recommendations: [
          'Review RSK-101 mitigation plan and allocate high-memory Jenkins agents.',
          'Confirm Sprint 48 blocker CPA-318 owner sign-off today.',
        ],
        targetLink: { label: 'Open Risk Center', to: '/risks' },
      };
    }

    if (q.includes('pr') || q.includes('pull request') || q.includes('review') || q.includes('delay') || q.includes('bottleneck')) {
      const avgReview = pendingPrs.length
        ? (pendingPrs.reduce((acc, pr) => acc + pr.reviewTimeHours, 0) / pendingPrs.length).toFixed(1)
        : '8.2';
      return {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        timestamp: new Date().toISOString(),
        isSimulatedNotice: true,
        content: `PR review delays in ${scopeLabel} stem from two measurable factors: concentrated reviewer load in Core Platform and blocked CI integration checks preventing approval on Data & Telemetry pull requests.`,
        metrics: [
          { label: 'Open & Pending PRs', value: `${pendingPrs.length}` },
          { label: 'Pending Avg Review Wait', value: `${avgReview}h` },
          { label: 'Merged PRs', value: `${prs.filter((p) => p.status === 'Merged').length}` },
        ],
        evidence: [
          { label: 'Aged PR #420', value: '67h open in telemetry-ingestion', source: 'GitHub' },
          { label: 'Aged PR #421', value: '46h open in core-payments-api', source: 'GitHub' },
        ],
        affectedProject: { id: 'proj-core-api', name: 'Core Payments API' },
        recommendations: [
          'Distribute initial reviews across 4 engineers in Core Platform.',
          'Split >300 LOC pull requests into incremental stacked PRs.',
        ],
        targetLink: { label: 'Open Pull Request Intelligence', to: '/pull-requests' },
      };
    }

    if (q.includes('ci') || q.includes('cd') || q.includes('build') || q.includes('pipeline') || q.includes('jenkins')) {
      const successCount = builds.filter((b) => b.status === 'Success').length;
      const rate = builds.length ? ((successCount / builds.length) * 100).toFixed(1) : '0.0';
      return {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        timestamp: new Date().toISOString(),
        isSimulatedNotice: true,
        content: `CI/CD telemetry for ${scopeLabel} shows ${successCount} successful runs and ${failedBuilds.length} failed builds (${rate}% pass rate). All production deployment pipelines remain green; failures are isolated to the telemetry-ingestion-ci integration contract stage.`,
        metrics: [
          { label: 'Build Success Rate', value: `${rate}%` },
          { label: 'Failed Builds', value: `${failedBuilds.length}` },
          { label: 'Avg Duration', value: '3m 13s' },
        ],
        evidence: [
          { label: 'Failing Pipeline', value: 'telemetry-ingestion-ci (#1086, #1091, #1093)', source: 'Jenkins' },
          { label: 'Root Symptom', value: 'Kafka testcontainer startup timeout on ci-agent-07', source: 'Jenkins' },
        ],
        affectedProject: { id: 'proj-data-pipeline', name: 'Telemetry Ingestion Pipeline' },
        recommendations: [
          'Inspect stage logs on build #1093 and isolate testcontainer memory limits.',
          'Apply runner sharding pattern used in release-gate-svc-ci.',
        ],
        targetLink: { label: 'Open CI/CD Intelligence', to: '/cicd' },
      };
    }

    if (q.includes('compare') || q.includes('project') || q.includes('delivery') || q.includes('quality') || q.includes('coverage')) {
      const avgCov = quality.length
        ? (quality.reduce((acc, m) => acc + m.coverage, 0) / quality.length).toFixed(1)
        : '82.0';
      return {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        timestamp: new Date().toISOString(),
        isSimulatedNotice: true,
        content: `Comparing delivery and quality across ${projects.length} projects: Checkout Experience v3 and Enterprise SSO lead in delivery velocity and code quality (88.2% and 91.4% coverage), whereas Telemetry Ingestion Pipeline trails with 71.4% coverage and a failed quality gate.`,
        metrics: [
          { label: 'Portfolio Avg Coverage', value: `${avgCov}%` },
          { label: 'Quality Gates Passed', value: `${quality.filter((m) => m.qualityGate === 'Passed').length} / ${quality.length}` },
          { label: 'Top Velocity Team', value: 'Commerce (31/wk)' },
        ],
        evidence: [
          { label: 'Highest Coverage', value: 'Unified UI Foundation (93.1%)', source: 'SonarQube' },
          { label: 'Lowest Coverage', value: 'Telemetry Ingestion (71.4%, Gate Failed)', source: 'SonarQube' },
        ],
        affectedProject: { id: 'proj-checkout-v3', name: 'Checkout Experience v3' },
        recommendations: [
          'Standardize Checkout v3 PR batch sizing across Core Platform.',
          'Allocate sprint capacity for Telemetry Ingestion coverage remediation.',
        ],
        targetLink: { label: 'Compare Delivery Intelligence', to: '/delivery' },
      };
    }

    return {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      timestamp: new Date().toISOString(),
      isSimulatedNotice: true,
      content: `This simulated Copilot workspace does not have enough matching context in the local demonstration dataset to answer "${prompt.trim()}" precisely. Try asking about organization engineering health, delivery risks, PR review delays, CI/CD build stability, or project delivery comparisons.`,
      recommendations: [
        'Use one of the suggested prompts below to explore correlated GitHub, Jira, SonarQube, and Jenkins data.',
      ],
      targetLink: { label: 'Explore Engineering Overview', to: '/dashboard' },
    };
  },
};
