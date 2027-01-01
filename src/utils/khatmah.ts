import { SurahMeta } from '../types';

export const TOTAL_QURAN_PAGES = 604;
export const TOTAL_QURAN_AYAHS = 6236;

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeStreak(completedDays: string[], now: Date = new Date()): number {
  if (!completedDays.length) return 0;
  const unique = new Set(completedDays);
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = getTodayKey(cursor);
  if (!unique.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!unique.has(getTodayKey(cursor))) return 0;
  }
  let streak = 0;
  while (unique.has(getTodayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getDailyWirdPages(targetDays: number): number {
  const safeDays = Math.max(1, Math.min(365, Math.round(targetDays || 30)));
  return Math.ceil(TOTAL_QURAN_PAGES / safeDays);
}

export function getSurahMasteryPercent(
  masteredAyahs: number[] | undefined,
  ayahCount: number
): number {
  if (!masteredAyahs || !masteredAyahs.length || ayahCount <= 0) return 0;
  const valid = new Set(
    masteredAyahs.filter((n) => Number.isInteger(n) && n >= 1 && n <= ayahCount)
  );
  return Math.min(100, Math.round((valid.size / ayahCount) * 100));
}

export function getMemorizationSummary(
  memorizedMap: Record<number, number[]>,
  surahs: SurahMeta[]
): {
  masteredAyahs: number;
  totalAyahs: number;
  completedSurahs: number;
  totalSurahs: number;
  overallPercent: number;
} {
  let masteredAyahs = 0;
  let completedSurahs = 0;
  const totalAyahs = surahs.reduce((sum, s) => sum + s.ayahCount, 0) || TOTAL_QURAN_AYAHS;

  for (const s of surahs) {
    const valid = new Set(
      (memorizedMap[s.number] ?? []).filter(
        (n) => Number.isInteger(n) && n >= 1 && n <= s.ayahCount
      )
    );
    masteredAyahs += valid.size;
    if (valid.size >= s.ayahCount && s.ayahCount > 0) completedSurahs += 1;
  }

  return {
    masteredAyahs,
    totalAyahs,
    completedSurahs,
    totalSurahs: surahs.length,
    overallPercent: totalAyahs > 0 ? Math.min(100, Math.round((masteredAyahs / totalAyahs) * 100)) : 0,
  };
}

export function buildKhatmahIcs(label: string, timeHHMM: string, targetDays: number): string {
  const [hhStr, mmStr] = timeHHMM.split(':');
  const hh = String(Math.max(0, Math.min(23, Number(hhStr) || 6))).padStart(2, '0');
  const mm = String(Math.max(0, Math.min(59, Number(mmStr) || 30))).padStart(2, '0');
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const pages = getDailyWirdPages(targetDays);

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mishkat Islamic Encyclopedia//Khatmah Reminder//AR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:mishkat-khatmah-${y}${m}${d}-${hh}${mm}@mishkat`,
    `DTSTAMP:${y}${m}${d}T${hh}${mm}00Z`,
    `DTSTART:${y}${m}${d}T${hh}${mm}00`,
    `DTEND:${y}${m}${d}T${hh}${String(Math.min(59, Number(mm) + 20)).padStart(2, '0')}00`,
    `RRULE:FREQ=DAILY;COUNT=${Math.max(1, targetDays)}`,
    `SUMMARY:${label}`,
    `DESCRIPTION:ورد القرآن اليومي (${pages} صفحات تقريبًا) عبر منصة مشكاة.`,
    'BEGIN:VALARM',
    'TRIGGER:-PT0M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${label}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
