import test from 'node:test';
import assert from 'node:assert/strict';
import { Weekday } from '@capacitor/local-notifications';
import { DEFAULT_SALAWAT_REMINDER } from './salawat';
import {
  SALAWAT_ALL_NOTIFICATION_IDS,
  SALAWAT_CHANNEL_ID,
  SALAWAT_FRIDAY_NOTIFICATION_ID,
  buildSalawatLocalNotificationPlans,
} from './salawatNotifications';
import { DEFAULT_SALAWAT_NOTIFICATION_BODY } from '../data/salawatData';

test('returns empty list when both periodic and Friday reminders are disabled', () => {
  const plans = buildSalawatLocalNotificationPlans(
    { ...DEFAULT_SALAWAT_REMINDER, enabled: false, fridayReminderEnabled: false },
    DEFAULT_SALAWAT_NOTIFICATION_BODY
  );
  assert.equal(plans.length, 0);
});

test('builds repeating cron schedules for 15m, 30m, 1h, and 3h intervals with sound and channel', () => {
  const fixedNow = new Date('2026-12-30T10:22:00');

  const plan15 = buildSalawatLocalNotificationPlans(
    { ...DEFAULT_SALAWAT_REMINDER, enabled: true, intervalMinutes: 15, fridayReminderEnabled: false },
    DEFAULT_SALAWAT_NOTIFICATION_BODY,
    fixedNow
  );
  assert.equal(plan15.length, 4);
  assert.deepEqual(
    plan15.map((n) => n.schedule?.on?.minute),
    [0, 15, 30, 45]
  );

  const plan30 = buildSalawatLocalNotificationPlans(
    { ...DEFAULT_SALAWAT_REMINDER, enabled: true, intervalMinutes: 30, fridayReminderEnabled: false },
    DEFAULT_SALAWAT_NOTIFICATION_BODY,
    fixedNow
  );
  assert.equal(plan30.length, 2);
  assert.deepEqual(
    plan30.map((n) => n.schedule?.on?.minute),
    [0, 30]
  );

  const plan60 = buildSalawatLocalNotificationPlans(
    { ...DEFAULT_SALAWAT_REMINDER, enabled: true, intervalMinutes: 60, fridayReminderEnabled: false },
    DEFAULT_SALAWAT_NOTIFICATION_BODY,
    fixedNow
  );
  assert.equal(plan60.length, 1);
  assert.equal(plan60[0].schedule?.on?.minute, 22);

  const plan180 = buildSalawatLocalNotificationPlans(
    { ...DEFAULT_SALAWAT_REMINDER, enabled: true, intervalMinutes: 180, fridayReminderEnabled: false },
    DEFAULT_SALAWAT_NOTIFICATION_BODY,
    fixedNow
  );
  assert.equal(plan180.length, 8);
  assert.deepEqual(
    plan180.map((n) => n.schedule?.on?.hour),
    [1, 4, 7, 10, 13, 16, 19, 22]
  );

  for (const notif of [...plan15, ...plan30, ...plan60, ...plan180]) {
    assert.equal(notif.channelId, SALAWAT_CHANNEL_ID);
    assert.equal(notif.sound, 'default');
    assert.equal(notif.body, DEFAULT_SALAWAT_NOTIFICATION_BODY);
    assert.equal(notif.isExactNotification, false);
    assert.ok(SALAWAT_ALL_NOTIFICATION_IDS.includes(notif.id));
  }
});

test('includes weekly Friday notification using Weekday.Friday = 6 and unique ids', () => {
  const plans = buildSalawatLocalNotificationPlans(
    { ...DEFAULT_SALAWAT_REMINDER, enabled: true, intervalMinutes: 60, fridayReminderEnabled: true },
    DEFAULT_SALAWAT_NOTIFICATION_BODY,
    new Date('2026-12-30T10:15:00')
  );
  const fridayNotif = plans.find((p) => p.id === SALAWAT_FRIDAY_NOTIFICATION_ID);
  assert.ok(fridayNotif);
  assert.equal(fridayNotif.schedule?.on?.weekday, Weekday.Friday);
  assert.equal(fridayNotif.schedule?.on?.hour, 9);
  assert.equal(fridayNotif.schedule?.on?.minute, 0);

  const ids = plans.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
});
