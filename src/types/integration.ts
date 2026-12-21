export type IntegrationProvider = 'github' | 'jira' | 'sonarqube' | 'jenkins';
export type IntegrationConnectionStatus = 'Connected' | 'Disconnected' | 'Sync Error';

export interface SyncHistoryItem {
  id: string;
  timestamp: string;
  status: 'Success' | 'Warning' | 'Failed';
  recordsProcessed: number;
  durationSec: number;
  summary: string;
}

export interface IntegrationSettings {
  organization?: string;
  repositories?: string;
  baseApiUrl?: string;
  serverUrl?: string;
  accountEmail?: string;
  projectKeys?: string;
  username?: string;
  jobNames?: string;
  tokenConfigured?: boolean;
  // Optional legacy keys kept for backward compatibility with existing stored configs
  workspace?: string;
  defaultBranch?: string;
  qualityGatePolicy?: string;
  pipelineFilter?: string;
}

export interface Integration {
  id: string;
  provider: IntegrationProvider;
  name: string;
  description: string;
  status: IntegrationConnectionStatus;
  displayName: string;
  connectedAt: string | null;
  lastSyncAt: string | null;
  settings: IntegrationSettings;
  syncHistory: SyncHistoryItem[];
}

export interface ConnectionTestResult {
  ok: boolean;
  status: 'success' | 'warning' | 'error';
  title: string;
  detail: string;
  checkedAt: string;
}
