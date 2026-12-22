import { SurahMeta } from '../types';

export const TOTAL_QURAN_VERSES = 6236;
export const TOTAL_QURAN_PAGES = 604;

export interface MemorizationSummary {
  totalMasteredVerses: number;
  overallPercentage: number;
  completedSurahs: number;
  inProgressSurahs: number;
}

export function getSurahMasteryPercent(
  masteredAyahs: number[] | undefined,
  ayahCount: number
): number {
  if (!masteredAyahs || masteredAyahs.length === 0 || ayahCount <= 0) return 0;
  const unique = new Set(masteredAyahs.filter((n) => n >= 1 && n <= ayahCount));
  return Math.min(100, Math.round((unique.size / ayahCount) * 100));
}

export function computeMemorizationSummary(
  memorizedMap: Record<number, number[]>,
  surahs: SurahMeta[]
): MemorizationSummary {
  let totalMasteredVerses = 0;
  let completedSurahs = 0;
  let inProgressSurahs = 0;

  for (const s of surahs) {
    const list = memorizedMap[s.number];
    if (!list || list.length === 0) continue;
    const valid = new Set(list.filter((n) => n >= 1 && n <= s.ayahCount));
    totalMasteredVerses += valid.size;
    if (valid.size >= s.ayahCount) {
      completedSurahs += 1;
    } else if (valid.size > 0) {
      inProgressSurahs += 1;
    }
  }

  const totalCount = surahs.reduce((sum, s) => sum + s.ayahCount, 0) || TOTAL_QURAN_VERSES;
  const overallPercentage = Number(((totalMasteredVerses / totalCount) * 100).toFixed(1));

  return {
    totalMasteredVerses,
    overallPercentage,
    completedSurahs,
    inProgressSurahs,
  };
}

export function computeDailyWirdPages(targetDays: number): number {
  const safeDays = Math.max(1, targetDays);
  return Math.max(1, Math.ceil(TOTAL_QURAN_PAGES / safeDays));
}

export function buildKhatmahIcsContent(timeHHMM: string, targetDays: number, title: string): string {
  const [hStr, mStr] = timeHHMM.split(':');
  const hh = String(Math.min(23, Math.max(0, Number(hStr) || 7))).padStart(2, '0');
  const mm = String(Math.min(59, Math.max(0, Number(mStr) || 0))).padStart(2, '0');

  const now = new Date();
  const y = now.getFullYear();
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const pages = computeDailyWirdPages(targetDays);

  const endDate = new Date(now);
  endDate.setHours(Number(hh), Number(mm) + 30, 0, 0);
  const endH = String(endDate.getHours()).padStart(2, '0');
  const endM = String(endDate.getMinutes()).padStart(2, '0');

  const stamp = `${y}${mo}${d}T${hh}${mm}00`;
  const stampEnd = `${y}${mo}${d}T${endH}${endM}00`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mishkat//Khatmah Reminder//AR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:mishkat-khatmah-${stamp}@mishkat.app`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${stamp}`,
    `DTEND:${stampEnd}`,
    `RRULE:FREQ=DAILY;COUNT=${Math.max(1, targetDays)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:وردك اليومي من القرآن الكريم (${pages} صفحات تقريبًا يوميًا) لختم المصحف خلال ${targetDays} يومًا عبر منصة مشكاة.`,
    'BEGIN:VALARM',
    'TRIGGER:-PT5M',
    'ACTION:DISPLAY',
    `DESCRIPTION:موعد وردك اليومي من القرآن الكريم`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeStreak(completedDays: string[], today: Date = new Date()): number {
  const set = new Set(completedDays);
  let streak = 0;
  const cursor = new Date(today);
  // Allow streak to stay alive if user completed yesterday and hasn't checked today yet
  if (!set.has(getTodayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (set.has(getTodayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
