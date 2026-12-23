export type ReportCategory =
  | 'Engineering Performance'
  | 'Delivery Performance'
  | 'Sprint Health'
  | 'Pull Request Analytics'
  | 'Code Quality'
  | 'CI/CD Health'
  | 'Risk Assessment';

export type ReportStatus = 'Published' | 'Draft' | 'Scheduled (Demo)';

export interface Report {
  id: string;
  name: string;
  category: ReportCategory;
  projectId: string;
  projectName: string;
  createdAt: string;
  period: string;
  owner: string;
  status: ReportStatus;
  summary: string;
  kpis: Array<{ label: string; value: string; delta: string }>;
  observations: string[];
  recommendations: string[];
}

export interface CopilotEvidence {
  label: string;
  value: string;
  source: 'GitHub' | 'Jira' | 'SonarQube' | 'Jenkins' | 'Risk Center';
}

export interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  metrics?: Array<{ label: string; value: string; trend?: string }>;
  evidence?: CopilotEvidence[];
  affectedProject?: { id: string; name: string };
  recommendations?: string[];
  targetLink?: { label: string; to: string };
  isSimulatedNotice?: boolean;
}

export interface CopilotConversation {
  id: string;
  title: string;
  messages: CopilotMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  category: 'Risk' | 'CI/CD' | 'Pull Request' | 'Sprint';
  timestamp: string;
  read: boolean;
  link: string;
}
