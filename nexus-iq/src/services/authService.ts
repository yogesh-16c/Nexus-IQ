import { DEFAULT_PREFERENCES, DEMO_USER, SEED_WORKSPACES } from '@/src/data/demoData';
import { STORAGE_KEYS } from '@/src/lib/constants';
import { AuthSession, User, UserPreferences, Workspace } from '@/src/types/auth';
import { safeJsonParse } from '@/src/lib/utils';

interface RegisteredAccount {
  id: string;
  username: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  workspaceId: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

function randomSalt(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Simple fallback hash for environments without Web Crypto subtle API
  let h = 5381;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 33) ^ input.charCodeAt(i);
  }
  return `fb-${(h >>> 0).toString(16)}`;
}

function getRegisteredAccounts(): RegisteredAccount[] {
  return safeJsonParse<RegisteredAccount[]>(localStorage.getItem(STORAGE_KEYS.REGISTERED_USERS), []) || [];
}

function saveRegisteredAccounts(accounts: RegisteredAccount[]): void {
  localStorage.setItem(STORAGE_KEYS.REGISTERED_USERS, JSON.stringify(accounts));
}

function makeAvatar(name: string): string {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || 'NX'
  );
}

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

  async loginWithCredentials(identifier: string, password: string): Promise<{ ok: true; session: AuthSession } | { ok: false; error: string }> {
    const normalized = identifier.trim().toLowerCase();
    const accounts = getRegisteredAccounts();
    const matched = accounts.find(
      (a) => a.email.toLowerCase() === normalized || a.username.toLowerCase() === normalized
    );

    if (matched) {
      const candidateHash = await hashPassword(password, matched.salt);
      if (candidateHash !== matched.passwordHash) {
        return { ok: false, error: 'Incorrect password for this account. Please try again.' };
      }
      const session: AuthSession = {
        user: {
          id: matched.id,
          name: matched.name,
          email: matched.email,
          role: matched.role,
          avatar: matched.avatar,
        },
        workspaceId: matched.workspaceId,
        signedInAt: new Date().toISOString(),
        mode: 'demo-local',
      };
      localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
      return { ok: true, session };
    }

    // Fallback for sample/demo credentials when no matching registered account exists yet
    const displayEmail = normalized.includes('@') ? normalized : `${normalized}@nexusiq.io`;
    const derivedName = normalized.includes('@')
      ? normalized.split('@')[0].split(/[._-]+/).filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join(' ')
      : identifier.trim();

    const session: AuthSession = {
      user: {
        ...DEMO_USER,
        name: derivedName || DEMO_USER.name,
        email: displayEmail,
        avatar: makeAvatar(derivedName || DEMO_USER.name),
      },
      workspaceId: authService.getActiveWorkspaceId() || SEED_WORKSPACES[0].id,
      signedInAt: new Date().toISOString(),
      mode: 'demo-local',
    };
    localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    return { ok: true, session };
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

    const user: User = {
      id: `usr-google-${Date.now()}`,
      name: derivedName,
      email: cleanEmail,
      role: 'VP of Platform Engineering',
      avatar: makeAvatar(derivedName),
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

  async registerAccount(payload: {
    name: string;
    username: string;
    email: string;
    workspaceName: string;
    password: string;
  }): Promise<{ ok: true; session: AuthSession } | { ok: false; error: string }> {
    const cleanUsername = payload.username.trim().toLowerCase();
    const cleanEmail = payload.email.trim().toLowerCase();
    const accounts = getRegisteredAccounts();

    if (accounts.some((a) => a.username.toLowerCase() === cleanUsername)) {
      return { ok: false, error: 'That username is already registered. Please choose another.' };
    }
    if (accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists. Please login instead.' };
    }

    const customWorkspace: Workspace = {
      id: `ws-${Date.now()}`,
      name: payload.workspaceName.trim() || 'Engineering Workspace',
      description: 'NexusIQ team workspace created during registration.',
      timezone: 'America/Los_Angeles',
      defaultProjectId: 'all',
    };
    const existingWorkspaces = authService.getWorkspaces();
    const updatedWorkspaces = [customWorkspace, ...existingWorkspaces];
    localStorage.setItem(STORAGE_KEYS.WORKSPACE, JSON.stringify({ list: updatedWorkspaces, activeId: customWorkspace.id }));

    const salt = randomSalt();
    const passwordHash = await hashPassword(payload.password, salt);
    const userId = `usr-${Date.now()}`;
    const avatar = makeAvatar(payload.name.trim());

    const newAccount: RegisteredAccount = {
      id: userId,
      username: cleanUsername,
      name: payload.name.trim(),
      email: cleanEmail,
      role: 'Engineering Lead',
      avatar,
      workspaceId: customWorkspace.id,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    saveRegisteredAccounts([newAccount, ...accounts]);

    const session: AuthSession = {
      user: {
        id: userId,
        name: newAccount.name,
        email: newAccount.email,
        role: newAccount.role,
        avatar,
      },
      workspaceId: customWorkspace.id,
      signedInAt: new Date().toISOString(),
      mode: 'demo-local',
    };
    localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    return { ok: true, session };
  },

  signupDemo(payload: { name: string; email: string; workspaceName: string }): AuthSession {
    const customWorkspace: Workspace = {
      id: `ws-${Date.now()}`,
      name: payload.workspaceName.trim() || 'Engineering Workspace',
      description: 'Workspace created during registration.',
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
        avatar: makeAvatar(payload.name.trim()),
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
      if (key !== STORAGE_KEYS.AUTH_SESSION && key !== STORAGE_KEYS.THEME && key !== STORAGE_KEYS.REGISTERED_USERS) {
        localStorage.removeItem(key);
      }
    });
  },
};
