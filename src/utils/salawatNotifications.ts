import { Capacitor } from '@capacitor/core';
import {
  LocalNotifications,
  Weekday,
  type LocalNotificationSchema,
} from '@capacitor/local-notifications';
import type { SalawatReminderConfig } from '../types';
import { DEFAULT_SALAWAT_NOTIFICATION_BODY } from '../data/salawatData';
import {
  SalawatNotificationPermission,
  getNotificationPermissionStatus,
  normalizeSalawatInterval,
} from './salawat';

export const SALAWAT_CHANNEL_ID = 'mishkat_salawat_reminders';
export const SALAWAT_NOTIFICATION_TITLE = 'تذكير بالصلاة على النبي ﷺ';
export const SALAWAT_FRIDAY_NOTIFICATION_TITLE = 'جمعة مباركة — أكثر من الصلاة على النبي ﷺ';

// Deterministic integer IDs so cancelling/rescheduling always clears every previous alarm cleanly.
export const SALAWAT_PERIODIC_IDS_15 = [7010, 7011, 7012, 7013] as const;
export const SALAWAT_PERIODIC_IDS_30 = [7020, 7021] as const;
export const SALAWAT_PERIODIC_IDS_60 = [7030] as const;
export const SALAWAT_PERIODIC_IDS_180 = [7040, 7041, 7042, 7043, 7044, 7045, 7046, 7047] as const;
export const SALAWAT_FRIDAY_NOTIFICATION_ID = 7099;

export const SALAWAT_ALL_NOTIFICATION_IDS: readonly number[] = [
  ...SALAWAT_PERIODIC_IDS_15,
  ...SALAWAT_PERIODIC_IDS_30,
  ...SALAWAT_PERIODIC_IDS_60,
  ...SALAWAT_PERIODIC_IDS_180,
  SALAWAT_FRIDAY_NOTIFICATION_ID,
];

export interface SalawatSyncResult {
  mode: 'native' | 'web' | 'unsupported';
  permission: SalawatNotificationPermission;
  scheduledCount: number;
  error?: string;
}

/**
 * Pure builder producing repeating Capacitor LocalNotifications plans that continue
 * firing in the background even when the Android app is completely closed.
 */
export function buildSalawatLocalNotificationPlans(
  config: SalawatReminderConfig,
  bodyText: string = DEFAULT_SALAWAT_NOTIFICATION_BODY,
  now: Date = new Date()
): LocalNotificationSchema[] {
  const safeBody = bodyText.trim() || DEFAULT_SALAWAT_NOTIFICATION_BODY;
  const interval = normalizeSalawatInterval(config.intervalMinutes);
  const startHour = now.getHours();
  const startMinute = now.getMinutes();

  const baseNotification = {
    body: safeBody,
    channelId: SALAWAT_CHANNEL_ID,
    sound: 'default',
    autoCancel: true,
    foreground: true,
    isExactNotification: false,
    extra: {
      section: 'adhkar',
      tab: 'salawat',
    },
  };

  const notifications: LocalNotificationSchema[] = [];

  if (config.enabled) {
    if (interval === 15) {
      const minutes = [0, 15, 30, 45];
      SALAWAT_PERIODIC_IDS_15.forEach((id, idx) => {
        notifications.push({
          ...baseNotification,
          id,
          title: SALAWAT_NOTIFICATION_TITLE,
          schedule: {
            on: { minute: minutes[idx] },
          },
        });
      });
    } else if (interval === 30) {
      const minutes = [0, 30];
      SALAWAT_PERIODIC_IDS_30.forEach((id, idx) => {
        notifications.push({
          ...baseNotification,
          id,
          title: SALAWAT_NOTIFICATION_TITLE,
          schedule: {
            on: { minute: minutes[idx] },
          },
        });
      });
    } else if (interval === 60) {
      notifications.push({
        ...baseNotification,
        id: SALAWAT_PERIODIC_IDS_60[0],
        title: SALAWAT_NOTIFICATION_TITLE,
        schedule: {
          on: { minute: startMinute },
        },
      });
    } else {
      // 180 minutes (3 hours): 8 daily slots repeating forever across the 24-hour cycle
      const hours = Array.from({ length: 8 }, (_, idx) => (startHour + idx * 3) % 24).sort(
        (a, b) => a - b
      );
      SALAWAT_PERIODIC_IDS_180.forEach((id, idx) => {
        notifications.push({
          ...baseNotification,
          id,
          title: SALAWAT_NOTIFICATION_TITLE,
          schedule: {
            on: { hour: hours[idx], minute: startMinute },
          },
        });
      });
    }
  }

  if (config.fridayReminderEnabled) {
    notifications.push({
      ...baseNotification,
      id: SALAWAT_FRIDAY_NOTIFICATION_ID,
      title: SALAWAT_FRIDAY_NOTIFICATION_TITLE,
      body: `جمعة مباركة · ${safeBody}`,
      schedule: {
        on: {
          weekday: Weekday.Friday,
          hour: 9,
          minute: 0,
        },
      },
    });
  }

  return notifications;
}

