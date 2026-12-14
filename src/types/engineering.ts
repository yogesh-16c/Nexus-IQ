export type PullRequestStatus = 'Open' | 'Review Pending' | 'Approved' | 'Merged';

export interface PullRequestEvent {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
}

export interface PullRequest {
  id: string;
  number: number;
  title: string;
  description: string;
  projectId: string;
  repository: string;
  author: string;
  reviewer: string;
  status: PullRequestStatus;
  createdAt: string;
  updatedAt: string;
  ageHours: number;
  reviewTimeHours: number;
  additions: number;
  deletions: number;
  events: PullRequestEvent[];
}

export type SprintStatus = 'Active' | 'Completed' | 'Planned';
export type IssuePriority = 'Critical' | 'High' | 'Medium' | 'Low';
export type IssueStatus = 'Done' | 'In Progress' | 'In Review' | 'Blocked' | 'To Do';

export interface SprintIssue {
  key: string;
  summary: string;
  assignee: string;
  priority: IssuePriority;
  status: IssueStatus;
  storyPoints: number;
  dueDate: string;
  type: 'Story' | 'Bug' | 'Task' | 'Tech Debt';
}

export interface Sprint {
  id: string;
  name: string;
  projectId: string;
  startDate: string;
  endDate: string;
  plannedPoints: number;
  completedPoints: number;
  scopeAddedPoints: number;
  carryoverItems: number;
  blockedItems: number;
  status: SprintStatus;
  burndown: Array<{ day: string; ideal: number; actual: number }>;
  issues: SprintIssue[];
}

export type BuildStatus = 'Success' | 'Failed' | 'Running' | 'Aborted';

export interface BuildStage {
  name: string;
  status: 'Success' | 'Failed' | 'Skipped';
  durationSec: number;
}

export interface Build {
  id: string;
  buildNumber: number;
  pipeline: string;
  projectId: string;
  repository: string;
  branch: string;
  commitHash: string;
  triggeredBy: string;
  status: BuildStatus;
  durationSec: number;
  startedAt: string;
  stages: BuildStage[];
  logs: string[];
}

export type QualityGateStatus = 'Passed' | 'Warning' | 'Failed';

export interface QualityMetric {
  projectId: string;
  projectName: string;
  repository: string;
  qualityGate: QualityGateStatus;
  coverage: number;
  bugs: number;
  vulnerabilities: number;
  codeSmells: number;
  duplications: number;
  technicalDebtHours: number;
  lastAnalysis: string;
  issuesBySeverity: {
    blocker: number;
    critical: number;
    major: number;
    minor: number;
    info: number;
  };
  remediationFocus: string;
}

export interface DeliveryWeeklyPoint {
  week: string;
  deployments: number;
  leadTimeHours: number;
  cycleTimeHours: number;
  throughput: number;
  changeFailureRate: number;
  mttrHours: number;
}

export interface NexusInsight {
  id: string;
  severity: 'Critical' | 'Warning' | 'Info';
  title: string;
  explanation: string;
  supportingMetric: string;
  affectedProjectId: string;
  affectedProjectName: string;
  suggestedAction: string;
  targetRoute: string;
}
