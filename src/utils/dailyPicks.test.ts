import test from 'node:test';
import assert from 'node:assert/strict';
import { getDailyPickIndex, getDailySelection } from './dailyPicks';

test('getDailyPickIndex is deterministic for the same date key', () => {
  const a = getDailyPickIndex('2026-12-22', 15, 0, 0);
  const b = getDailyPickIndex('2026-12-22', 15, 0, 0);
  assert.equal(a, b);
});

test('getDailySelection rotates picks on consecutive days', () => {
  const day1 = getDailySelection('2026-12-22');
  const day2 = getDailySelection('2026-12-23');
  assert.notEqual(day1.ayah.text, day2.ayah.text);
  assert.notEqual(day1.hadith.text, day2.hadith.text);
  assert.notEqual(day1.dua.text, day2.dua.text);
});

test('getDailyPickIndex wraps safely for negative and large offsets', () => {
  const idx = getDailyPickIndex('2026-12-22', 15, -31, 0);
  assert.ok(idx >= 0 && idx < 15);
  const next = getDailySelection('2026-12-22', 1);
  const tomorrow = getDailySelection('2026-12-23', 0);
  assert.equal(next.ayah.text, tomorrow.ayah.text);
});
