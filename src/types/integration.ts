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

export interface Integration {
  id: string;
  provider: IntegrationProvider;
  name: string;
  description: string;
  status: IntegrationConnectionStatus;
  displayName: string;
  connectedAt: string | null;
  lastSyncAt: string | null;
  settings: {
    organization?: string;
    workspace?: string;
    repositories?: string;
    projectKeys?: string;
    serverUrl?: string;
    defaultBranch?: string;
    qualityGatePolicy?: string;
    pipelineFilter?: string;
  };
  syncHistory: SyncHistoryItem[];
}
