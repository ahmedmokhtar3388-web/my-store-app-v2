import { calculatePrayerTimes } from './prayerTimes';

export type KhatmaGoal = 1 | 2 | 3;

export interface KhatmaDayPlan {
  day: number;
  label: string;
  juzStart: number;
  juzEnd: number;
  detail: string;
}

export interface ImsakiyahDayRow {
  ramadanDay: number;
  gregorianDate: string;
  weekdayAr: string;
  imsak: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  isToday: boolean;
}

export interface RamadanCityOption {
  id: string;
  city: string;
  cityEn: string;
  country: string;
  countryEn: string;
  lat: number;
  lng: number;
  tzOffset: number;
  method: number; // Aladhan method
}

export interface FastingCountdown {
  mode: 'iftar' | 'imsak';
  label: string;
  targetTime: string;
  hours: number;
  minutes: number;
  seconds: number;
}

const ARABIC_WEEKDAYS = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

const JUZ_NAMES = [
  'الأول',
  'الثاني',
  'الثالث',
  'الرابع',
  'الخامس',
  'السادس',
  'السابع',
  'الثامن',
  'التاسع',
  'العاشر',
  'الحادي عشر',
  'الثاني عشر',
  'الثالث عشر',
  'الرابع عشر',
  'الخامس عشر',
  'السادس عشر',
  'السابع عشر',
  'الثامن عشر',
  'التاسع عشر',
  'العشرون',
  'الحادي والعشرون',
  'الثاني والعشرون',
  'الثالث والعشرون',
  'الرابع والعشرون',
  'الخامس والعشرون',
  'السادس والعشرون',
  'السابع والعشرون',
  'الثامن والعشرون',
  'التاسع والعشرون',
  'الثلاثون',
];

export function stripTzSuffix(raw: string): string {
  const match = raw.match(/(\d{1,2}:\d{2})/);
  if (!match) return '00:00';
  const [h, m] = match[1].split(':');
  return `${String(Number(h)).padStart(2, '0')}:${String(Number(m)).padStart(2, '0')}`;
}

