import { DAILY_AYAHS, DAILY_DUAS, DAILY_HADITHS, DailyAyah, DailyDua, DailyHadith } from '../data/dailyPicks';

export interface DailySelection {
  dateKey: string;
  ayah: DailyAyah;
  hadith: DailyHadith;
  dua: DailyDua;
  hijriDateLabel: string;
  gregorianDateLabel: string;
}

export function getDayNumberFromKey(dateKey: string): number {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return 0;
  }
  const [y, m, d] = parts;
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function getDailyPickIndex(dateKey: string, length: number, offset = 0, salt = 0): number {
  if (length <= 0) return 0;
  const dayNum = getDayNumberFromKey(dateKey);
  const raw = (dayNum + offset + salt) % length;
  return raw < 0 ? raw + length : raw;
}

export function getDailySelection(dateKey: string, offset = 0): DailySelection {
  const ayahIdx = getDailyPickIndex(dateKey, DAILY_AYAHS.length, offset, 0);
  const hadithIdx = getDailyPickIndex(dateKey, DAILY_HADITHS.length, offset, 5);
  const duaIdx = getDailyPickIndex(dateKey, DAILY_DUAS.length, offset, 11);

  const [y, m, d] = dateKey.split('-').map(Number);
  const safeDate =
    !Number.isNaN(y) && !Number.isNaN(m) && !Number.isNaN(d)
      ? new Date(y, m - 1, d, 12, 0, 0)
      : new Date();

  let hijriDateLabel = '';
  try {
    hijriDateLabel = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(safeDate);
  } catch {
    hijriDateLabel = '';
  }

  let gregorianDateLabel = dateKey;
  try {
    gregorianDateLabel = new Intl.DateTimeFormat('ar-EG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(safeDate);
  } catch {
    gregorianDateLabel = dateKey;
  }

  return {
    dateKey,
    ayah: DAILY_AYAHS[ayahIdx],
    hadith: DAILY_HADITHS[hadithIdx],
    dua: DAILY_DUAS[duaIdx],
    hijriDateLabel,
    gregorianDateLabel,
  };
}
