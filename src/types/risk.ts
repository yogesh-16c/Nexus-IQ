export type RiskCategory =
  | 'Delivery Risk'
  | 'Code Quality Risk'
  | 'CI/CD Risk'
  | 'Sprint Risk'
  | 'Dependency Risk'
  | 'Operational Risk';

export type RiskSeverity = 'Critical' | 'High' | 'Medium' | 'Low';
export type RiskStatus = 'Open' | 'Mitigating' | 'Monitoring' | 'Resolved';

export interface RiskStatusHistory {
  status: RiskStatus;
  changedBy: string;
  timestamp: string;
  note: string;
}

export interface Risk {
  id: string;
  title: string;
  description: string;
  category: RiskCategory;
  severity: RiskSeverity;
  impact: 'High' | 'Medium' | 'Low';
  probability: 'High' | 'Medium' | 'Low';
  projectId: string;
  owner: string;
  status: RiskStatus;
  detectedDate: string;
  evidence: string[];
  mitigation: string;
  history: RiskStatusHistory[];
}
