import { AppDatabase, SearchResult, SurahMeta } from '../types';

/** Normalize Arabic text by stripping tashkeel and unifying hamzas/ta-marbuta for forgiving search. */
export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export function searchPlatform(
  rawQuery: string,
  surahs: SurahMeta[],
  db: AppDatabase,
  maxPerSection = 4
): SearchResult[] {
  const query = normalizeArabic(rawQuery);
  if (!query) return [];

  const results: SearchResult[] = [];

  const matchedSurahs = surahs
    .filter(
      (s) =>
        normalizeArabic(s.name).includes(query) ||
        normalizeArabic(s.englishName).includes(query) ||
        String(s.number) === query
    )
    .slice(0, maxPerSection);
  for (const s of matchedSurahs) {
    results.push({
      id: `surah-${s.number}`,
      section: 'quran',
      sectionLabel: 'المصحف الشريف',
      title: `سورة ${s.name}`,
      subtitle: `${s.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} · ${s.ayahCount} آية`,
      targetId: s.number,
    });
  }

  const matchedAdhkar = db.adhkar
    .filter(
      (d) =>
        normalizeArabic(d.text).includes(query) ||
        normalizeArabic(d.reference).includes(query)
    )
    .slice(0, maxPerSection);
  for (const d of matchedAdhkar) {
    results.push({
      id: `dhikr-${d.id}`,
      section: 'adhkar',
      sectionLabel: 'الأذكار',
      title: d.text.slice(0, 72) + (d.text.length > 72 ? '…' : ''),
      subtitle: `${d.reference} · ${d.count} مرات`,
      targetId: d.categoryId,
    });
  }

  const matchedDuas = db.duas
    .filter(
      (d) =>
        normalizeArabic(d.title).includes(query) ||
        normalizeArabic(d.text).includes(query) ||
        normalizeArabic(d.source).includes(query)
    )
    .slice(0, maxPerSection);
  for (const d of matchedDuas) {
    results.push({
      id: `dua-${d.id}`,
      section: 'duas',
      sectionLabel: 'الأدعية',
      title: d.title,
      subtitle: d.text.slice(0, 75) + (d.text.length > 75 ? '…' : ''),
      targetId: d.categoryId,
    });
  }

  const matchedStories = db.stories
    .filter(
      (st) =>
        normalizeArabic(st.title).includes(query) ||
        normalizeArabic(st.excerpt).includes(query) ||
        normalizeArabic(st.category).includes(query)
    )
    .slice(0, maxPerSection);
  for (const st of matchedStories) {
    results.push({
      id: `story-${st.id}`,
      section: 'stories',
      sectionLabel: 'القصص الدينية',
      title: st.title,
      subtitle: `${st.category} · قراءة ${st.readMinutes} دقائق`,
      targetId: st.id,
    });
  }

  const matchedBooks = db.books
    .filter(
      (b) =>
        normalizeArabic(b.title).includes(query) ||
        normalizeArabic(b.author).includes(query) ||
        normalizeArabic(b.category).includes(query)
    )
    .slice(0, maxPerSection);
  for (const b of matchedBooks) {
    results.push({
      id: `book-${b.id}`,
      section: 'library',
      sectionLabel: 'المكتبة',
      title: b.title,
      subtitle: `${b.author} · ${b.category}`,
      targetId: b.id,
    });
  }

  const matchedEpisodes = db.episodes
    .filter(
      (ep) =>
        normalizeArabic(ep.title).includes(query) ||
        normalizeArabic(ep.topic).includes(query) ||
        normalizeArabic(ep.description).includes(query)
    )
    .slice(0, maxPerSection);
  for (const ep of matchedEpisodes) {
    results.push({
      id: `ep-${ep.id}`,
      section: 'media',
      sectionLabel: 'المرئيات',
      title: ep.title,
      subtitle: `${ep.topic} · ${ep.duration}`,
      targetId: ep.id,
    });
  }

  const matchedScholars = db.scholars
    .filter((sc) => normalizeArabic(sc.name).includes(query) || normalizeArabic(sc.title).includes(query))
    .slice(0, 2);
  for (const sc of matchedScholars) {
    results.push({
      id: `scholar-${sc.id}`,
      section: 'media',
      sectionLabel: 'العلماء والدعاة',
      title: sc.name,
      subtitle: sc.title,
      targetId: `scholar:${sc.id}`,
    });
  }

  return results;
}
