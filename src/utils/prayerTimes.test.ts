import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePrayerTimes, formatRemainingArabic, formatTimeArabic12 } from './prayerTimes';

test('calculates chronological prayer times for Makkah', () => {
  const sampleDate = new Date(2026, 2, 21, 10, 0, 0); // March 21, 10:00 AM
  const schedule = calculatePrayerTimes(21.4225, 39.8262, 3, sampleDate);

  const toMinutes = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };

  assert.ok(toMinutes(schedule.fajr) < toMinutes(schedule.sunrise));
  assert.ok(toMinutes(schedule.sunrise) < toMinutes(schedule.dhuhr));
  assert.ok(toMinutes(schedule.dhuhr) < toMinutes(schedule.asr));
  assert.ok(toMinutes(schedule.asr) < toMinutes(schedule.maghrib));
  assert.ok(toMinutes(schedule.maghrib) < toMinutes(schedule.isha));
  assert.equal(schedule.nextPrayer.key, 'dhuhr');
  assert.ok(schedule.nextPrayer.minutesRemaining > 0);
});

test('wraps next prayer to Fajr after Isha', () => {
  const lateNight = new Date(2026, 2, 21, 23, 30, 0);
  const schedule = calculatePrayerTimes(30.0444, 31.2357, 2, lateNight);
  assert.equal(schedule.nextPrayer.key, 'fajr');
  assert.ok(schedule.nextPrayer.minutesRemaining > 120);
});

test('formats Arabic 12-hour times and remaining duration', () => {
  assert.equal(formatTimeArabic12('05:14'), '05:14 ص');
  assert.equal(formatTimeArabic12('17:45'), '05:45 م');
  assert.equal(formatTimeArabic12('00:10'), '12:10 ص');
  assert.equal(formatTimeArabic12('12:00'), '12:00 م');
  assert.equal(formatRemainingArabic(45), '45 دقيقة');
  assert.equal(formatRemainingArabic(9), '9 دقائق');
  assert.equal(formatRemainingArabic(125), '2 س و 5 د');
});
