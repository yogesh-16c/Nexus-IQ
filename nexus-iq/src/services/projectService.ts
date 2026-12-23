import { SEED_PROJECTS } from '@/src/data/projects';
import { STORAGE_KEYS } from '@/src/lib/constants';
import { safeJsonParse } from '@/src/lib/utils';
import { ImportedSourceFile, Project, ProjectPriority, ProjectSourceType, ProjectStatus } from '@/src/types/project';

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

export interface ImportProjectInput {
  name: string;
  description: string;
  repository: string;
  owner: string;
  teamId: string;
  sourceType: ProjectSourceType;
  importedUrl?: string;
  defaultBranch?: string;
  primaryLanguage?: string;
  sourceFileCount: number;
  sourceFiles: ImportedSourceFile[];
}

function buildProjectKey(name: string, existing: Project[]): string {
  const cleaned = name.replace(/[^a-zA-Z0-9\s-]/g, '').trim();
  const words = cleaned.split(/[\s-_]+/).filter(Boolean);
  let base =
    words.length >= 2
      ? words.slice(0, 3).map((w) => w[0]).join('').toUpperCase()
      : cleaned.replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase();
  if (base.length < 2) base = 'IMP';
  const taken = new Set(existing.map((p) => p.key.toUpperCase()));
  if (!taken.has(base)) return base;
  for (let i = 2; i < 99; i++) {
    const candidate = `${base.slice(0, 3)}${i}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `P${Date.now().toString().slice(-4)}`;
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
      sourceType: 'manual',
    };
    return projectService.saveAll([newProject, ...projects]);
  },

  importProject(input: ImportProjectInput): { projects: Project[]; created: Project } {
    const projects = projectService.getAll();
    const today = new Date();
    const target = new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000);
    const created: Project = {
      id: `proj-${Date.now()}`,
      name: input.name.trim(),
      key: buildProjectKey(input.name, projects),
      description: input.description.trim() || `Imported source files from ${input.repository}.`,
      owner: input.owner.trim() || 'Elena Vance',
      teamId: input.teamId || 'team-platform',
      repository: input.repository,
      status: 'Active',
      priority: 'High',
      progress: 18,
      health: 'Healthy',
      startDate: today.toISOString().slice(0, 10),
      targetDate: target.toISOString().slice(0, 10),
      updatedAt: today.toISOString(),
      sourceType: input.sourceType,
      importedUrl: input.importedUrl,
      defaultBranch: input.defaultBranch || 'main',
      primaryLanguage: input.primaryLanguage || 'TypeScript',
      sourceFileCount: input.sourceFileCount,
      sourceFiles: input.sourceFiles.slice(0, 200),
    };
    const updated = projectService.saveAll([created, ...projects]);
    return { projects: updated, created };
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
