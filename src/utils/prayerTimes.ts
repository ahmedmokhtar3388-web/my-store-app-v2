import { PrayerCity, PrayerSchedule } from '../types';

export const PRESET_CITIES: PrayerCity[] = [
  { id: 'makkah', name: 'مكة المكرمة', country: 'السعودية', lat: 21.4225, lng: 39.8262, tzOffset: 3 },
  { id: 'madinah', name: 'المدينة المنورة', country: 'السعودية', lat: 24.4672, lng: 39.6112, tzOffset: 3 },
  { id: 'cairo', name: 'القاهرة', country: 'مصر', lat: 30.0444, lng: 31.2357, tzOffset: 2 },
  { id: 'riyadh', name: 'الرياض', country: 'السعودية', lat: 24.7136, lng: 46.6753, tzOffset: 3 },
  { id: 'jerusalem', name: 'القدس', country: 'فلسطين', lat: 31.7683, lng: 35.2137, tzOffset: 2 },
  { id: 'amman', name: 'عمّان', country: 'الأردن', lat: 31.9454, lng: 35.9284, tzOffset: 3 },
  { id: 'dubai', name: 'دبي', country: 'الإمارات', lat: 25.2048, lng: 55.2708, tzOffset: 4 },
  { id: 'rabat', name: 'الرباط', country: 'المغرب', lat: 34.0209, lng: -6.8416, tzOffset: 1 },
  { id: 'istanbul', name: 'إسطنبول', country: 'تركيا', lat: 41.0082, lng: 28.9784, tzOffset: 3 },
  { id: 'london', name: 'لندن', country: 'بريطانيا', lat: 51.5072, lng: -0.1276, tzOffset: 0 },
];

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function normalizeHours(h: number): number {
  let res = h % 24;
  if (res < 0) res += 24;
  return res;
}

function formatHHMM(hours: number): string {
  const totalMinutes = Math.round(normalizeHours(hours) * 60) % (24 * 60);
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function sunPosition(jd: number): { decl: number; eqt: number } {
  const d = jd - 2451545.0;
  const g = (357.529 + 0.98560028 * d) % 360;
  const q = (280.459 + 0.98564736 * d) % 360;
  const L = (q + 1.915 * Math.sin(g * DEG2RAD) + 0.02 * Math.sin(2 * g * DEG2RAD)) % 360;
  const e = 23.439 - 0.00000036 * d;
  const RA =
    (Math.atan2(Math.cos(e * DEG2RAD) * Math.sin(L * DEG2RAD), Math.cos(L * DEG2RAD)) * RAD2DEG) /
    15;
  const decl = Math.asin(Math.sin(e * DEG2RAD) * Math.sin(L * DEG2RAD)) * RAD2DEG;
  let eqt = q / 15 - RA;
  if (eqt > 12) eqt -= 24;
  if (eqt < -12) eqt += 24;
  return { decl, eqt };
}

function julianDay(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function hourAngle(lat: number, decl: number, altitudeDeg: number): number {
  const cosH =
    (Math.sin(altitudeDeg * DEG2RAD) - Math.sin(lat * DEG2RAD) * Math.sin(decl * DEG2RAD)) /
    (Math.cos(lat * DEG2RAD) * Math.cos(decl * DEG2RAD));
  const clamped = Math.max(-1, Math.min(1, cosH));
  return (Math.acos(clamped) * RAD2DEG) / 15;
}

export function calculatePrayerTimes(
  lat: number,
  lng: number,
  tzOffset: number,
  now: Date = new Date()
): PrayerSchedule {
  const jd = julianDay(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const { decl, eqt } = sunPosition(jd);
  const dhuhr = 12 + tzOffset - lng / 15 - eqt;

  const fajr = dhuhr - hourAngle(lat, decl, -18.5);
  const sunrise = dhuhr - hourAngle(lat, decl, -0.833);
  const asrAlt =
    Math.atan(1 / (1 + Math.tan(Math.abs(lat - decl) * DEG2RAD))) * RAD2DEG;
  const asr = dhuhr + hourAngle(lat, decl, asrAlt);
  const maghrib = dhuhr + hourAngle(lat, decl, -0.833);
  const isha = dhuhr + hourAngle(lat, decl, -17.5);

  const schedule = {
    fajr: formatHHMM(fajr),
    sunrise: formatHHMM(sunrise),
    dhuhr: formatHHMM(dhuhr),
    asr: formatHHMM(asr),
    maghrib: formatHHMM(maghrib),
    isha: formatHHMM(isha),
  };

  const nowMins = now.getHours() * 60 + now.getMinutes();
  const candidates = [
    { key: 'fajr', name: 'الفجر', time: schedule.fajr },
    { key: 'dhuhr', name: 'الظهر', time: schedule.dhuhr },
    { key: 'asr', name: 'العصر', time: schedule.asr },
    { key: 'maghrib', name: 'المغرب', time: schedule.maghrib },
    { key: 'isha', name: 'العشاء', time: schedule.isha },
  ];

  let next = candidates.find((c) => toMinutes(c.time) > nowMins);
  let remaining = 0;
  if (next) {
    remaining = toMinutes(next.time) - nowMins;
  } else {
    next = candidates[0];
    remaining = 24 * 60 - nowMins + toMinutes(next.time);
  }

  return {
    ...schedule,
    nextPrayer: {
      ...next,
      minutesRemaining: remaining,
    },
  };
}

export function formatTimeArabic12(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = String(Number(mStr)).padStart(2, '0');
  const suffix = h >= 12 ? 'م' : 'ص';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${m} ${suffix}`;
}

export function formatRemainingArabic(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(total / 60);
  const mins = total % 60;
  if (hrs === 0) return `${mins} د`;
  if (mins === 0) return `${hrs} س`;
  return `${hrs} س و ${mins} د`;
}
