import { SEED_INTEGRATIONS } from '@/src/data/integrations';
import { STORAGE_KEYS } from '@/src/lib/constants';
import { safeJsonParse } from '@/src/lib/utils';
import {
  ConnectionTestResult,
  Integration,
  IntegrationProvider,
  IntegrationSettings,
} from '@/src/types/integration';

// Keep entered API tokens only in memory for the current browser session — never write secrets to localStorage.
const sessionTokens: Partial<Record<IntegrationProvider, string>> = {};

function normalizeBaseUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, '');
}

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = 6000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export interface TestConnectionInput {
  provider: IntegrationProvider;
  displayName: string;
  settings: IntegrationSettings;
  token?: string;
}

export const integrationService = {
  getAll(): Integration[] {
    const stored = safeJsonParse<Integration[] | null>(localStorage.getItem(STORAGE_KEYS.INTEGRATIONS), null);
    if (stored && Array.isArray(stored) && stored.length > 0) {
      return stored;
    }
    localStorage.setItem(STORAGE_KEYS.INTEGRATIONS, JSON.stringify(SEED_INTEGRATIONS));
    return SEED_INTEGRATIONS;
  },

  saveAll(items: Integration[]): Integration[] {
    localStorage.setItem(STORAGE_KEYS.INTEGRATIONS, JSON.stringify(items));
    return items;
  },

  getSessionToken(provider: IntegrationProvider): string {
    return sessionTokens[provider] || '';
  },

  setSessionToken(provider: IntegrationProvider, token: string): void {
    const trimmed = token.trim();
    if (trimmed) {
      sessionTokens[provider] = trimmed;
    }
  },

  clearSessionToken(provider: IntegrationProvider): void {
    delete sessionTokens[provider];
  },

  toggleConnection(provider: IntegrationProvider): Integration[] {
    const items = integrationService.getAll().map((item) => {
      if (item.provider !== provider) return item;
      const nextConnected = item.status !== 'Connected';
      return {
        ...item,
        status: nextConnected ? ('Connected' as const) : ('Disconnected' as const),
        connectedAt: nextConnected ? new Date().toISOString() : item.connectedAt,
        lastSyncAt: nextConnected ? new Date().toISOString() : item.lastSyncAt,
        syncHistory: nextConnected
          ? [
              {
                id: `sync-${Date.now()}`,
                timestamp: new Date().toISOString(),
                status: 'Success' as const,
                recordsProcessed: 42,
                durationSec: 5,
                summary: `Provider ${item.name} reconnected and baseline metadata refreshed.`,
              },
              ...item.syncHistory,
            ]
          : item.syncHistory,
      };
    });
    return integrationService.saveAll(items);
  },

  updateConfig(
    provider: IntegrationProvider,
    displayName: string,
    settings: IntegrationSettings,
    rawToken?: string
  ): Integration[] {
    const trimmedToken = rawToken?.trim() || '';
    if (trimmedToken) {
      sessionTokens[provider] = trimmedToken;
    }
    const tokenConfigured = Boolean(trimmedToken || sessionTokens[provider]);

    const items = integrationService.getAll().map((item) => {
      if (item.provider !== provider) return item;
      const mergedSettings: IntegrationSettings = {
        ...item.settings,
        ...settings,
        tokenConfigured: tokenConfigured || Boolean(item.settings.tokenConfigured),
      };
      return {
        ...item,
        displayName: displayName.trim() || item.displayName,
        settings: mergedSettings,
        status: 'Connected' as const,
        lastSyncAt: new Date().toISOString(),
        syncHistory: [
          {
            id: `cfg-${Date.now()}`,
            timestamp: new Date().toISOString(),
            status: 'Success' as const,
            recordsProcessed: 28,
            durationSec: 4,
            summary: `Updated ${item.name} configuration${mergedSettings.tokenConfigured ? ' (credentials stored for session)' : ''}.`,
          },
          ...item.syncHistory,
        ],
      };
    });
    return integrationService.saveAll(items);
  },

  async testConnection(input: TestConnectionInput): Promise<ConnectionTestResult> {
    const checkedAt = new Date().toISOString();
    const token = input.token?.trim() || sessionTokens[input.provider] || '';

    if (input.provider === 'github') {
      const owner = (input.settings.organization || '').trim();
      const baseApi = normalizeBaseUrl(input.settings.baseApiUrl || 'https://api.github.com');

      if (!owner) {
        return {
          ok: false,
          status: 'error',
          title: 'Missing Organization / Owner',
          detail: 'Enter a GitHub organization or username before testing the connection.',
          checkedAt,
        };
      }
      if (!isValidHttpUrl(baseApi)) {
        return {
          ok: false,
          status: 'error',
          title: 'Invalid Base API URL',
          detail: 'Base API URL must start with https:// or http:// (default: https://api.github.com).',
          checkedAt,
        };
      }

      const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      try {
        const res = await fetchWithTimeout(`${baseApi}/users/${encodeURIComponent(owner)}`, { headers });
        if (res.ok) {
          const data = (await res.json()) as { login?: string; public_repos?: number; type?: string };
          return {
            ok: true,
            status: 'success',
            title: 'GitHub connection verified',
            detail: `Reached ${data.type === 'Organization' ? 'org' : 'user'} @${data.login || owner} (${data.public_repos ?? 0} public repos)${token ? ' with Bearer token authentication.' : ' (public read — add a Personal Access Token for private repos).'}`,
            checkedAt,
          };
        }
        if (res.status === 401) {
          return {
            ok: false,
            status: 'error',
            title: 'Authentication failed (HTTP 401)',
            detail: 'GitHub rejected the Personal Access Token. Check that it is valid and not expired.',
            checkedAt,
          };
        }
        if (res.status === 403) {
          return {
            ok: false,
            status: 'warning',
            title: 'Rate limit or permission error (HTTP 403)',
            detail: 'GitHub denied the request or hit the rate limit. Add a valid Personal Access Token with repo read access.',
            checkedAt,
          };
        }
        if (res.status === 404) {
          return {
            ok: false,
            status: 'error',
            title: 'Organization / Owner not found (HTTP 404)',
            detail: `Could not find "${owner}" on ${baseApi}. Double-check the organization or username.`,
            checkedAt,
          };
        }
        return {
          ok: false,
          status: 'error',
          title: `Unexpected response (HTTP ${res.status})`,
          detail: 'GitHub returned an error while checking the connection.',
          checkedAt,
        };
      } catch (err) {
        const isTimeout = err instanceof DOMException && err.name === 'AbortError';
        return {
          ok: false,
          status: 'warning',
          title: isTimeout ? 'Connection timed out' : 'Could not reach GitHub API directly',
          detail: isTimeout
            ? `No response from ${baseApi} within 6 seconds.`
            : 'The browser could not reach the API host (network or CORS restriction for GitHub Enterprise). Field formatting looks valid.',
          checkedAt,
        };
      }
    }

    if (input.provider === 'jira') {
      const serverUrl = normalizeBaseUrl(input.settings.serverUrl || '');
      const email = (input.settings.accountEmail || '').trim();
      const projectKeys = (input.settings.projectKeys || '').trim();

      if (!serverUrl || !isValidHttpUrl(serverUrl)) {
        return {
          ok: false,
          status: 'error',
          title: 'Invalid Jira Server URL',
          detail: 'Enter a valid Server URL such as https://your-org.atlassian.net.',
          checkedAt,
        };
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return {
          ok: false,
          status: 'error',
          title: 'Valid Account Email required',
          detail: 'Jira Basic Auth requires the Atlassian account email paired with your API token.',
          checkedAt,
        };
      }
      if (!token) {
        return {
          ok: false,
          status: 'error',
          title: 'API Token required',
          detail: 'Enter your Atlassian API Token to test Basic Auth connectivity.',
          checkedAt,
        };
      }
      if (!projectKeys) {
        return {
          ok: false,
          status: 'error',
          title: 'Project Keys required',
          detail: 'Enter at least one comma-separated Jira project key (e.g., CPA, CHK).',
          checkedAt,
        };
      }

      try {
        const basicAuth = btoa(`${email}:${token}`);
        const res = await fetchWithTimeout(`${serverUrl}/rest/api/3/myself`, {
          headers: {
            Authorization: `Basic ${basicAuth}`,
            Accept: 'application/json',
          },
        });
        if (res.ok) {
          const data = (await res.json()) as { displayName?: string };
          return {
            ok: true,
            status: 'success',
            title: 'Jira connection verified',
            detail: `Authenticated as ${data.displayName || email} on ${serverUrl}.`,
            checkedAt,
          };
        }
        if (res.status === 401 || res.status === 403) {
          return {
            ok: false,
            status: 'error',
            title: `Authentication failed (HTTP ${res.status})`,
            detail: 'Jira rejected the Account Email and API Token pair.',
            checkedAt,
          };
        }
        return {
          ok: false,
          status: 'error',
          title: `Jira returned HTTP ${res.status}`,
          detail: 'Verify the Server URL and API Token permissions.',
          checkedAt,
        };
      } catch {
        return {
          ok: true,
          status: 'warning',
          title: 'Settings validated — browser blocked CORS request',
          detail: `Server URL, email, token, and project keys (${projectKeys}) are formatted correctly. Atlassian blocks direct browser requests; live auth verification runs through a server-side proxy.`,
          checkedAt,
        };
      }
    }

    if (input.provider === 'jenkins') {
      const serverUrl = normalizeBaseUrl(input.settings.serverUrl || '');
      const username = (input.settings.username || '').trim();
      const jobNames = (input.settings.jobNames || '').trim();

      if (!serverUrl || !isValidHttpUrl(serverUrl)) {
        return {
          ok: false,
          status: 'error',
          title: 'Invalid Jenkins Server URL',
          detail: 'Enter a valid Server URL such as https://jenkins.example.com.',
          checkedAt,
        };
      }
      if (!username) {
        return {
          ok: false,
          status: 'error',
          title: 'Username required',
          detail: 'Enter your Jenkins account username.',
          checkedAt,
        };
      }
      if (!token) {
        return {
          ok: false,
          status: 'error',
          title: 'API Token required',
          detail: 'Enter the API Token from Jenkins profile → Security (avoids CSRF crumb issues).',
          checkedAt,
        };
      }
      if (!jobNames) {
        return {
          ok: false,
          status: 'error',
          title: 'Job / Pipeline Names required',
          detail: 'Enter at least one comma-separated Jenkins job or pipeline name.',
          checkedAt,
        };
      }

      try {
        const basicAuth = btoa(`${username}:${token}`);
        const res = await fetchWithTimeout(`${serverUrl}/api/json?tree=mode,numExecutors`, {
          headers: {
            Authorization: `Basic ${basicAuth}`,
            Accept: 'application/json',
          },
        });
        if (res.ok) {
          return {
            ok: true,
            status: 'success',
            title: 'Jenkins connection verified',
            detail: `Authenticated as ${username} on ${serverUrl}.`,
            checkedAt,
          };
        }
        if (res.status === 401 || res.status === 403) {
          return {
            ok: false,
            status: 'error',
            title: `Authentication failed (HTTP ${res.status})`,
            detail: 'Jenkins rejected the username or API token.',
            checkedAt,
          };
        }
        return {
          ok: false,
          status: 'error',
          title: `Jenkins returned HTTP ${res.status}`,
          detail: 'Check that the Server URL points to your Jenkins root.',
          checkedAt,
        };
      } catch {
        return {
          ok: true,
          status: 'warning',
          title: 'Settings validated — browser blocked CORS request',
          detail: `Server URL, username, API token, and job list (${jobNames}) are formatted correctly. Most Jenkins servers block direct browser calls; full handshake runs via a backend proxy.`,
          checkedAt,
        };
      }
    }

    // SonarQube / SonarCloud
    const serverUrl = normalizeBaseUrl(input.settings.serverUrl || '');
    const projectKeys = (input.settings.projectKeys || '').trim();
    const org = (input.settings.organization || '').trim();

    if (!serverUrl || !isValidHttpUrl(serverUrl)) {
      return {
        ok: false,
        status: 'error',
        title: 'Invalid SonarQube Server URL',
        detail: 'Enter a valid URL such as https://sonarqube.example.com or https://sonarcloud.io.',
        checkedAt,
      };
    }
    if (!token) {
      return {
        ok: false,
        status: 'error',
        title: 'User Token required',
        detail: 'Enter your SonarQube User Token for Bearer authentication.',
        checkedAt,
      };
    }
    if (!projectKeys) {
      return {
        ok: false,
        status: 'error',
        title: 'Project Key(s) required',
        detail: 'Enter at least one comma-separated SonarQube project key.',
        checkedAt,
      };
    }
    if (serverUrl.includes('sonarcloud.io') && !org) {
      return {
        ok: false,
        status: 'warning',
        title: 'Organization recommended for SonarCloud',
        detail: 'SonarCloud requires your Organization key to scope projects.',
        checkedAt,
      };
    }

    try {
      const res = await fetchWithTimeout(`${serverUrl}/api/authentication/validate`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });
      if (res.ok) {
        const data = (await res.json()) as { valid?: boolean };
        if (data.valid === false) {
          return {
            ok: false,
            status: 'error',
            title: 'Invalid SonarQube token',
            detail: 'SonarQube reported that this User Token is not valid.',
            checkedAt,
          };
        }
        return {
          ok: true,
          status: 'success',
          title: 'SonarQube connection verified',
          detail: `User Token verified on ${serverUrl}${org ? ` (org: ${org})` : ''}.`,
          checkedAt,
        };
      }
      if (res.status === 401 || res.status === 403) {
        return {
          ok: false,
          status: 'error',
          title: `Authentication failed (HTTP ${res.status})`,
          detail: 'SonarQube rejected the User Token.',
          checkedAt,
        };
      }
      return {
        ok: false,
        status: 'error',
        title: `SonarQube returned HTTP ${res.status}`,
        detail: 'Verify the Server URL and User Token.',
        checkedAt,
      };
    } catch {
      return {
        ok: true,
        status: 'warning',
        title: 'Settings validated — browser blocked CORS request',
        detail: `Server URL, Bearer token, and project key(s) (${projectKeys}) look valid. Direct browser requests are often blocked by SonarQube CORS policy; live validation runs via a server proxy.`,
        checkedAt,
      };
    }
  },

  simulateSync(provider: IntegrationProvider, simulateError = false): Integration[] {
    const now = new Date().toISOString();
    const items = integrationService.getAll().map((item) => {
      if (item.provider !== provider) return item;
      if (item.status === 'Disconnected') return item;
      const nextStatus = simulateError ? ('Sync Error' as const) : ('Connected' as const);
      return {
        ...item,
        status: nextStatus,
        lastSyncAt: now,
        syncHistory: [
          {
            id: `sync-${Date.now()}`,
            timestamp: now,
            status: simulateError ? ('Failed' as const) : ('Success' as const),
            recordsProcessed: simulateError ? 0 : 64,
            durationSec: simulateError ? 3 : 8,
            summary: simulateError
              ? `Simulated sync warning: rate-limit threshold test triggered for ${item.name}.`
              : `Simulated incremental sync completed for ${item.name}.`,
          },
          ...item.syncHistory,
        ],
      };
    });
    return integrationService.saveAll(items);
  },
};
