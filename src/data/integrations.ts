import { Integration } from '@/src/types/integration';

export const SEED_INTEGRATIONS: Integration[] = [
  {
    id: 'int-github',
    provider: 'github',
    name: 'GitHub',
    description: 'Source control, repositories, commit cadence, pull requests, and code review telemetry.',
    status: 'Connected',
    displayName: 'nexusiq-org (Enterprise Cloud)',
    connectedAt: '2026-08-12T10:00:00Z',
    lastSyncAt: '2026-12-09T11:24:00Z',
    settings: {
      organization: 'nexusiq-org',
      repositories: 'core-payments-api, checkout-web-v3, telemetry-ingestion, identity-federation, ui-foundation, release-gate-svc',
      defaultBranch: 'main',
    },
    syncHistory: [
      { id: 'gh-1', timestamp: '2026-12-09T11:24:00Z', status: 'Success', recordsProcessed: 184, durationSec: 12, summary: 'Synced 12 pull requests, 96 commits, and 38 review events.' },
      { id: 'gh-2', timestamp: '2026-12-09T05:24:00Z', status: 'Success', recordsProcessed: 142, durationSec: 10, summary: 'Incremental repository branch and review state sync.' },
      { id: 'gh-3', timestamp: '2026-12-08T23:24:00Z', status: 'Success', recordsProcessed: 210, durationSec: 14, summary: 'Full daily PR aging and reviewer turnaround snapshot.' },
    ],
  },
  {
    id: 'int-jira',
    provider: 'jira',
    name: 'Jira',
    description: 'Agile sprint boards, story point velocity, issue cycle time, and blocker tracking.',
    status: 'Connected',
    displayName: 'nexusiq-prod.atlassian.net',
    connectedAt: '2026-08-14T14:30:00Z',
    lastSyncAt: '2026-12-09T11:18:00Z',
    settings: {
      workspace: 'nexusiq-prod.atlassian.net',
      projectKeys: 'CPA, CHK, TIP, SSO, UIF, RGA',
      serverUrl: 'https://nexusiq-prod.atlassian.net',
    },
    syncHistory: [
      { id: 'jr-1', timestamp: '2026-12-09T11:18:00Z', status: 'Success', recordsProcessed: 94, durationSec: 9, summary: 'Synced Sprint 48 active issues, blockers, and transitions.' },
      { id: 'jr-2', timestamp: '2026-12-09T05:18:00Z', status: 'Warning', recordsProcessed: 88, durationSec: 15, summary: '2 custom issue payloads missing story point field (mapped to default).' },
    ],
  },
  {
    id: 'int-sonarqube',
    provider: 'sonarqube',
    name: 'SonarQube',
    description: 'Static analysis, quality gates, unit test coverage, technical debt, and reliability checks.',
    status: 'Connected',
    displayName: 'sonar.internal.nexusiq.io',
    connectedAt: '2026-08-20T09:15:00Z',
    lastSyncAt: '2026-12-09T10:50:00Z',
    settings: {
      serverUrl: 'https://sonar.internal.nexusiq.io',
      projectKeys: 'cpa-service, chk-web, tip-pipeline, sso-fed, uif-lib, rga-svc',
      qualityGatePolicy: 'NexusIQ Enterprise Gate v2',
    },
    syncHistory: [
      { id: 'sq-1', timestamp: '2026-12-09T10:50:00Z', status: 'Success', recordsProcessed: 6, durationSec: 7, summary: 'Refreshed quality gate status and coverage across 6 projects.' },
      { id: 'sq-2', timestamp: '2026-12-08T22:50:00Z', status: 'Success', recordsProcessed: 6, durationSec: 8, summary: 'Nightly static analysis snapshot ingested.' },
    ],
  },
  {
    id: 'int-jenkins',
    provider: 'jenkins',
    name: 'Jenkins',
    description: 'CI/CD pipeline runs, build stability, stage durations, and deployment triggers.',
    status: 'Connected',
    displayName: 'ci.internal.nexusiq.io',
    connectedAt: '2026-08-22T11:45:00Z',
    lastSyncAt: '2026-12-09T11:12:00Z',
    settings: {
      serverUrl: 'https://ci.internal.nexusiq.io',
      pipelineFilter: 'prod-*, *-ci, release-gate-*',
    },
    syncHistory: [
      { id: 'jk-1', timestamp: '2026-12-09T11:12:00Z', status: 'Warning', recordsProcessed: 46, durationSec: 11, summary: 'Ingested 46 build runs; 3 consecutive failures detected on telemetry-ingestion-ci.' },
      { id: 'jk-2', timestamp: '2026-12-09T05:12:00Z', status: 'Success', recordsProcessed: 39, durationSec: 9, summary: 'Synced pipeline stage metrics and artifact deployment tags.' },
    ],
  },
];
