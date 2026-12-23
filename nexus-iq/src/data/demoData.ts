import { User, UserPreferences, Workspace } from '@/src/types/auth';
import { AppNotification, CopilotConversation } from '@/src/types/report';

export const DEMO_USER: User = {
  id: 'usr-elena-vance',
  name: 'Elena Vance',
  email: 'elena.vance@nexusiq.io',
  role: 'VP of Platform Engineering',
  avatar: 'EV',
};

export const SEED_WORKSPACES: Workspace[] = [
  {
    id: 'ws-core-eng',
    name: 'NexusIQ Core Engineering',
    description: 'Primary production engineering organization spanning Platform, Commerce, Data, and Security.',
    timezone: 'America/Los_Angeles',
    defaultProjectId: 'all',
  },
  {
    id: 'ws-cloud-infra',
    name: 'Cloud Infrastructure & SRE',
    description: 'Dedicated operational workspace for CI/CD release gates, observability, and platform reliability.',
    timezone: 'UTC',
    defaultProjectId: 'proj-telemetry-edge',
  },
];

export const DEFAULT_PREFERENCES: UserPreferences = {
  riskAlerts: true,
  buildFailures: true,
  sprintUpdates: true,
  weeklyReports: false,
  copilotSuggestions: true,
  compactDensity: false,
  defaultDateRange: '30d',
};

export const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Repeated Jenkins build failures detected',
    description: 'telemetry-ingestion-ci failed on build #1093 (Integration Contract Suite timeout).',
    category: 'CI/CD',
    timestamp: '2026-12-09T08:49:00Z',
    read: false,
    link: '/cicd',
  },
  {
    id: 'notif-2',
    title: 'Critical risk flagged in Core Payments API',
    description: 'Sprint 48 blocker CPA-318 is awaiting PR #421 review sign-off (>46h age).',
    category: 'Risk',
    timestamp: '2026-12-09T07:30:00Z',
    read: false,
    link: '/risks',
  },
  {
    id: 'notif-3',
    title: 'PR #419 approved in Checkout Experience v3',
    description: 'Arjun Mehta approved localized VAT breakdown summary for merge.',
    category: 'Pull Request',
    timestamp: '2026-12-08T14:35:00Z',
    read: true,
    link: '/pull-requests',
  },
  {
    id: 'notif-4',
    title: 'Sprint 48 reached 72% completion',
    description: '49 of 68 story points completed with 5 days remaining in sprint.',
    category: 'Sprint',
    timestamp: '2026-12-08T09:00:00Z',
    read: true,
    link: '/sprints',
  },
];

export const SEED_COPILOT_CONVERSATIONS: CopilotConversation[] = [
  {
    id: 'conv-org-health',
    title: 'Organization Delivery & Risk Briefing',
    createdAt: '2026-12-09T08:30:00Z',
    updatedAt: '2026-12-09T08:31:00Z',
    messages: [
      {
        id: 'msg-1',
        role: 'user',
        content: 'Summarize the engineering health of our organization.',
        timestamp: '2026-12-09T08:30:00Z',
      },
      {
        id: 'msg-2',
        role: 'assistant',
        content:
          'Overall delivery velocity across NexusIQ Core Engineering remains strong at 34 weekly deployments (+9.7%), but two localized bottlenecks are pulling the composite Engineering Health Score down to 82/100: PR review wait times in Core Payments API and repeated CI integration failures in Telemetry Ingestion Pipeline.',
        timestamp: '2026-12-09T08:30:12Z',
        isSimulatedNotice: true,
        metrics: [
          { label: 'Engineering Health Score', value: '82 / 100', trend: '-2 pts vs prior 30d' },
          { label: 'Deployment Frequency', value: '34 / wk', trend: '+9.7%' },
          { label: 'Avg PR Cycle Time', value: '16.8h', trend: '+18% slower' },
          { label: 'CI Build Success Rate', value: '66.7%', trend: '3 failed runs in TIP' },
        ],
        evidence: [
          { label: '3 PRs waiting >36h in Review Pending', value: 'PR-421, PR-420, PR-415', source: 'GitHub' },
          { label: '2 Critical Risks Open', value: 'RSK-101, RSK-102', source: 'Risk Center' },
          { label: 'Quality Gate Failed', value: 'Telemetry Ingestion (71.4% coverage)', source: 'SonarQube' },
        ],
        affectedProject: { id: 'proj-data-pipeline', name: 'Telemetry Ingestion Pipeline' },
        recommendations: [
          'Assign dedicated high-memory Jenkins agents to telemetry-ingestion-ci to unblock PR #415 and PR #420.',
          'Complete senior review on PR #421 to unblock Sprint 48 story CPA-318.',
        ],
        targetLink: { label: 'Open Engineering Risk Center', to: '/risks' },
      },
    ],
  },
  {
    id: 'conv-pr-delays',
    title: 'PR Review Bottleneck Analysis',
    createdAt: '2026-12-08T15:10:00Z',
    updatedAt: '2026-12-08T15:11:00Z',
    messages: [
      {
        id: 'msg-3',
        role: 'user',
        content: 'What is causing our PR review delays?',
        timestamp: '2026-12-08T15:10:00Z',
      },
      {
        id: 'msg-4',
        role: 'assistant',
        content:
          'PR cycle time rose to 16.8h primarily due to reviewer concentration in Core Platform (68% of reviews assigned to 2 engineers) and failing integration CI checks blocking sign-off in Data & Telemetry.',
        timestamp: '2026-12-08T15:10:08Z',
        isSimulatedNotice: true,
        metrics: [
          { label: 'Review Pending PRs', value: '3 PRs', trend: 'Avg age 51.7h' },
          { label: 'Core Platform Avg Review', value: '14.6h', trend: '+6.2h vs target' },
          { label: 'Commerce Avg Review', value: '5.2h', trend: 'Within 8h SLA' },
        ],
        evidence: [
          { label: 'Longest waiting PR', value: 'PR #420 (67h age, 24.0h review wait)', source: 'GitHub' },
          { label: 'Blocked Sprint Dependency', value: 'CPA-318 linked to PR #421', source: 'Jira' },
        ],
        affectedProject: { id: 'proj-core-api', name: 'Core Payments API' },
        recommendations: [
          'Expand CODEOWNERS reviewer pool in core-payments-api from 2 to 4 reviewers.',
          'Adopt <250 LOC PR size guidelines modeled on Checkout Experience v3.',
        ],
        targetLink: { label: 'Inspect Pull Request Queue', to: '/pull-requests' },
      },
    ],
  },
];
