import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAyahAudioUrl,
  getFirstAvailableSurah,
  getFullSurahAudioUrl,
  getNextAvailableSurah,
  isSurahAvailableForReciter,
  RECITERS,
} from '../data/quranMeta';

test('RECITERS contains all 12 requested sheikhs with unique ids', () => {
  const ids = new Set(RECITERS.map((r) => r.id));
  assert.equal(ids.size, RECITERS.length);
  assert.ok(RECITERS.length >= 16);

  const requiredNames = [
    'محمود الشحات',
    'سيد سعيد',
    'أحمد نعينع',
    'محمد محمود الطبلاوي',
    'راغب مصطفى غلوش',
    'السيد متولي عبد العال',
    'السعيد عبد الصمد الزناتي',
    'ناصر القطامي',
    'ياسر الدوسري',
    'ماهر المعيقلي',
    'سعد الغامدي',
    'محمود علي البنا',
  ];

  for (const name of requiredNames) {
    assert.ok(
      RECITERS.some((r) => r.name.includes(name)),
      `Missing requested reciter: ${name}`
    );
  }
});

test('resolves EveryAyah ayah URLs and mp3quran/archive full-surah URLs properly', () => {
  assert.equal(
    getAyahAudioUrl('ar.nasseralqatami', 1, 1, 1),
    'https://everyayah.com/data/Nasser_Alqatami_128kbps/001001.mp3'
  );
  assert.equal(
    getAyahAudioUrl('ar.abdulbasitmurattal', 1, 1, 1),
    'https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/001001.mp3'
  );
  assert.equal(
    getFullSurahAudioUrl('ar.yasseraldossari', 36),
    'https://cdn.mp3quran.net/audio/yasser-dosari/r1/036.mp3'
  );
  assert.equal(
    getFullSurahAudioUrl('archive.mahmoudshahat', 1),
    'https://archive.org/download/Mahmoud-Shahat-Anwar/001.mp3'
  );
  assert.ok(
    getFullSurahAudioUrl('archive.raghebghalwash', 2).startsWith(
      'https://archive.org/download/20230824_20230824_1659/'
    )
  );
  assert.ok(
    getFullSurahAudioUrl('archive.saeedzanati', 1).startsWith(
      'https://archive.org/download/zanati/'
    )
  );
});

test('handles partial archival surah availability and next-surah advancement', () => {
  assert.equal(isSurahAvailableForReciter('ar.saadghamdi', 1), true);
  assert.equal(isSurahAvailableForReciter('archive.raghebghalwash', 1), false);
  assert.equal(isSurahAvailableForReciter('archive.raghebghalwash', 2), true);
  assert.equal(getFirstAvailableSurah('archive.raghebghalwash'), 2);
  assert.equal(getNextAvailableSurah('archive.raghebghalwash', 4), 7);
  assert.equal(getNextAvailableSurah('ar.nasseralqatami', 114), null);
});
