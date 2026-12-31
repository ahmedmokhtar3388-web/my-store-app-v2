import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SALAWAT_REMINDER,
  createEmptySalawatStats,
  formatSalawatIntervalLabel,
  formatSalawatReminderStatus,
  incrementSalawatStats,
  isFridayDate,
  normalizeSalawatInterval,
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

test('normalizeSalawatInterval validates supported options and falls back safely', () => {
  assert.equal(normalizeSalawatInterval(15), 15);
  assert.equal(normalizeSalawatInterval(30), 30);
  assert.equal(normalizeSalawatInterval(60), 60);
  assert.equal(normalizeSalawatInterval(180), 180);
  assert.equal(normalizeSalawatInterval(120), 60);
  assert.equal(normalizeSalawatInterval(undefined), 60);
});

test('incrementSalawatStats updates both daily and total independently', () => {
  const start = createEmptySalawatStats('2026-12-30');
  const once = incrementSalawatStats(start, '2026-12-30', 1);
  const ten = incrementSalawatStats(once, '2026-12-30', 10);
  assert.deepEqual(ten, { total: 11, daily: 11, dailyDate: '2026-12-30' });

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
  assert.equal(isFridayDate(new Date('2026-12-25T10:00:00')), true);
  assert.equal(isFridayDate(new Date('2026-12-26T10:00:00')), false);
});

test('shouldTriggerSalawatReminder respects enabled flag, intervals (15/30/60/180), and Friday mode', () => {
  const saturdayMs = new Date('2026-12-26T10:00:00').getTime();
  const fridayMs = new Date('2026-12-25T10:00:00').getTime();

  assert.deepEqual(
    shouldTriggerSalawatReminder({ ...DEFAULT_SALAWAT_REMINDER, enabled: false, fridayReminderEnabled: true }, saturdayMs),
    { trigger: false, isFridaySpecial: false }
  );

  assert.deepEqual(
    shouldTriggerSalawatReminder({ ...DEFAULT_SALAWAT_REMINDER, enabled: false, fridayReminderEnabled: true }, fridayMs),
    { trigger: true, isFridaySpecial: true }
  );

  const cfg15 = {
    ...DEFAULT_SALAWAT_REMINDER,
    enabled: true,
    intervalMinutes: 15 as const,
    lastNotifiedAt: saturdayMs - 10 * 60_000,
  };
  assert.equal(shouldTriggerSalawatReminder(cfg15, saturdayMs).trigger, false);
  assert.equal(
    shouldTriggerSalawatReminder({ ...cfg15, lastNotifiedAt: saturdayMs - 15 * 60_000 }, saturdayMs).trigger,
    true
  );

  const cfg180 = {
    ...DEFAULT_SALAWAT_REMINDER,
    enabled: true,
    intervalMinutes: 180 as const,
    lastNotifiedAt: saturdayMs - 150 * 60_000,
  };
  assert.equal(shouldTriggerSalawatReminder(cfg180, saturdayMs).trigger, false);
  assert.equal(
    shouldTriggerSalawatReminder({ ...cfg180, lastNotifiedAt: saturdayMs - 181 * 60_000 }, saturdayMs).trigger,
    true
  );
});

test('formatSalawatReminderStatus and interval labels output natural Arabic strings', () => {
  assert.equal(formatSalawatIntervalLabel(15), 'كل 15 دقيقة');
  assert.equal(formatSalawatIntervalLabel(30), 'كل 30 دقيقة');
  assert.equal(formatSalawatIntervalLabel(60), 'كل ساعة');
  assert.equal(formatSalawatIntervalLabel(180), 'كل 3 ساعات');

  const saturdayMs = new Date('2026-12-26T10:00:00').getTime();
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

  const hoursCountdown = formatSalawatReminderStatus(
    {
      ...DEFAULT_SALAWAT_REMINDER,
      enabled: true,
      intervalMinutes: 180,
      lastNotifiedAt: saturdayMs - 30 * 60_000,
    },
    saturdayMs
  );
  assert.ok(hoursCountdown.includes('2 س و 30 د'));
});
