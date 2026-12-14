export interface TeamMember {
  id: string;
  name: string;
  role: string;
  focusArea: string;
  avatarInitials: string;
}

export interface Team {
  id: string;
  name: string;
  description: string;
  manager: string;
  members: TeamMember[];
  projectIds: string[];
  openWorkItems: number;
  weeklyThroughput: number;
  avgReviewHours: number;
  sprintCompletionRate: number;
  deliveryHealth: 'Healthy' | 'Watch' | 'At Risk';
  status: 'Active' | 'Scaling';
  recentActivity: Array<{ id: string; text: string; timestamp: string }>;
}
