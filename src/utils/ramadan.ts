export interface HijriDateParts {
  year: number;
  month: number;
  day: number;
}

export interface RamadanCountdownState {
  isRamadan: boolean;
  targetHijriYear: number;
  ramadanDay: number | null;
  targetDate: Date;
  gregorianTargetLabel: string;
  hijriYearLabel: string;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

const DAY_MS = 86_400_000;

function createHijriFormatter(): Intl.DateTimeFormat {
  try {
    return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      timeZone: 'UTC',
    });
  } catch {
    return new Intl.DateTimeFormat('en-u-ca-islamic', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      timeZone: 'UTC',
    });
  }
}

const HIJRI_FORMATTER = createHijriFormatter();

export function getHijriParts(date: Date): HijriDateParts {
  const parts = HIJRI_FORMATTER.formatToParts(date);
  const year = Number(parts.find((p) => p.type === 'year')?.value ?? 1448);
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? 1);
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? 1);
  return { year, month, day };
}

/**
 * Finds the UTC midnight Date corresponding to the 1st day of the specified
 * Hijri year and month using the Umm al-Qura calendar (with fallback).
 */
export function findHijriMonthStartUTC(
  targetYear: number,
  targetMonth: number,
  referenceDate: Date
): Date {
  // Start searching from reference UTC midnight (up to 400 days forward).
  const refMidnightMs = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  );

  // Coarse jump using average lunar month length (29.530589 days) to avoid scanning hundreds of days.
  const current = getHijriParts(new Date(refMidnightMs));
  const currentMonthIndex = current.year * 12 + (current.month - 1);
  const targetMonthIndex = targetYear * 12 + (targetMonth - 1);
  const monthsDiff = targetMonthIndex - currentMonthIndex;
  const roughOffsetDays = Math.round(monthsDiff * 29.530589 - (current.day - 1));

  // Scan a generous window around the estimate to hit the exact 1st day of the target month.
  const startScan = roughOffsetDays - 10;
  const endScan = roughOffsetDays + 15;

  for (let offset = startScan; offset <= endScan; offset++) {
    const candidate = new Date(refMidnightMs + offset * DAY_MS);
    const h = getHijriParts(candidate);
    if (h.year === targetYear && h.month === targetMonth && h.day === 1) {
      return candidate;
    }
  }

  // Fallback linear scan up to 400 days forward if estimate missed (e.g., unusual fallback calendar).
  for (let offset = 0; offset <= 400; offset++) {
    const candidate = new Date(refMidnightMs + offset * DAY_MS);
    const h = getHijriParts(candidate);
    if (h.year === targetYear && h.month === targetMonth && h.day === 1) {
      return candidate;
    }
  }

  return new Date(refMidnightMs + Math.max(1, roughOffsetDays) * DAY_MS);
}

function formatArabicHijriYear(year: number): string {
  try {
    return new Intl.NumberFormat('ar-EG', { useGrouping: false }).format(year);
  } catch {
    return String(year);
  }
}

function formatArabicGregorianDate(date: Date): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function getRamadanCountdown(now: Date = new Date()): RamadanCountdownState {
  const hijri = getHijriParts(now);

  // Use local midnight of the target Gregorian date so countdown hits 00:00:00 at the user's local midnight.
  if (hijri.month === 9) {
    const eidStartUtc = findHijriMonthStartUTC(hijri.year, 10, now);
    const targetDate = new Date(
      eidStartUtc.getUTCFullYear(),
      eidStartUtc.getUTCMonth(),
      eidStartUtc.getUTCDate(),
      0,
      0,
      0,
      0
    );
    const totalMs = Math.max(0, targetDate.getTime() - now.getTime());
    const days = Math.floor(totalMs / DAY_MS);
    const hours = Math.floor((totalMs % DAY_MS) / 3_600_000);
    const minutes = Math.floor((totalMs % 3_600_000) / 60_000);
    const seconds = Math.floor((totalMs % 60_000) / 1_000);

    return {
      isRamadan: true,
      targetHijriYear: hijri.year,
      ramadanDay: hijri.day,
      targetDate,
      gregorianTargetLabel: formatArabicGregorianDate(eidStartUtc),
      hijriYearLabel: formatArabicHijriYear(hijri.year),
      days,
      hours,
      minutes,
      seconds,
      totalMs,
    };
  }

  const targetHijriYear = hijri.month < 9 ? hijri.year : hijri.year + 1;
  const ramadanStartUtc = findHijriMonthStartUTC(targetHijriYear, 9, now);
  const targetDate = new Date(
    ramadanStartUtc.getUTCFullYear(),
    ramadanStartUtc.getUTCMonth(),
    ramadanStartUtc.getUTCDate(),
    0,
    0,
    0,
    0
  );
  const totalMs = Math.max(0, targetDate.getTime() - now.getTime());
  const days = Math.floor(totalMs / DAY_MS);
  const hours = Math.floor((totalMs % DAY_MS) / 3_600_000);
  const minutes = Math.floor((totalMs % 3_600_000) / 60_000);
  const seconds = Math.floor((totalMs % 60_000) / 1_000);

  return {
    isRamadan: false,
    targetHijriYear,
    ramadanDay: null,
    targetDate,
    gregorianTargetLabel: formatArabicGregorianDate(ramadanStartUtc),
    hijriYearLabel: formatArabicHijriYear(targetHijriYear),
    days,
    hours,
    minutes,
    seconds,
    totalMs,
  };
}
