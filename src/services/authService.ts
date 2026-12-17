import { DEFAULT_PREFERENCES, DEMO_USER, SEED_WORKSPACES } from '@/src/data/demoData';
import { STORAGE_KEYS } from '@/src/lib/constants';
import { AuthSession, User, UserPreferences, Workspace } from '@/src/types/auth';
import { safeJsonParse } from '@/src/lib/utils';

export const authService = {
  getSession(): AuthSession | null {
    return safeJsonParse<AuthSession | null>(localStorage.getItem(STORAGE_KEYS.AUTH_SESSION), null);
  },

  loginDemo(email?: string): AuthSession {
    const user: User = {
      ...DEMO_USER,
      email: email && email.trim() ? email.trim() : DEMO_USER.email,
    };
    const session: AuthSession = {
      user,
      workspaceId: SEED_WORKSPACES[0].id,
      signedInAt: new Date().toISOString(),
      mode: 'demo-local',
    };
    localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    return session;
  },

  loginWithGoogle(payload: { email: string; name?: string }): AuthSession {
    const cleanEmail = payload.email.trim().toLowerCase();
    const localPart = cleanEmail.split('@')[0] || 'user';
    const derivedName =
      payload.name && payload.name.trim()
        ? payload.name.trim()
        : localPart
            .split(/[._-]+/)
            .filter(Boolean)
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(' ') || 'Google User';

    const avatar =
      derivedName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? '')
        .join('') || 'G';

    const user: User = {
      id: `usr-google-${Date.now()}`,
      name: derivedName,
      email: cleanEmail,
      role: 'VP of Platform Engineering',
      avatar,
    };

    const session: AuthSession = {
      user,
      workspaceId: authService.getActiveWorkspaceId() || SEED_WORKSPACES[0].id,
      signedInAt: new Date().toISOString(),
      mode: 'demo-local',
    };
    localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    return session;
  },

  signupDemo(payload: { name: string; email: string; workspaceName: string }): AuthSession {
    const customWorkspace: Workspace = {
      id: `ws-${Date.now()}`,
      name: payload.workspaceName.trim() || 'Engineering Workspace',
      description: 'Demo workspace created during onboarding.',
      timezone: 'America/Los_Angeles',
      defaultProjectId: 'all',
    };
    const existingWorkspaces = authService.getWorkspaces();
    const updatedWorkspaces = [customWorkspace, ...existingWorkspaces];
    localStorage.setItem(STORAGE_KEYS.WORKSPACE, JSON.stringify({ list: updatedWorkspaces, activeId: customWorkspace.id }));

    const session: AuthSession = {
      user: {
        id: `usr-${Date.now()}`,
        name: payload.name.trim(),
        email: payload.email.trim(),
        role: 'Engineering Lead',
        avatar: payload.name
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase() ?? '')
          .join('') || 'NX',
      },
      workspaceId: customWorkspace.id,
      signedInAt: new Date().toISOString(),
      mode: 'demo-local',
    };
    localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    return session;
  },

  updateUser(partial: Partial<User>): AuthSession | null {
    const current = authService.getSession();
    if (!current) return null;
    const updated: AuthSession = {
      ...current,
      user: { ...current.user, ...partial },
    };
    localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(updated));
    return updated;
  },

  logout(): void {
    localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
  },

  getWorkspaces(): Workspace[] {
    const stored = safeJsonParse<{ list: Workspace[]; activeId: string } | null>(
      localStorage.getItem(STORAGE_KEYS.WORKSPACE),
      null
    );
    return stored?.list?.length ? stored.list : SEED_WORKSPACES;
  },

  getActiveWorkspaceId(): string {
    const stored = safeJsonParse<{ list: Workspace[]; activeId: string } | null>(
      localStorage.getItem(STORAGE_KEYS.WORKSPACE),
      null
    );
    return stored?.activeId || SEED_WORKSPACES[0].id;
  },

  setActiveWorkspaceId(workspaceId: string): void {
    const list = authService.getWorkspaces();
    localStorage.setItem(STORAGE_KEYS.WORKSPACE, JSON.stringify({ list, activeId: workspaceId }));
  },

  updateWorkspace(workspace: Workspace): Workspace[] {
    const list = authService.getWorkspaces().map((w) => (w.id === workspace.id ? workspace : w));
    localStorage.setItem(
      STORAGE_KEYS.WORKSPACE,
      JSON.stringify({ list, activeId: authService.getActiveWorkspaceId() })
    );
    return list;
  },

  getPreferences(): UserPreferences {
    return safeJsonParse<UserPreferences>(localStorage.getItem(STORAGE_KEYS.PREFERENCES), DEFAULT_PREFERENCES);
  },

  savePreferences(prefs: UserPreferences): UserPreferences {
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
    return prefs;
  },

  resetAllDemoData(): void {
    Object.values(STORAGE_KEYS).forEach((key) => {
      if (key !== STORAGE_KEYS.AUTH_SESSION && key !== STORAGE_KEYS.THEME) {
        localStorage.removeItem(key);
      }
    });
  },
};
