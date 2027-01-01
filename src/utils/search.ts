import { SearchResult } from '../types';

export function normalizeArabic(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') // remove tashkeel
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ـ/g, '')
    .trim();
}

export interface SearchableSource {
  surahs: { number: number; name: string; englishName: string; ayahCount: number }[];
  adhkar: { id: string; categoryId: string; text: string; reference: string }[];
  duas: { id: string; categoryId: string; title: string; text: string; source: string }[];
  stories: { id: string; title: string; category: string; excerpt: string }[];
  books: { id: string; title: string; author: string; category: string }[];
  episodes: { id: string; title: string; topic: string; description: string }[];
}

export function searchEncyclopedia(query: string, source: SearchableSource): SearchResult[] {
  const norm = normalizeArabic(query);
  if (!norm) return [];

  const results: SearchResult[] = [];

  for (const s of source.surahs) {
    if (
      normalizeArabic(s.name).includes(norm) ||
      s.englishName.toLowerCase().includes(norm) ||
      String(s.number) === norm
    ) {
      results.push({
        id: `surah-${s.number}`,
        section: 'quran',
        sectionLabel: 'المصحف الشريف',
        title: `سورة ${s.name}`,
        subtitle: `سورة رقم ${s.number} · ${s.ayahCount} آية`,
        targetId: s.number,
      });
    }
  }

  for (const d of source.adhkar) {
    if (normalizeArabic(d.text).includes(norm) || normalizeArabic(d.reference).includes(norm)) {
      results.push({
        id: `dhikr-${d.id}`,
        section: 'adhkar',
        sectionLabel: 'الأذكار',
        title: d.text.slice(0, 72) + (d.text.length > 72 ? '…' : ''),
        subtitle: d.reference,
        targetId: d.categoryId,
      });
    }
  }

  for (const d of source.duas) {
    if (
      normalizeArabic(d.title).includes(norm) ||
      normalizeArabic(d.text).includes(norm) ||
      normalizeArabic(d.source).includes(norm)
    ) {
      results.push({
        id: `dua-${d.id}`,
        section: 'duas',
        sectionLabel: 'الأدعية',
        title: d.title,
        subtitle: d.source,
        targetId: d.categoryId,
      });
    }
  }

  for (const st of source.stories) {
    if (normalizeArabic(st.title).includes(norm) || normalizeArabic(st.excerpt).includes(norm)) {
      results.push({
        id: `story-${st.id}`,
        section: 'stories',
        sectionLabel: 'القصص الدينية',
        title: st.title,
        subtitle: st.category,
        targetId: st.id,
      });
    }
  }

  for (const b of source.books) {
    if (
      normalizeArabic(b.title).includes(norm) ||
      normalizeArabic(b.author).includes(norm) ||
      normalizeArabic(b.category).includes(norm)
    ) {
      results.push({
        id: `book-${b.id}`,
        section: 'library',
        sectionLabel: 'المكتبة الإسلامية',
        title: b.title,
        subtitle: `${b.author} · ${b.category}`,
        targetId: b.id,
      });
    }
  }

  for (const ep of source.episodes) {
    if (normalizeArabic(ep.title).includes(norm) || normalizeArabic(ep.topic).includes(norm)) {
      results.push({
        id: `ep-${ep.id}`,
        section: 'media',
        sectionLabel: 'المرئيات والدروس',
        title: ep.title,
        subtitle: ep.topic,
        targetId: ep.id,
      });
    }
  }

  return results.slice(0, 36);
}
