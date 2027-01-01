import assert from 'node:assert/strict';
import test from 'node:test';
import { PRESET_CITIES, calculatePrayerTimes, formatRemainingArabic, formatTimeArabic12 } from './prayerTimes';
import { getRamadanCountdown } from './ramadan';
import { getDailyPickIndex, getDailySelection } from './dailyPicks';
import { normalizeArabic, searchEncyclopedia } from './search';
import { RECITERS, getFullSurahAudioUrl, getNextAvailableSurah } from '../data/reciters';
import { GREETING_CARDS } from '../data/greetingCards';
import { GREETING_NAME_FONTS, getExportDimensions, resolveCardPalette } from './greetingCardCanvas';
import { SURAHS_META } from '../data/quranMeta';
import { SEED_DATABASE } from '../data/seedData';

test('prayer times return valid HH:MM format', () => {
  const city = PRESET_CITIES[0];
  const res = calculatePrayerTimes(city.lat, city.lng, city.tzOffset, new Date(2026, 4, 15, 10, 0));
  assert.match(res.fajr, /^\d{2}:\d{2}$/);
  assert.match(res.maghrib, /^\d{2}:\d{2}$/);
  assert.match(formatTimeArabic12('13:05'), /01:05 م/);
  assert.equal(formatRemainingArabic(90), '1 س و 30 د');
});

test('ramadan countdown detects before and during phases', () => {
  const before = getRamadanCountdown(new Date('2026-01-10T00:00:00Z'));
  assert.equal(before.phase, 'before_ramadan');
  assert.ok(before.days > 0);
  const during = getRamadanCountdown(new Date('2026-02-25T12:00:00+03:00'));
  assert.equal(during.phase, 'during_ramadan');
});

test('daily picks rotate deterministically with offset', () => {
  assert.equal(getDailyPickIndex('2026-06-01', 7, 0), getDailyPickIndex('2026-06-01', 7, 0));
  const a = getDailySelection('2026-06-01', 0);
  const b = getDailySelection('2026-06-01', 1);
  assert.notEqual(a.ayah.text, b.ayah.text);
});

test('arabic search matches without diacritics', () => {
  assert.equal(normalizeArabic('الفَاتِحَة'), 'الفاتحه');
  const results = searchEncyclopedia('الفاتحه', {
    surahs: SURAHS_META,
    adhkar: SEED_DATABASE.adhkar,
    duas: SEED_DATABASE.duas,
    stories: SEED_DATABASE.stories,
    books: SEED_DATABASE.books,
    episodes: SEED_DATABASE.episodes,
  });
  assert.ok(results.some((r) => r.section === 'quran' && r.targetId === 1));
});

test('reciters include all 16 reciters with valid audio urls', () => {
  assert.equal(RECITERS.length, 16);
  const alafasy = RECITERS[0];
  assert.match(getFullSurahAudioUrl(alafasy, 1) ?? '', /001\.mp3$/);
  const shahat = RECITERS.find((r) => r.id === 'shahat')!;
  assert.equal(getFullSurahAudioUrl(shahat, 2), null);
  assert.equal(getNextAvailableSurah(shahat, 1), 12);
});

test('greeting cards have 5 per category and use site fonts only', () => {
  assert.equal(GREETING_CARDS.length, 20);
  for (const cat of ['ramadan', 'eid', 'friday', 'general']) {
    assert.equal(GREETING_CARDS.filter((c) => c.category === cat).length, 5);
  }
  for (const font of GREETING_NAME_FONTS) {
    assert.match(font.family, /Amiri|Cairo/);
  }
  assert.deepEqual(getExportDimensions('square'), { width: 1080, height: 1080 });
  assert.deepEqual(getExportDimensions('story'), { width: 1080, height: 1920 });
  assert.ok(resolveCardPalette(GREETING_CARDS[0], 'royal-emerald').palette.bgTop);
});
