export type ProjectStatus = 'Active' | 'At Risk' | 'Completed' | 'On Hold';
export type ProjectPriority = 'Critical' | 'High' | 'Medium' | 'Low';
export type ProjectHealth = 'Healthy' | 'Needs Attention' | 'Critical';

export type ProjectSourceType = 'manual' | 'github' | 'local';

export interface ImportedSourceFile {
  path: string;
  type: 'file' | 'dir';
  size?: number;
  extension?: string;
  preview?: string;
}

export interface GitRepoSummary {
  id: number;
  name: string;
  fullName: string;
  owner: string;
  description: string;
  htmlUrl: string;
  defaultBranch: string;
  language: string;
  stargazersCount: number;
  private: boolean;
  updatedAt: string;
}

export interface GitNamespace {
  id: string;
  login: string;
  type: 'user' | 'org';
  avatarUrl?: string;
  repos: GitRepoSummary[];
  connectedAt: string;
}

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
  sourceType?: ProjectSourceType;
  importedUrl?: string;
  defaultBranch?: string;
  primaryLanguage?: string;
  sourceFileCount?: number;
  sourceFiles?: ImportedSourceFile[];
}
