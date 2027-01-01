import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOfflineBookHtml,
  filterBooks,
  filterEpisodes,
  filterStories,
  formatFileSize,
  getBookDownloadPath,
  getBookEmbedUrl,
  sanitizeDownloadFilename,
} from './library';
import { Book, Story, VideoEpisode } from '../types';

test('formatFileSize formats KB and MB cleanly in Arabic', () => {
  assert.equal(formatFileSize(undefined), '');
  assert.equal(formatFileSize(0), '');
  assert.equal(formatFileSize(512 * 1024), '512 ك.ب');
  assert.equal(formatFileSize(3.6 * 1024 * 1024), '3.6 م.ب');
  assert.equal(formatFileSize(24.2 * 1024 * 1024), '24 م.ب');
});

test('sanitizeDownloadFilename strips illegal chars and preserves Arabic', () => {
  assert.equal(sanitizeDownloadFilename('الرحيق: المختوم/PDF?'), 'الرحيق المختوم PDF.pdf');
  assert.equal(sanitizeDownloadFilename('   ', 'html'), 'mishkat-book.html');
});

test('book reader paths stay internal to our site', () => {
  assert.equal(getBookDownloadPath('book-raheeq'), '/api/books/book-raheeq/download');
  assert.equal(
    getBookEmbedUrl({ archiveId: 'sealed_nectar' }),
    'https://archive.org/embed/sealed_nectar?ui=embed'
  );
  assert.equal(getBookEmbedUrl({ embedUrl: 'https://evil.example/x' }), null);
});

test('filterBooks matches normalized Arabic title and author', () => {
  const sample: Book[] = [
    {
      id: 'b1',
      title: 'الأربعون النووية',
      author: 'الإمام النووي',
      category: 'حديث',
      description: 'متن جامع',
      pages: 120,
      coverTone: '#000',
      sampleChapters: [],
    },
    {
      id: 'b2',
      title: 'الرحيق المختوم',
      author: 'المباركفوري',
      category: 'سيرة',
      description: 'سيرة',
      pages: 520,
      coverTone: '#000',
      sampleChapters: [],
    },
  ];
  assert.equal(filterBooks(sample, 'all', 'الاربعون').length, 1);
  assert.equal(filterBooks(sample, 'سيرة', '').length, 1);
  assert.equal(filterBooks(sample, 'حديث', 'المباركفوري').length, 0);
});

test('filterStories and filterEpisodes respect category/topic/scholar/query', () => {
  const stories: Story[] = [
    {
      id: 's1',
      title: 'سفينة نوح',
      category: 'قصص الأنبياء',
      excerpt: 'دعوة وصبر',
      content: [],
      lesson: 'الصبر',
      readMinutes: 5,
      createdAt: '2025-01-01',
    },
  ];
  assert.equal(filterStories(stories, 'all', 'سفينة').length, 1);
  assert.equal(filterStories(stories, 'قصص الصحابة', '').length, 0);

  const eps: VideoEpisode[] = [
    {
      id: 'e1',
      title: 'قصة آدم عليه السلام',
      scholarId: 'scholar-awadi',
      seriesId: 'series-1',
      topic: 'قصص الأنبياء',
      youtubeId: 'abc12345678',
      duration: '12:00',
      publishedAt: '2025-01-01',
      description: 'وصف',
      channelName: 'الشيخ نبيل العوضي',
    },
  ];
  assert.equal(filterEpisodes(eps, 'الكل', 'all', 'ادم').length, 1);
  assert.equal(filterEpisodes(eps, 'سيرة نبوية', 'all', '').length, 0);
  assert.equal(filterEpisodes(eps, 'الكل', 'scholar-other', '').length, 0);
});

test('buildOfflineBookHtml escapes HTML and keeps RTL markup', () => {
  const html = buildOfflineBookHtml({
    id: 'b1',
    title: 'كتاب <اختبار>',
    author: 'مؤلف',
    category: 'رقائق',
    description: 'وصف',
    pages: 100,
    coverTone: '#000',
    sampleChapters: [{ heading: 'فصل 1', paragraphs: ['نص تجريبي'] }],
  });
  assert.ok(html.includes('dir="rtl"'));
  assert.ok(html.includes('كتاب &lt;اختبار&gt;'));
  assert.ok(html.includes('نص تجريبي'));
});
