export type ProjectStatus = 'Active' | 'At Risk' | 'Completed' | 'On Hold';
export type ProjectPriority = 'Critical' | 'High' | 'Medium' | 'Low';
export type ProjectHealth = 'Healthy' | 'Needs Attention' | 'Critical';

export interface Project {
  id: string;
  name: string;
  key: string;
  description: string;
  owner: string;
  teamId: string;
  repository: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number;
  health: ProjectHealth;
  startDate: string;
  targetDate: string;
  updatedAt: string;
}
