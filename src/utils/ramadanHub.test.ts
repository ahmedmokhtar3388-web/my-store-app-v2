import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFallbackImsakiyah,
  buildKhatmaPlan,
  calculateZakatAlFitr,
  computeKhatmaProgress,
  formatWhatsAppShareUrl,
  getNextFastingEvent,
  stripTzSuffix,
  subtractMinutes,
} from './ramadanHub';

test('stripTzSuffix and subtractMinutes handle Aladhan strings cleanly', () => {
  assert.equal(stripTzSuffix('05:13 (EET)'), '05:13');
  assert.equal(stripTzSuffix('5:04 (AST)'), '05:04');
  assert.equal(subtractMinutes('05:13 (EET)', 10), '05:03');
  assert.equal(subtractMinutes('00:05', 10), '23:55');
});

test('getNextFastingEvent targets Iftar during day and Imsak at night', () => {
  const timings = { fajr: '05:00', imsak: '04:50', maghrib: '18:00' };

  const morning = getNextFastingEvent(timings, new Date(2027, 1, 10, 12, 0, 0));
  assert.equal(morning.mode, 'iftar');
  assert.equal(morning.hours, 6);
  assert.equal(morning.minutes, 0);

  const night = getNextFastingEvent(timings, new Date(2027, 1, 10, 21, 50, 0));
  assert.equal(night.mode, 'imsak');
  assert.equal(night.hours, 7);
  assert.equal(night.minutes, 0);

  const preDawn = getNextFastingEvent(timings, new Date(2027, 1, 10, 3, 20, 0));
  assert.equal(preDawn.mode, 'imsak');
  assert.equal(preDawn.hours, 1);
  assert.equal(preDawn.minutes, 30);
});

test('buildKhatmaPlan generates accurate 30-day schedules for 1, 2, and 3 khatmas', () => {
  const plan1 = buildKhatmaPlan(1);
  assert.equal(plan1.length, 30);
  assert.equal(plan1[0].juzStart, 1);
  assert.equal(plan1[29].juzEnd, 30);

  const plan2 = buildKhatmaPlan(2);
  assert.equal(plan2.length, 30);
  assert.equal(plan2[0].juzStart, 1);
  assert.equal(plan2[0].juzEnd, 2);
  assert.ok(plan2[15].detail.includes('الختمة الثانية'));

  const plan3 = buildKhatmaPlan(3);
  assert.equal(plan3.length, 30);
  assert.ok(plan3[25].detail.includes('الختمة الثالثة'));
});

test('computeKhatmaProgress deduplicates and clamps properly', () => {
  const res = computeKhatmaProgress([1, 2, 2, 3, 99, 0]);
  assert.equal(res.completedCount, 3);
  assert.equal(res.percent, 10);
});

test('calculateZakatAlFitr handles invalid inputs safely', () => {
  assert.equal(calculateZakatAlFitr(35, 4), 140);
  assert.equal(calculateZakatAlFitr(-10, 5), 0);
  assert.equal(calculateZakatAlFitr(35, 0), 0);
  assert.equal(calculateZakatAlFitr(42.5, 3), 127.5);
});

test('buildFallbackImsakiyah produces 30 days and formatWhatsAppShareUrl encodes Arabic', () => {
  const rows = buildFallbackImsakiyah({
    id: 'eg-cairo',
    city: 'القاهرة',
    cityEn: 'Cairo',
    country: 'مصر',
    countryEn: 'Egypt',
    lat: 30.0444,
    lng: 31.2357,
    tzOffset: 2,
    method: 5,
  });
  assert.equal(rows.length, 30);
  assert.equal(rows[0].ramadanDay, 1);
  assert.ok(formatWhatsAppShareUrl('رمضان مبارك').startsWith('https://wa.me/?text='));
});
