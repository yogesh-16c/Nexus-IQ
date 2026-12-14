import { SEED_PROJECTS } from '@/src/data/projects';
import { STORAGE_KEYS } from '@/src/lib/constants';
import { safeJsonParse } from '@/src/lib/utils';
import { Project, ProjectPriority, ProjectStatus } from '@/src/types/project';

export interface CreateProjectInput {
  name: string;
  key: string;
  description: string;
  owner: string;
  teamId: string;
  startDate: string;
  targetDate: string;
  priority: ProjectPriority;
}

export const projectService = {
  getAll(): Project[] {
    const stored = safeJsonParse<Project[] | null>(localStorage.getItem(STORAGE_KEYS.PROJECTS), null);
    if (stored && Array.isArray(stored) && stored.length > 0) {
      return stored;
    }
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(SEED_PROJECTS));
    return SEED_PROJECTS;
  },

  saveAll(projects: Project[]): Project[] {
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
    return projects;
  },

  getById(id: string): Project | undefined {
    return projectService.getAll().find((p) => p.id === id);
  },

  create(input: CreateProjectInput): Project[] {
    const projects = projectService.getAll();
    const slug = input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      name: input.name.trim(),
      key: input.key.trim().toUpperCase(),
      description: input.description.trim(),
      owner: input.owner.trim(),
      teamId: input.teamId,
      repository: `nexusiq-org/${slug || 'service'}`,
      status: 'Active',
      priority: input.priority,
      progress: 12,
      health: 'Healthy',
      startDate: input.startDate,
      targetDate: input.targetDate,
      updatedAt: new Date().toISOString(),
    };
    return projectService.saveAll([newProject, ...projects]);
  },

  update(id: string, patch: Partial<Project>): Project[] {
    const projects = projectService.getAll().map((p) =>
      p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
    );
    return projectService.saveAll(projects);
  },

  updateStatus(id: string, status: ProjectStatus): Project[] {
    const health = status === 'At Risk' ? 'Needs Attention' : 'Healthy';
    return projectService.update(id, { status, health, progress: status === 'Completed' ? 100 : undefined });
  },

  remove(id: string): Project[] {
    const projects = projectService.getAll().filter((p) => p.id !== id);
    return projectService.saveAll(projects);
  },
};
