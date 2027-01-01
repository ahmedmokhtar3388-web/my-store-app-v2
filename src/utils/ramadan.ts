export interface RamadanCountdownState {
  phase: 'before_ramadan' | 'during_ramadan';
  targetYearHijri: number;
  title: string;
  subtitle: string;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const RAMADAN_STARTS: { hijriYear: number; start: Date; eidStart: Date; dateLabel: string }[] = [
  {
    hijriYear: 1447,
    start: new Date('2026-02-18T00:00:00+03:00'),
    eidStart: new Date('2026-03-20T00:00:00+03:00'),
    dateLabel: '١٨ فبراير ٢٠٢٦',
  },
  {
    hijriYear: 1448,
    start: new Date('2027-02-08T00:00:00+03:00'),
    eidStart: new Date('2027-03-10T00:00:00+03:00'),
    dateLabel: '٨ فبراير ٢٠٢٧',
  },
  {
    hijriYear: 1449,
    start: new Date('2028-01-28T00:00:00+03:00'),
    eidStart: new Date('2028-02-27T00:00:00+03:00'),
    dateLabel: '٢٨ يناير ٢٠٢٨',
  },
  {
    hijriYear: 1450,
    start: new Date('2029-01-16T00:00:00+03:00'),
    eidStart: new Date('2029-02-15T00:00:00+03:00'),
    dateLabel: '١٦ يناير ٢٠٢٩',
  },
];

function splitDiff(ms: number) {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return { days, hours, minutes, seconds };
}

function toArabicIndicYear(year: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(year).replace(/\d/g, (d) => digits[Number(d)]);
}

export function getRamadanCountdown(now: Date = new Date()): RamadanCountdownState {
  const nowMs = now.getTime();

  for (const entry of RAMADAN_STARTS) {
    if (nowMs < entry.start.getTime()) {
      return {
        phase: 'before_ramadan',
        targetYearHijri: entry.hijriYear,
        title: `العدّ التنازلي لشهر رمضان ${toArabicIndicYear(entry.hijriYear)} هـ`,
        subtitle: `بداية الشهر الفضيل فلكيًا · ${entry.dateLabel}`,
        ...splitDiff(entry.start.getTime() - nowMs),
      };
    }
    if (nowMs >= entry.start.getTime() && nowMs < entry.eidStart.getTime()) {
      return {
        phase: 'during_ramadan',
        targetYearHijri: entry.hijriYear,
        title: `رمضان مبارك ${toArabicIndicYear(entry.hijriYear)} هـ · المتبقي على عيد الفطر`,
        subtitle: 'تقبّل الله الصيام والقيام وصالح الأعمال',
        ...splitDiff(entry.eidStart.getTime() - nowMs),
      };
    }
  }

  const last = RAMADAN_STARTS[RAMADAN_STARTS.length - 1];
  return {
    phase: 'before_ramadan',
    targetYearHijri: last.hijriYear + 1,
    title: 'العدّ التنازلي لشهر رمضان المبارك',
    subtitle: 'اللهم بلغنا رمضان وأعنّا فيه على الصيام والقيام',
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  };
}
