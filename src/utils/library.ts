import { Book, Story, VideoEpisode } from '../types';
import { normalizeArabic } from './search';

export function formatFileSize(bytes?: number): string {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} ك.ب`;
  }
  const mb = bytes / (1024 * 1024);
  return `${mb >= 10 ? Math.round(mb) : mb.toFixed(1)} م.ب`;
}

export function sanitizeDownloadFilename(title: string, ext = 'pdf'): string {
  const cleaned = title
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  const safeBase = cleaned || 'mishkat-book';
  return `${safeBase}.${ext.replace(/^\./, '')}`;
}

export function getBookDownloadPath(bookId: string): string {
  return `/api/books/${encodeURIComponent(bookId)}/download`;
}

export function getBookPdfStreamPath(bookId: string): string {
  return `/api/books/${encodeURIComponent(bookId)}/pdf`;
}

export function getBookEmbedUrl(book: Pick<Book, 'archiveId' | 'embedUrl'>): string | null {
  if (book.embedUrl && book.embedUrl.startsWith('https://archive.org/embed/')) {
    return book.embedUrl;
  }
  if (book.archiveId) {
    return `https://archive.org/embed/${encodeURIComponent(book.archiveId)}?ui=embed`;
  }
  return null;
}

export function filterBooks(books: Book[], category: string, query: string): Book[] {
  const norm = normalizeArabic(query);
  return books.filter((b) => {
    if (category !== 'all' && b.category !== category) return false;
    if (
      norm &&
      !normalizeArabic(b.title).includes(norm) &&
      !normalizeArabic(b.author).includes(norm) &&
      !normalizeArabic(b.category).includes(norm)
    ) {
      return false;
    }
    return true;
  });
}

export function filterStories(stories: Story[], category: string, query: string): Story[] {
  const norm = normalizeArabic(query);
  return stories.filter((s) => {
    if (category !== 'all' && s.category !== category) return false;
    if (
      norm &&
      !normalizeArabic(s.title).includes(norm) &&
      !normalizeArabic(s.excerpt).includes(norm) &&
      !normalizeArabic(s.category).includes(norm)
    ) {
      return false;
    }
    return true;
  });
}

export function filterEpisodes(
  episodes: VideoEpisode[],
  topic: string,
  scholarId: string,
  query: string
): VideoEpisode[] {
  const norm = normalizeArabic(query);
  return episodes.filter((ep) => {
    if (topic !== 'الكل' && ep.topic !== topic) return false;
    if (scholarId !== 'all' && ep.scholarId !== scholarId) return false;
    if (
      norm &&
      !normalizeArabic(ep.title).includes(norm) &&
      !normalizeArabic(ep.description).includes(norm) &&
      !normalizeArabic(ep.channelName ?? '').includes(norm)
    ) {
      return false;
    }
    return true;
  });
}

export function buildOfflineBookHtml(book: Book): string {
  const escape = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const chaptersHtml = book.sampleChapters
    .map(
      (ch) => `
      <section class="chapter">
        <h2>${escape(ch.heading)}</h2>
        ${ch.paragraphs.map((p) => `<p>${escape(p)}</p>`).join('\n')}
      </section>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escape(book.title)} — مشكاة</title>
  <style>
    body { font-family: "Amiri", "Traditional Arabic", serif; background: #FAF7F0; color: #17201C; margin: 0; padding: 32px 18px; line-height: 2; }
    .sheet { max-width: 780px; margin: 0 auto; background: #FFFEFA; border: 1px solid #E5DCCB; border-radius: 12px; padding: 40px 36px; }
    .kicker { color: #A67C32; font-size: 14px; font-weight: bold; }
    h1 { color: #0D4A3A; font-size: 32px; margin: 8px 0 4px; }
    .author { color: #3D5A50; font-size: 18px; margin: 0 0 20px; }
    .desc { background: #F4EFE4; padding: 14px 18px; border-radius: 8px; font-size: 17px; }
    h2 { color: #0D4A3A; font-size: 24px; border-bottom: 1px solid #E5DCCB; padding-bottom: 6px; margin-top: 32px; }
    p { font-size: 20px; margin: 14px 0; }
    .footer { margin-top: 36px; padding-top: 16px; border-top: 1px solid #E5DCCB; color: #6B7280; font-size: 14px; text-align: center; }
  </style>
</head>
<body>
  <article class="sheet">
    <div class="kicker">مكتبة مشكاة الإسلامية · ${escape(book.category)} · ${book.pages} صفحة تقريبية</div>
    <h1>${escape(book.title)}</h1>
    <p class="author">تأليف: ${escape(book.author)}</p>
    <p class="desc">${escape(book.description)}</p>
    ${chaptersHtml}
    <div class="footer">تم حفظ هذه النسخة من منصة مشكاة للقراءة بدون إنترنت.</div>
  </article>
</body>
</html>`;
}
