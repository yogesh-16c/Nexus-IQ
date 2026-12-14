export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

export interface Workspace {
  id: string;
  name: string;
  description: string;
  timezone: string;
  defaultProjectId: string;
}

export interface AuthSession {
  user: User;
  workspaceId: string;
  signedInAt: string;
  mode: 'demo-local';
}

export interface UserPreferences {
  riskAlerts: boolean;
  buildFailures: boolean;
  sprintUpdates: boolean;
  weeklyReports: boolean;
  copilotSuggestions: boolean;
  compactDensity: boolean;
  defaultDateRange: '7d' | '14d' | '30d' | '90d';
}
