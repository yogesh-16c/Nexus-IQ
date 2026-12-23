import { SEED_REPORTS } from '@/src/data/reports';
import { STORAGE_KEYS } from '@/src/lib/constants';
import { safeJsonParse } from '@/src/lib/utils';
import { Report, ReportCategory } from '@/src/types/report';

export interface CreateReportInput {
  name: string;
  category: ReportCategory;
  projectId: string;
  projectName: string;
  period: string;
  owner: string;
}

export const reportService = {
  getAll(): Report[] {
    const stored = safeJsonParse<Report[] | null>(localStorage.getItem(STORAGE_KEYS.REPORTS), null);
    if (stored && Array.isArray(stored) && stored.length > 0) {
      return stored;
    }
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(SEED_REPORTS));
    return SEED_REPORTS;
  },

  saveAll(reports: Report[]): Report[] {
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
    return reports;
  },

  getById(id: string): Report | undefined {
    return reportService.getAll().find((r) => r.id === id);
  },

  create(input: CreateReportInput): Report[] {
    const reports = reportService.getAll();
    const newReport: Report = {
      id: `rep-${Date.now()}`,
      name: input.name.trim(),
      category: input.category,
      projectId: input.projectId,
      projectName: input.projectName,
      createdAt: new Date().toISOString(),
      period: input.period,
      owner: input.owner,
      status: 'Published',
      summary: `Generated ${input.category.toLowerCase()} snapshot for ${input.projectName} covering ${input.period} using NexusIQ demonstration metrics.`,
      kpis: [
        { label: 'Delivery Throughput', value: '64 items', delta: '+8.4% vs prior period' },
        { label: 'PR Cycle Time', value: '16.8h', delta: '+2.6h review wait' },
        { label: 'Build Success Rate', value: '66.7%', delta: '3 CI failures logged' },
        { label: 'Code Coverage', value: '81.4%', delta: '+0.6% MoM' },
      ],
      observations: [
        `Correlated GitHub, Jira, SonarQube, and Jenkins signals for ${input.projectName}.`,
        'Review turnaround remains the primary lever for reducing end-to-end lead time.',
      ],
      recommendations: [
        'Balance peer review assignments across active team contributors.',
        'Monitor Jenkins pipeline stability and SonarQube quality gate thresholds weekly.',
      ],
    };
    return reportService.saveAll([newReport, ...reports]);
  },

  rename(id: string, name: string): Report[] {
    const reports = reportService.getAll().map((r) => (r.id === id ? { ...r, name: name.trim() || r.name } : r));
    return reportService.saveAll(reports);
  },

  duplicate(id: string): Report[] {
    const reports = reportService.getAll();
    const target = reports.find((r) => r.id === id);
    if (!target) return reports;
    const copy: Report = {
      ...target,
      id: `rep-${Date.now()}`,
      name: `${target.name} (Copy)`,
      createdAt: new Date().toISOString(),
      status: 'Draft',
    };
    return reportService.saveAll([copy, ...reports]);
  },

  remove(id: string): Report[] {
    const reports = reportService.getAll().filter((r) => r.id !== id);
    return reportService.saveAll(reports);
  },
};
