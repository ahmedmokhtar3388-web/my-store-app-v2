import { DAILY_AYAHS, DAILY_DUAS, DAILY_HADITHS } from '../data/dailyPicks';

export function getDailyPickIndex(dateKey: string, length: number, offset = 0): number {
  if (length <= 0) return 0;
  let hash = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const idx = (hash + offset) % length;
  return idx < 0 ? idx + length : idx;
}

export function formatHijriDateLabel(dateKey: string): string {
  try {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(dt);
  } catch {
    return '';
  }
}

export function getDailySelection(dateKey: string, offset = 0) {
  return {
    ayah: DAILY_AYAHS[getDailyPickIndex(dateKey, DAILY_AYAHS.length, offset)],
    hadith: DAILY_HADITHS[getDailyPickIndex(dateKey, DAILY_HADITHS.length, offset)],
    dua: DAILY_DUAS[getDailyPickIndex(dateKey, DAILY_DUAS.length, offset)],
    hijriDateLabel: formatHijriDateLabel(dateKey),
    gregorianDateLabel: dateKey,
  };
}
