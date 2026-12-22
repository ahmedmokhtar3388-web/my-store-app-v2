import { PrayerCity, PrayerSchedule } from '../types';

export const PRESET_CITIES: PrayerCity[] = [
  { id: 'makkah', name: 'مكة المكرمة', country: 'السعودية', lat: 21.4225, lng: 39.8262, tzOffset: 3 },
  { id: 'madinah', name: 'المدينة المنورة', country: 'السعودية', lat: 24.4672, lng: 39.6112, tzOffset: 3 },
  { id: 'cairo', name: 'القاهرة', country: 'مصر', lat: 30.0444, lng: 31.2357, tzOffset: 2 },
  { id: 'riyadh', name: 'الرياض', country: 'السعودية', lat: 24.7136, lng: 46.6753, tzOffset: 3 },
  { id: 'jerusalem', name: 'القدس', country: 'فلسطين', lat: 31.7683, lng: 35.2137, tzOffset: 2 },
  { id: 'amman', name: 'عمّان', country: 'الأردن', lat: 31.9539, lng: 35.9106, tzOffset: 3 },
  { id: 'dubai', name: 'دبي', country: 'الإمارات', lat: 25.2048, lng: 55.2708, tzOffset: 4 },
  { id: 'rabat', name: 'الرباط', country: 'المغرب', lat: 34.0209, lng: -6.8416, tzOffset: 1 },
  { id: 'istanbul', name: 'إسطنبول', country: 'تركيا', lat: 41.0082, lng: 28.9784, tzOffset: 3 },
  { id: 'london', name: 'لندن', country: 'المملكة المتحدة', lat: 51.5072, lng: -0.1276, tzOffset: 0 },
];

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

function fixAngle(angle: number): number {
  let a = angle - 360 * Math.floor(angle / 360);
  if (a < 0) a += 360;
  return a;
}

function fixHour(hour: number): number {
  let h = hour - 24 * Math.floor(hour / 24);
  if (h < 0) h += 24;
  return h;
}

function julianDay(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

function sunPosition(jd: number): { declination: number; eqTime: number } {
  const d = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * d);
  const q = fixAngle(280.459 + 0.98564736 * d);
  const l = fixAngle(q + 1.915 * Math.sin(g * DEG) + 0.02 * Math.sin(2 * g * DEG));
  const e = 23.439 - 0.00000036 * d;
  const ra = Math.atan2(Math.cos(e * DEG) * Math.sin(l * DEG), Math.cos(l * DEG)) * RAD / 15;
  const eqTime = q / 15 - fixHour(ra);
  const declination = Math.asin(Math.sin(e * DEG) * Math.sin(l * DEG)) * RAD;
  return { declination, eqTime };
}

function hourAngle(lat: number, declination: number, angleDeg: number): number {
  const num = -Math.sin(angleDeg * DEG) - Math.sin(lat * DEG) * Math.sin(declination * DEG);
  const den = Math.cos(lat * DEG) * Math.cos(declination * DEG);
  const ratio = Math.max(-1, Math.min(1, num / den));
  return Math.acos(ratio) * RAD / 15;
}

export function formatHourToTime(hourFloat: number): string {
  const normalized = fixHour(hourFloat + 0.5 / 60);
  const hours = Math.floor(normalized);
  const minutes = Math.floor((normalized - hours) * 60);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function formatTimeArabic12(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'م' : 'ص';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${mStr} ${suffix}`;
}

export function formatRemainingArabic(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  const formatMinutes = (n: number) => {
    if (n === 1) return 'دقيقة واحدة';
    if (n === 2) return 'دقيقتان';
    if (n >= 3 && n <= 10) return `${n} دقائق`;
    return `${n} دقيقة`;
  };
  const formatHours = (n: number) => {
    if (n === 1) return 'ساعة واحدة';
    if (n === 2) return 'ساعتان';
    if (n >= 3 && n <= 10) return `${n} ساعات`;
    return `${n} ساعة`;
  };
  if (h === 0) return formatMinutes(m);
  if (m === 0) return formatHours(h);
  return `${h} س و ${m} د`;
}

export function calculatePrayerTimes(
  lat: number,
  lng: number,
  tzOffset: number,
  date: Date = new Date()
): PrayerSchedule {
  const jd = julianDay(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
  const { declination, eqTime } = sunPosition(jd + 0.5);

  const dhuhr = fixHour(12 + tzOffset - lng / 15 - eqTime);
  const fajr = dhuhr - hourAngle(lat, declination, 18.0);
  const sunrise = dhuhr - hourAngle(lat, declination, 0.833);
  const sunset = dhuhr + hourAngle(lat, declination, 0.833);

  // Shafi'i / standard shadow factor = 1
  const asrAngle = -Math.atan(1 / (1 + Math.tan(Math.abs(lat - declination) * DEG))) * RAD;
  const asr = dhuhr + hourAngle(lat, declination, asrAngle);
  const maghrib = sunset;
  const isha = dhuhr + hourAngle(lat, declination, 17.5);

  const rawList = [
    { key: 'fajr', name: 'الفجر', hour: fajr },
    { key: 'sunrise', name: 'الشروق', hour: sunrise },
    { key: 'dhuhr', name: 'الظهر', hour: dhuhr },
    { key: 'asr', name: 'العصر', hour: asr },
    { key: 'maghrib', name: 'المغرب', hour: maghrib },
    { key: 'isha', name: 'العشاء', hour: isha },
  ];

  const nowHours = date.getHours() + date.getMinutes() / 60;
  const obligatory = rawList.filter((item) => item.key !== 'sunrise');
  let next = obligatory.find((item) => item.hour > nowHours);
  let minutesRemaining = 0;

  if (next) {
    minutesRemaining = (next.hour - nowHours) * 60;
  } else {
    next = obligatory[0];
    minutesRemaining = (24 - nowHours + next.hour) * 60;
  }

  return {
    fajr: formatHourToTime(fajr),
    sunrise: formatHourToTime(sunrise),
    dhuhr: formatHourToTime(dhuhr),
    asr: formatHourToTime(asr),
    maghrib: formatHourToTime(maghrib),
    isha: formatHourToTime(isha),
    nextPrayer: {
      key: next.key,
      name: next.name,
      time: formatHourToTime(next.hour),
      minutesRemaining: Math.round(minutesRemaining),
    },
  };
}