export function isNativeNotificationPlatform(): boolean {
  try {
    return typeof Capacitor !== 'undefined' && Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

function mapCapacitorPermission(display: string | undefined): SalawatNotificationPermission {
  if (display === 'granted') return 'granted';
  if (display === 'denied') return 'denied';
  if (display === 'prompt' || display === 'prompt-with-rationale') return 'default';
  return 'unsupported';
}

export async function checkSalawatNotificationPermission(): Promise<SalawatNotificationPermission> {
  if (isNativeNotificationPlatform()) {
    try {
      const status = await LocalNotifications.checkPermissions();
      return mapCapacitorPermission(status.display);
    } catch {
      return 'unsupported';
    }
  }
  return getNotificationPermissionStatus();
}

export async function requestSalawatNotificationPermission(): Promise<{
  permission: SalawatNotificationPermission;
  mode: 'native' | 'web' | 'unsupported';
}> {
  if (isNativeNotificationPlatform()) {
    try {
      const status = await LocalNotifications.requestPermissions();
      return {
        permission: mapCapacitorPermission(status.display),
        mode: 'native',
      };
    } catch {
      return { permission: 'unsupported', mode: 'native' };
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { permission: 'unsupported', mode: 'unsupported' };
  }

  try {
    const perm = await window.Notification.requestPermission();
    return { permission: perm, mode: 'web' };
  } catch {
    return { permission: 'unsupported', mode: 'web' };
  }
}

export async function ensureSalawatAndroidChannel(): Promise<void> {
  if (!isNativeNotificationPlatform()) return;
  try {
    if (Capacitor.getPlatform() !== 'android') return;
    await LocalNotifications.createChannel({
      id: SALAWAT_CHANNEL_ID,
      name: 'تذكير الصلاة على النبي ﷺ',
      description: 'إشعارات دورية هادئة للتذكير بالصلاة على النبي ﷺ مع الصوت والاهتزاز',
      importance: 4,
      sound: 'default',
      vibration: true,
      visibility: 1,
      lights: true,
      lightColor: '#D4AF5A',
    });
  } catch {
    // Channel may already exist or device restricts channel updates
  }
}

export async function cancelSalawatLocalNotifications(): Promise<void> {
  if (!isNativeNotificationPlatform()) return;
  try {
    await LocalNotifications.cancel({
      notifications: SALAWAT_ALL_NOTIFICATION_IDS.map((id) => ({ id })),
    });
  } catch {
    // Ignore cancellation failures when alarms are already empty
  }
}

/**
 * Cancels any previously scheduled Salawat alarms immediately, then (when enabled on a
 * Capacitor native app) ensures Android notification permissions (POST_NOTIFICATIONS),
 * creates the sound+vibration channel, and schedules the new recurring background alarms.
 * Falls back smoothly with zero uncaught errors in regular web browsers.
 */
export async function syncSalawatLocalNotifications(
  config: SalawatReminderConfig,
  bodyText: string = DEFAULT_SALAWAT_NOTIFICATION_BODY,
  options?: { requestPermissionIfNeeded?: boolean }
): Promise<SalawatSyncResult> {
  const shouldRequest = options?.requestPermissionIfNeeded ?? false;

  if (!isNativeNotificationPlatform()) {
    const webPerm = getNotificationPermissionStatus();
    if (webPerm === 'unsupported') {
      return { mode: 'unsupported', permission: 'unsupported', scheduledCount: 0 };
    }
    return { mode: 'web', permission: webPerm, scheduledCount: 0 };
  }

  try {
    // Always clear previous schedule first so toggling off or changing interval never duplicates alarms.
    await cancelSalawatLocalNotifications();

    const notifications = buildSalawatLocalNotificationPlans(config, bodyText);
    if (notifications.length === 0) {
      const currentPerm = await checkSalawatNotificationPermission();
      return { mode: 'native', permission: currentPerm, scheduledCount: 0 };
    }

    let perm = await checkSalawatNotificationPermission();
    if (perm !== 'granted' && shouldRequest) {
      const req = await requestSalawatNotificationPermission();
      perm = req.permission;
    }

    if (perm !== 'granted') {
      return {
        mode: 'native',
        permission: perm,
        scheduledCount: 0,
      };
    }

    await ensureSalawatAndroidChannel();
    await LocalNotifications.schedule({ notifications });

    return {
      mode: 'native',
      permission: 'granted',
      scheduledCount: notifications.length,
    };
  } catch (err) {
    return {
      mode: 'native',
      permission: await checkSalawatNotificationPermission(),
      scheduledCount: 0,
      error: err instanceof Error ? err.message : 'تعذر جدولة الإشعارات المحلية.',
    };
  }
}

export async function subscribeSalawatNotificationTap(
  onOpenSalawat: () => void
): Promise<(() => void) | null> {
  if (!isNativeNotificationPlatform()) return null;
  try {
    const handle = await LocalNotifications.addListener('localNotificationActionPerformed', (event) => {
      const extra = event.notification?.extra as { tab?: string } | undefined;
      if (extra?.tab === 'salawat' || event.notification?.id && SALAWAT_ALL_NOTIFICATION_IDS.includes(event.notification.id)) {
        onOpenSalawat();
      }
    });
    return () => {
      handle.remove().catch(() => {});
    };
  } catch {
    return null;
  }
}
