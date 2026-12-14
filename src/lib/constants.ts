export const STORAGE_KEYS = {
  AUTH_SESSION: 'nexusiq_auth_session_v1',
  WORKSPACE: 'nexusiq_workspace_v1',
  PROJECTS: 'nexusiq_projects_v1',
  INTEGRATIONS: 'nexusiq_integrations_v1',
  RISKS: 'nexusiq_risks_v1',
  REPORTS: 'nexusiq_reports_v1',
  COPILOT_CONVERSATIONS: 'nexusiq_copilot_v1',
  NOTIFICATIONS: 'nexusiq_notifications_v1',
  PREFERENCES: 'nexusiq_preferences_v1',
  THEME: 'nexusiq_theme_v1',
} as const;

export const DATE_RANGE_OPTIONS = [
  { value: '7d', label: 'Last 7 days' },
  { value: '14d', label: 'Last 14 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
] as const;

export type DateRangeValue = (typeof DATE_RANGE_OPTIONS)[number]['value'];

export const CHART_COLORS = {
  orange: '#E87524',
  charcoal: '#20242D',
  slate: '#697386',
  success: '#159B68',
  warning: '#D99A24',
  danger: '#D9534F',
  info: '#3985D6',
  muted: '#9299A5',
} as const;
