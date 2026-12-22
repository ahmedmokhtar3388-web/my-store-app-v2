import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildKhatmahIcsContent,
  computeDailyWirdPages,
  computeMemorizationSummary,
  computeStreak,
  getSurahMasteryPercent,
} from './khatmah';
import { SurahMeta } from '../types';

const sampleSurahs: SurahMeta[] = [
  { number: 1, name: 'الفاتحة', englishName: 'Al-Fatihah', revelationType: 'Meccan', ayahCount: 7, juz: 1, pageStart: 1 },
  { number: 112, name: 'الإخلاص', englishName: 'Al-Ikhlas', revelationType: 'Meccan', ayahCount: 4, juz: 30, pageStart: 604 },
  { number: 114, name: 'الناس', englishName: 'An-Nas', revelationType: 'Meccan', ayahCount: 6, juz: 30, pageStart: 604 },
];

test('calculates surah mastery percentage ignoring duplicates and out-of-range ayahs', () => {
  assert.equal(getSurahMasteryPercent([1, 2, 2, 3, 99], 6), 50);
  assert.equal(getSurahMasteryPercent([1, 2, 3, 4], 4), 100);
  assert.equal(getSurahMasteryPercent([], 4), 0);
});

test('computes overall memorization summary accurately', () => {
  const summary = computeMemorizationSummary(
    {
      1: [1, 2, 3, 4, 5, 6, 7], // completed (7/7)
      112: [1, 2], // in progress (2/4)
    },
    sampleSurahs
  );
  assert.equal(summary.totalMasteredVerses, 9);
  assert.equal(summary.completedSurahs, 1);
  assert.equal(summary.inProgressSurahs, 1);
  assert.equal(summary.overallPercentage, 52.9);
});

test('computes daily wird pages and generates valid .ics reminder event', () => {
  assert.equal(computeDailyWirdPages(30), 21);
  assert.equal(computeDailyWirdPages(60), 11);
  const ics = buildKhatmahIcsContent('06:30', 30, 'موعد الختمة اليومي');
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('RRULE:FREQ=DAILY;COUNT=30'));
  assert.ok(ics.includes('T063000'));
});

test('computes daily reading streak accurately across consecutive days', () => {
  const today = new Date(2026, 11, 21);
  assert.equal(computeStreak(['2026-12-21', '2026-12-20', '2026-12-19'], today), 3);
  assert.equal(computeStreak(['2026-12-20', '2026-12-19'], today), 2);
  assert.equal(computeStreak(['2026-12-18'], today), 0);
});
