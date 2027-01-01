import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildKhatmahIcs,
  computeStreak,
  getDailyWirdPages,
  getMemorizationSummary,
  getSurahMasteryPercent,
} from './khatmah';
import { SURAHS_META } from '../data/quranMeta';

test('new user memorization starts at 0%', () => {
  const summary = getMemorizationSummary({}, SURAHS_META);
  assert.equal(summary.masteredAyahs, 0);
  assert.equal(summary.completedSurahs, 0);
  assert.equal(summary.overallPercent, 0);
  assert.equal(getSurahMasteryPercent(undefined, 7), 0);
});

test('computes surah mastery percentage accurately', () => {
  assert.equal(getSurahMasteryPercent([1, 2, 3, 4, 5, 6, 7], 7), 100);
  assert.equal(getSurahMasteryPercent([1, 2, 999], 7), 29);
});

test('computes daily wird pages and streak', () => {
  assert.equal(getDailyWirdPages(30), 21);
  assert.equal(computeStreak(['2026-05-01', '2026-05-02', '2026-05-03'], new Date(2026, 4, 3)), 3);
  assert.equal(computeStreak([], new Date(2026, 4, 3)), 0);
});

test('generates valid ICS calendar text', () => {
  const ics = buildKhatmahIcs('ورد الفجر', '06:30', 30);
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /SUMMARY:ورد الفجر/);
  assert.match(ics, /END:VCALENDAR/);
});
