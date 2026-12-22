import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeArabic, searchPlatform } from './search';
import { AppDatabase, SurahMeta } from '../types';

const sampleSurahs: SurahMeta[] = [
  { number: 1, name: 'الفاتحة', englishName: 'Al-Fatihah', revelationType: 'Meccan', ayahCount: 7, juz: 1, pageStart: 1 },
  { number: 18, name: 'الكهف', englishName: 'Al-Kahf', revelationType: 'Meccan', ayahCount: 110, juz: 15, pageStart: 293 },
];

const sampleDb: AppDatabase = {
  adhkar: [
    { id: 'a1', categoryId: 'morning', text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ', reference: 'مسلم', count: 1 },
  ],
  duas: [
    { id: 'd1', categoryId: 'quranic', title: 'دعاء طلب العلم', text: 'رَبِّ زِدْنِي عِلْمًا', source: 'سورة طه' },
  ],
  scholars: [
    { id: 's1', name: 'الشيخ عبد الرحمن المنصور', title: 'أستاذ التفسير', bio: 'نبذة', accentColor: '#0D4A3A', initials: 'ع م' },
  ],
  series: [],
  episodes: [
    {
      id: 'e1',
      title: 'تأملات في سورة الكهف',
      scholarId: 's1',
      seriesId: 'ser1',
      topic: 'تفسير القرآن',
      youtubeId: 'abc123',
      duration: '24:10',
      publishedAt: '2026-01-10',
      description: 'شرح قصة أصحاب الكهف',
    },
  ],
  stories: [
    {
      id: 'st1',
      title: 'قصة نبي الله موسى عليه السلام',
      category: 'قصص الأنبياء',
      excerpt: 'رحلة التوكل واليقين',
      content: ['فقرة'],
      lesson: 'التوكل',
      readMinutes: 5,
      createdAt: '2026-01-01',
    },
  ],
  books: [
    {
      id: 'b1',
      title: 'تفسير السعدي',
      author: 'عبد الرحمن بن ناصر السعدي',
      category: 'تفسير',
      description: 'تيسير الكريم الرحمن',
      pages: 960,
      coverTone: '#0D4A3A',
      sampleChapters: [],
    },
  ],
};

test('normalizes tashkeel, hamzas, and ta-marbuta', () => {
  assert.equal(normalizeArabic('أَصْبَحْنَا وَإِيمَانًا'), 'اصبحنا وايمانا');
  assert.equal(normalizeArabic('الفاتحة'), normalizeArabic('الفاتحه'));
});

test('finds matches across multiple sections simultaneously', () => {
  const results = searchPlatform('الكهف', sampleSurahs, sampleDb);
  assert.ok(results.some((r) => r.section === 'quran' && r.title.includes('الكهف')));
  assert.ok(results.some((r) => r.section === 'media' && r.title.includes('الكهف')));
});

test('finds adhkar even when query lacks tashkeel', () => {
  const results = searchPlatform('اصبحنا', sampleSurahs, sampleDb);
  assert.equal(results.length, 1);
  assert.equal(results[0].section, 'adhkar');
});

test('returns empty array for blank query', () => {
  assert.deepEqual(searchPlatform('   ', sampleSurahs, sampleDb), []);
});
