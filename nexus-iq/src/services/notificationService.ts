import { SEED_NOTIFICATIONS } from '@/src/data/demoData';
import { STORAGE_KEYS } from '@/src/lib/constants';
import { safeJsonParse } from '@/src/lib/utils';
import { AppNotification } from '@/src/types/report';

export const notificationService = {
  getAll(): AppNotification[] {
    const stored = safeJsonParse<AppNotification[] | null>(
      localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS),
      null
    );
    if (stored && Array.isArray(stored) && stored.length > 0) {
      return stored;
    }
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(SEED_NOTIFICATIONS));
    return SEED_NOTIFICATIONS;
  },

  markAsRead(id: string): AppNotification[] {
    const items = notificationService.getAll().map((n) => (n.id === id ? { ...n, read: true } : n));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(items));
    return items;
  },

  markAllRead(): AppNotification[] {
    const items = notificationService.getAll().map((n) => ({ ...n, read: true }));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(items));
    return items;
  },
};
