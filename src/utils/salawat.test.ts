import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SALAWAT_REMINDER,
  createEmptySalawatStats,
  formatSalawatReminderStatus,
  incrementSalawatStats,
  isFridayDate,
  normalizeSalawatStats,
  resetSalawatStats,
  shouldTriggerSalawatReminder,
} from './salawat';

test('normalizeSalawatStats keeps daily count on same day and rolls over on new day', () => {
  const sameDay = normalizeSalawatStats({ total: 50, daily: 12, dailyDate: '2026-12-30' }, '2026-12-30');
  assert.deepEqual(sameDay, { total: 50, daily: 12, dailyDate: '2026-12-30' });

  const nextDay = normalizeSalawatStats({ total: 50, daily: 12, dailyDate: '2026-12-30' }, '2026-12-31');
  assert.deepEqual(nextDay, { total: 50, daily: 0, dailyDate: '2026-12-31' });
});

test('incrementSalawatStats updates both daily and total independently', () => {
  const start = createEmptySalawatStats('2026-12-30');
  const once = incrementSalawatStats(start, '2026-12-30', 1);
  const ten = incrementSalawatStats(once, '2026-12-30', 10);
  assert.deepEqual(ten, { total: 11, daily: 11, dailyDate: '2026-12-30' });

  // Rollover preserves total
  const next = incrementSalawatStats(ten, '2026-12-31', 1);
  assert.deepEqual(next, { total: 12, daily: 1, dailyDate: '2026-12-31' });
});

test('resetSalawatStats supports daily-only and full reset', () => {
  const current = { total: 120, daily: 25, dailyDate: '2026-12-30' };
  assert.deepEqual(resetSalawatStats(current, 'daily', '2026-12-30'), {
    total: 120,
    daily: 0,
    dailyDate: '2026-12-30',
  });
  assert.deepEqual(resetSalawatStats(current, 'all', '2026-12-30'), {
    total: 0,
    daily: 0,
    dailyDate: '2026-12-30',
  });
});

test('isFridayDate accurately detects Fridays', () => {
  // 2026-12-25 is Friday; 2026-12-26 is Saturday
  assert.equal(isFridayDate(new Date('2026-12-25T10:00:00')), true);
  assert.equal(isFridayDate(new Date('2026-12-26T10:00:00')), false);
});

test('shouldTriggerSalawatReminder respects enabled flag, intervals (30/60/120), and Friday mode', () => {
  const saturdayMs = new Date('2026-12-26T10:00:00').getTime();
  const fridayMs = new Date('2026-12-25T10:00:00').getTime();

  // Disabled on Saturday -> no trigger even if Friday flag is on
  assert.deepEqual(
    shouldTriggerSalawatReminder({ ...DEFAULT_SALAWAT_REMINDER, enabled: false, fridayReminderEnabled: true }, saturdayMs),
    { trigger: false, isFridaySpecial: false }
  );

  // Disabled globally on Friday -> Friday reminder still triggers
  assert.deepEqual(
    shouldTriggerSalawatReminder({ ...DEFAULT_SALAWAT_REMINDER, enabled: false, fridayReminderEnabled: true }, fridayMs),
    { trigger: true, isFridaySpecial: true }
  );

  // Enabled with 30 min interval -> does not trigger after 15 mins, triggers after 30 mins
  const cfg30 = {
    ...DEFAULT_SALAWAT_REMINDER,
    enabled: true,
    intervalMinutes: 30 as const,
    lastNotifiedAt: saturdayMs - 15 * 60_000,
  };
  assert.equal(shouldTriggerSalawatReminder(cfg30, saturdayMs).trigger, false);
  assert.equal(
    shouldTriggerSalawatReminder({ ...cfg30, lastNotifiedAt: saturdayMs - 30 * 60_000 }, saturdayMs).trigger,
    true
  );

  // Enabled with 120 min interval -> waits full 2 hours
  const cfg120 = {
    ...DEFAULT_SALAWAT_REMINDER,
    enabled: true,
    intervalMinutes: 120 as const,
    lastNotifiedAt: saturdayMs - 90 * 60_000,
  };
  assert.equal(shouldTriggerSalawatReminder(cfg120, saturdayMs).trigger, false);
  assert.equal(
    shouldTriggerSalawatReminder({ ...cfg120, lastNotifiedAt: saturdayMs - 121 * 60_000 }, saturdayMs).trigger,
    true
  );
});

test('formatSalawatReminderStatus outputs helpful Arabic strings', () => {
  const saturdayMs = new Date('2026-12-26T10:00:00').getTime();
  const offWithFriday = formatSalawatReminderStatus(
    { ...DEFAULT_SALAWAT_REMINDER, enabled: false, fridayReminderEnabled: true },
    saturdayMs
  );
  assert.ok(offWithFriday.includes('الجمعة'));

  const countdown = formatSalawatReminderStatus(
    {
      ...DEFAULT_SALAWAT_REMINDER,
      enabled: true,
      intervalMinutes: 60,
      lastNotifiedAt: saturdayMs - 12 * 60_000,
    },
    saturdayMs
  );
  assert.ok(countdown.includes('48'));
});
