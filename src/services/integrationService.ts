import { SEED_INTEGRATIONS } from '@/src/data/integrations';
import { STORAGE_KEYS } from '@/src/lib/constants';
import { safeJsonParse } from '@/src/lib/utils';
import { Integration, IntegrationProvider } from '@/src/types/integration';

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
                summary: `Demo provider ${item.name} reconnected and baseline metadata refreshed.`,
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
    settings: Integration['settings']
  ): Integration[] {
    const items = integrationService.getAll().map((item) => {
      if (item.provider !== provider) return item;
      return {
        ...item,
        displayName: displayName.trim() || item.displayName,
        settings: { ...item.settings, ...settings },
        status: 'Connected' as const,
        lastSyncAt: new Date().toISOString(),
        syncHistory: [
          {
            id: `cfg-${Date.now()}`,
            timestamp: new Date().toISOString(),
            status: 'Success' as const,
            recordsProcessed: 28,
            durationSec: 4,
            summary: `Updated ${item.name} configuration and verified demo connection.`,
          },
          ...item.syncHistory,
        ],
      };
    });
    return integrationService.saveAll(items);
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
