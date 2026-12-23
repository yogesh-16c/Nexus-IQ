import React, { createContext, useContext, useState } from 'react';
import { authService } from '@/src/services/authService';
import { projectService } from '@/src/services/projectService';
import { integrationService } from '@/src/services/integrationService';
import { engineeringService } from '@/src/services/engineeringService';
import { reportService } from '@/src/services/reportService';
import { Workspace } from '@/src/types/auth';
import { Project } from '@/src/types/project';
import { Integration } from '@/src/types/integration';
import { Risk } from '@/src/types/risk';
import { Report } from '@/src/types/report';

interface WorkspaceContextValue {
  workspaces: Workspace[];
  activeWorkspace: Workspace;
  switchWorkspace: (id: string) => void;
  updateActiveWorkspace: (patch: Partial<Workspace>) => void;
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  integrations: Integration[];
  setIntegrations: React.Dispatch<React.SetStateAction<Integration[]>>;
  risks: Risk[];
  setRisks: React.Dispatch<React.SetStateAction<Risk[]>>;
  reports: Report[];
  setReports: React.Dispatch<React.SetStateAction<Report[]>>;
  resetDemoData: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [workspaces, setWorkspaces] = useState<Workspace[]>(() => authService.getWorkspaces());
  const [activeId, setActiveId] = useState<string>(() => authService.getActiveWorkspaceId());
  const [projects, setProjects] = useState<Project[]>(() => projectService.getAll());
  const [integrations, setIntegrations] = useState<Integration[]>(() => integrationService.getAll());
  const [risks, setRisks] = useState<Risk[]>(() => engineeringService.getRisks());
  const [reports, setReports] = useState<Report[]>(() => reportService.getAll());

  const activeWorkspace = workspaces.find((w) => w.id === activeId) || workspaces[0];

  const switchWorkspace = (id: string) => {
    setActiveId(id);
    authService.setActiveWorkspaceId(id);
  };

  const updateActiveWorkspace = (patch: Partial<Workspace>) => {
    const updated = { ...activeWorkspace, ...patch };
    const nextList = authService.updateWorkspace(updated);
    setWorkspaces(nextList);
  };

  const resetDemoData = () => {
    authService.resetAllDemoData();
    setWorkspaces(authService.getWorkspaces());
    setActiveId(authService.getActiveWorkspaceId());
    setProjects(projectService.getAll());
    setIntegrations(integrationService.getAll());
    setRisks(engineeringService.getRisks());
    setReports(reportService.getAll());
  };

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        activeWorkspace,
        switchWorkspace,
        updateActiveWorkspace,
        projects,
        setProjects,
        integrations,
        setIntegrations,
        risks,
        setRisks,
        reports,
        setReports,
        resetDemoData,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return ctx;
}