export function subtractMinutes(hhmm: string, mins: number): string {
  const [h, m] = stripTzSuffix(hhmm).split(':').map(Number);
  let total = h * 60 + m - mins;
  if (total < 0) total += 24 * 60;
  total %= 24 * 60;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function getNextFastingEvent(
  timings: { fajr: string; imsak?: string; maghrib: string },
  now: Date = new Date()
): FastingCountdown {
  const fajrStr = stripTzSuffix(timings.imsak || timings.fajr);
  const maghribStr = stripTzSuffix(timings.maghrib);
  const [fh, fm] = fajrStr.split(':').map(Number);
  const [mh, mm] = maghribStr.split(':').map(Number);

  const nowSecs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const fajrSecs = fh * 3600 + fm * 60;
  const maghribSecs = mh * 3600 + mm * 60;

  let mode: 'iftar' | 'imsak';
  let diffSecs: number;
  let targetTime: string;

  if (nowSecs < fajrSecs) {
    mode = 'imsak';
    targetTime = fajrStr;
    diffSecs = fajrSecs - nowSecs;
  } else if (nowSecs < maghribSecs) {
    mode = 'iftar';
    targetTime = maghribStr;
    diffSecs = maghribSecs - nowSecs;
  } else {
    mode = 'imsak';
    targetTime = fajrStr;
    diffSecs = 24 * 3600 - nowSecs + fajrSecs;
  }

  const hours = Math.floor(diffSecs / 3600);
  const minutes = Math.floor((diffSecs % 3600) / 60);
  const seconds = diffSecs % 60;

  return {
    mode,
    label: mode === 'iftar' ? 'المتبقي على أذان المغرب (الإفطار)' : 'المتبقي على الإمساك وأذان الفجر',
    targetTime,
    hours,
    minutes,
    seconds,
  };
}

export function buildKhatmaPlan(goal: KhatmaGoal): KhatmaDayPlan[] {
  const days: KhatmaDayPlan[] = [];
  for (let d = 1; d <= 30; d += 1) {
    if (goal === 1) {
      days.push({
        day: d,
        label: `اليوم ${d}`,
        juzStart: d,
        juzEnd: d,
        detail: `الجزء ${JUZ_NAMES[d - 1]} (4 صفحات بعد كل صلاة تقريبًا)`,
      });
    } else if (goal === 2) {
      const a = ((d - 1) * 2) % 30;
      const b = (a + 1) % 30;
      const khatmaNo = d <= 15 ? 'الختمة الأولى' : 'الختمة الثانية';
      days.push({
        day: d,
        label: `اليوم ${d}`,
        juzStart: a + 1,
        juzEnd: b + 1,
        detail: `${khatmaNo}: الجزءان ${JUZ_NAMES[a]} و${JUZ_NAMES[b]}`,
      });
    } else {
      const start = ((d - 1) * 3) % 30;
      const end = (start + 2) % 30;
      const khatmaNo = d <= 10 ? 'الختمة الأولى' : d <= 20 ? 'الختمة الثانية' : 'الختمة الثالثة';
      days.push({
        day: d,
        label: `اليوم ${d}`,
        juzStart: start + 1,
        juzEnd: end + 1,
        detail: `${khatmaNo}: الأجزاء ${start + 1} – ${end + 1} (3 أجزاء)`,
      });
    }
  }
  return days;
}

export function computeKhatmaProgress(completedDays: number[]): {
  completedCount: number;
  percent: number;
} {
  const unique = new Set(completedDays.filter((d) => Number.isInteger(d) && d >= 1 && d <= 30));
  const completedCount = unique.size;
  const percent = Math.round((completedCount / 30) * 100);
  return { completedCount, percent };
}

export function calculateZakatAlFitr(perPerson: number, familyMembers: number): number {
  const safePer = Number.isFinite(perPerson) && perPerson > 0 ? perPerson : 0;
  const safeMembers = Number.isFinite(familyMembers) && familyMembers > 0 ? Math.floor(familyMembers) : 0;
  return Math.round(safePer * safeMembers * 100) / 100;
}

export function getActiveRamadanDayNumber(now: Date = new Date()): number {
  // Ramadan 1448 starts ~2027-02-08
  const ramadan1448Start = new Date('2027-02-08T00:00:00+02:00');
  const diffDays = Math.floor((now.getTime() - ramadan1448Start.getTime()) / 86_400_000);
  if (diffDays >= 0 && diffDays < 30) {
    return diffDays + 1;
  }
  // Outside Ramadan, map cleanly to 1..30 based on current date so daily card rotates naturally
  return ((now.getDate() - 1) % 30) + 1;
}

export function buildFallbackImsakiyah(
  city: RamadanCityOption,
  now: Date = new Date()
): ImsakiyahDayRow[] {
  const baseDate = new Date('2027-02-08T12:00:00');
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  return Array.from({ length: 30 }, (_, idx) => {
    const dt = new Date(baseDate.getTime() + idx * 86_400_000);
    const sched = calculatePrayerTimes(city.lat, city.lng, city.tzOffset, dt);
    const dateIso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    const dd = String(dt.getDate()).padStart(2, '0');
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    return {
      ramadanDay: idx + 1,
      gregorianDate: `${dd}/${mm}/${dt.getFullYear()}`,
      weekdayAr: ARABIC_WEEKDAYS[dt.getDay()],
      imsak: subtractMinutes(sched.fajr, 10),
      fajr: sched.fajr,
      sunrise: sched.sunrise,
      dhuhr: sched.dhuhr,
      asr: sched.asr,
      maghrib: sched.maghrib,
      isha: sched.isha,
      isToday: dateIso === todayIso || (todayIso < '2027-02-08' && idx === 0),
    };
  });
}

export function formatWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
