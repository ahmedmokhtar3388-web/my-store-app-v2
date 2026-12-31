import { SalawatReminderConfig, SalawatStats } from '../types';

export type SalawatNotificationPermission = 'granted' | 'denied' | 'default' | 'unsupported';

export const DEFAULT_SALAWAT_REMINDER: SalawatReminderConfig = {
  enabled: false,
  intervalMinutes: 60,
  fridayReminderEnabled: true,
  lastNotifiedAt: null,
  selectedFormulaId: 'ibrahimiyyah',
  hapticEnabled: true,
};

export function createEmptySalawatStats(todayKey: string): SalawatStats {
  return { total: 0, daily: 0, dailyDate: todayKey };
}

/** Ensures the daily count rolls over to 0 when the calendar date changes while preserving total. */
export function normalizeSalawatStats(
  stats: Partial<SalawatStats> | null | undefined,
  todayKey: string
): SalawatStats {
  const safeTotal = typeof stats?.total === 'number' && Number.isFinite(stats.total) && stats.total >= 0
    ? Math.floor(stats.total)
    : 0;
  const safeDaily = typeof stats?.daily === 'number' && Number.isFinite(stats.daily) && stats.daily >= 0
    ? Math.floor(stats.daily)
    : 0;

  if (stats?.dailyDate === todayKey) {
    return { total: safeTotal, daily: safeDaily, dailyDate: todayKey };
  }
  return { total: safeTotal, daily: 0, dailyDate: todayKey };
}

export function incrementSalawatStats(
  stats: SalawatStats,
  todayKey: string,
  delta = 1
): SalawatStats {
  const base = normalizeSalawatStats(stats, todayKey);
  const safeDelta = Number.isFinite(delta) && delta > 0 ? Math.floor(delta) : 0;
  return {
    total: base.total + safeDelta,
    daily: base.daily + safeDelta,
    dailyDate: todayKey,
  };
}

export function resetSalawatStats(
  stats: SalawatStats,
  scope: 'daily' | 'all',
  todayKey: string
): SalawatStats {
  const base = normalizeSalawatStats(stats, todayKey);
  if (scope === 'all') {
    return { total: 0, daily: 0, dailyDate: todayKey };
  }
  return {
    total: base.total,
    daily: 0,
    dailyDate: todayKey,
  };
}

export function isFridayDate(date: Date = new Date()): boolean {
  return date.getDay() === 5;
}

/**
 * Determines whether a periodic or special Friday Salawat reminder should fire now.
 * - Regular reminder runs every `intervalMinutes` when `enabled` is true.
 * - Special Friday reminder runs on Fridays every `intervalMinutes` even if regular reminders are paused.
 */
export function shouldTriggerSalawatReminder(
  config: SalawatReminderConfig,
  nowMs: number = Date.now()
): { trigger: boolean; isFridaySpecial: boolean } {
  const nowDate = new Date(nowMs);
  const friday = isFridayDate(nowDate);
  const shouldRun = config.enabled || (config.fridayReminderEnabled && friday);

  if (!shouldRun) {
    return { trigger: false, isFridaySpecial: false };
  }

  const intervalMs = config.intervalMinutes * 60_000;
  if (config.lastNotifiedAt !== null && nowMs - config.lastNotifiedAt < intervalMs) {
    return { trigger: false, isFridaySpecial: false };
  }

  return {
    trigger: true,
    isFridaySpecial: friday && config.fridayReminderEnabled,
  };
}

export function formatSalawatReminderStatus(
  config: SalawatReminderConfig,
  nowMs: number = Date.now()
): string {
  const friday = isFridayDate(new Date(nowMs));
  const active = config.enabled || (config.fridayReminderEnabled && friday);

  if (!active) {
    if (config.fridayReminderEnabled) {
      return 'التذكير العام متوقف · تذكير يوم الجمعة مفعّل تلقائيًا';
    }
    return 'التذكير متوقف حاليًا';
  }

  const intervalMs = config.intervalMinutes * 60_000;
  if (config.lastNotifiedAt === null) {
    return friday && config.fridayReminderEnabled
      ? `تذكير الجمعة مفعّل · كل ${config.intervalMinutes} دقيقة`
      : `التذكير مفعّل · كل ${config.intervalMinutes} دقيقة`;
  }

  const remainingMs = Math.max(0, intervalMs - (nowMs - config.lastNotifiedAt));
  const remainingMins = Math.min(config.intervalMinutes, Math.ceil(remainingMs / 60_000));
  if (remainingMins <= 1) {
    return 'التذكير القادم خلال دقيقة تقريبًا';
  }
  return `التذكير القادم خلال ${remainingMins} دقيقة`;
}

export function getNotificationPermissionStatus(): SalawatNotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  const perm = window.Notification.permission;
  if (perm === 'granted' || perm === 'denied' || perm === 'default') {
    return perm;
  }
  return 'unsupported';
}

export function triggerGentleHaptic(enabled: boolean): void {
  if (!enabled) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(18);
    }
  } catch {
    // Some browsers block vibration silently
  }
}
