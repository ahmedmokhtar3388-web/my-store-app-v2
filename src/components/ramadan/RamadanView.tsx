import { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpenCheck,
  Calculator,
  CalendarDays,
  MoonStar,
  Sparkles,
} from 'lucide-react';
import { RAMADAN_CITIES } from '../../data/ramadanData';
import {
  buildFallbackImsakiyah,
  getNextFastingEvent,
  ImsakiyahDayRow,
  stripTzSuffix,
} from '../../utils/ramadanHub';
import { formatTimeArabic12 } from '../../utils/prayerTimes';
import { ImsakiyahSection } from './ImsakiyahSection';
import { KhatmaTrackerSection } from './KhatmaTrackerSection';
import { ZakatCalculatorSection } from './ZakatCalculatorSection';
import { DailySpiritualCard } from './DailySpiritualCard';
import { FastingGuideSection } from './FastingGuideSection';

type RamadanTabId = 'imsakiyah' | 'khatma' | 'daily' | 'zakat' | 'fatawa';

const CITY_STORAGE_KEY = 'mishkat_ramadan_city_id_v1';

const TABS: { id: RamadanTabId; label: string; icon: typeof CalendarDays }[] = [
  { id: 'imsakiyah', label: 'الإمساكية', icon: CalendarDays },
  { id: 'khatma', label: 'متتبع الختمة', icon: BookOpenCheck },
  { id: 'daily', label: 'زاد اليوم', icon: Sparkles },
  { id: 'zakat', label: 'زكاة الفطر', icon: Calculator },
  { id: 'fatawa', label: 'فقه الصيام', icon: BookMarked },
];

interface AladhanDayItem {
  timings: {
    Imsak?: string;
    Fajr: string;
    Sunrise: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
  };
  date: {
    gregorian: { date: string };
    hijri: { day: string; weekday?: { ar?: string } };
  };
}

function mapAladhanRows(items: AladhanDayItem[], now: Date): ImsakiyahDayRow[] {
  const ddToday = String(now.getDate()).padStart(2, '0');
  const mmToday = String(now.getMonth() + 1).padStart(2, '0');
  const todayDdMmYyyy = `${ddToday}-${mmToday}-${now.getFullYear()}`;
  const todayIso = `${now.getFullYear()}-${mmToday}-${ddToday}`;

  return items.slice(0, 30).map((item, idx) => {
    const rawGreg = item.date.gregorian.date; // DD-MM-YYYY
    const [dd, mm, yyyy] = rawGreg.split('-');
    const isToday =
      rawGreg === todayDdMmYyyy || (todayIso < '2027-02-08' && idx === 0);
    return {
      ramadanDay: Number(item.date.hijri.day) || idx + 1,
      gregorianDate: `${dd}/${mm}/${yyyy}`,
      weekdayAr: item.date.hijri.weekday?.ar ?? '',
      imsak: stripTzSuffix(item.timings.Imsak || item.timings.Fajr),
      fajr: stripTzSuffix(item.timings.Fajr),
      sunrise: stripTzSuffix(item.timings.Sunrise),
      dhuhr: stripTzSuffix(item.timings.Dhuhr),
      asr: stripTzSuffix(item.timings.Asr),
      maghrib: stripTzSuffix(item.timings.Maghrib),
      isha: stripTzSuffix(item.timings.Isha),
      isToday,
    };
  });
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

interface RamadanViewProps {
  onOpenCards: () => void;
}

export function RamadanView({ onOpenCards }: RamadanViewProps) {
  const [activeTab, setActiveTab] = useState<RamadanTabId>('imsakiyah');
  const [selectedCityId, setSelectedCityId] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(CITY_STORAGE_KEY);
      if (saved && RAMADAN_CITIES.some((c) => c.id === saved)) return saved;
    } catch {
      // ignore storage errors
    }
    return 'eg-cairo';
  });

  const [customCoords, setCustomCoords] = useState<{ lat: number; lng: number; label: string } | null>(
    null
  );
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const selectedCity = useMemo(
    () => RAMADAN_CITIES.find((c) => c.id === selectedCityId) ?? RAMADAN_CITIES[0],
    [selectedCityId]
  );

  const [rows, setRows] = useState<ImsakiyahDayRow[]>(() =>
    buildFallbackImsakiyah(selectedCity)
  );
  const [loading, setLoading] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());

  // Tick live countdown every second
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Persist selected city
  useEffect(() => {
    try {
      window.localStorage.setItem(CITY_STORAGE_KEY, selectedCityId);
    } catch {
      // ignore storage errors
    }
  }, [selectedCityId]);

  // Fetch full 30-day Ramadan 1448 Imsakiyah from Aladhan API
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setUsingFallback(false);

    const url = customCoords
      ? `https://api.aladhan.com/v1/hijriCalendar/1448/9?latitude=${encodeURIComponent(
          customCoords.lat
        )}&longitude=${encodeURIComponent(customCoords.lng)}&method=${selectedCity.method}`
      : `https://api.aladhan.com/v1/hijriCalendarByCity/1448/9?city=${encodeURIComponent(
          selectedCity.cityEn
        )}&country=${encodeURIComponent(selectedCity.countryEn)}&method=${selectedCity.method}`;

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('HTTP error');
        return res.json();
      })
      .then((json: { data?: AladhanDayItem[] }) => {
        if (!Array.isArray(json.data) || json.data.length === 0) {
          throw new Error('Empty Aladhan data');
        }
        setRows(mapAladhanRows(json.data, new Date()));
        setLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const fallbackCity = customCoords
          ? { ...selectedCity, lat: customCoords.lat, lng: customCoords.lng }
          : selectedCity;
        setRows(buildFallbackImsakiyah(fallbackCity, new Date()));
        setUsingFallback(true);
        setLoading(false);
      });

    return () => controller.abort();
  }, [selectedCity, customCoords]);

  const handleSelectCity = (cityId: string) => {
    setCustomCoords(null);
    setLocationError(null);
    setSelectedCityId(cityId);
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('المتصفح لا يدعم تحديد الموقع تلقائيًا. اختر مدينتك من القائمة.');
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        setCustomCoords({
          lat,
          lng,
          label: `إحداثيات (${lat.toFixed(2)}، ${lng.toFixed(2)})`,
        });
      },
      () => {
        setLocating(false);
        setLocationError('لم يتم السماح بالوصول للموقع أو تعذر تحديده. يمكنك اختيار مدينتك يدويًا.');
      },
      { timeout: 10_000 }
    );
  };

  const todayRow = useMemo(() => rows.find((r) => r.isToday) ?? rows[0], [rows]);
  const countdown = useMemo(() => {
    if (!todayRow) return null;
    return getNextFastingEvent(
      { fajr: todayRow.fajr, imsak: todayRow.imsak, maghrib: todayRow.maghrib },
      now
    );
  }, [todayRow, now]);

  const activeLocationLabel = customCoords
    ? customCoords.label
    : `${selectedCity.country} — ${selectedCity.city}`;

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Hero Banner with Live Smart Countdown */}
      <div className="rounded-3xl overflow-hidden border border-[#D4AF37]/45 bg-gradient-to-br from-[#0D4A3A] via-[#0B392E] to-[#0B1219] text-[#FAF7F0] shadow-md">
        <div className="p-5 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#E5C57B]">
              <MoonStar className="w-4 h-4 text-[#D4AF37]" />
              <span>رمضانيات مشكاة · رفيقك في الشهر المبارك</span>
            </div>
            <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#FFFFFF] leading-tight">
              أهلاً بكم في واحة رمضان
            </h1>
            <p className="text-sm text-[#DCE7E2] leading-relaxed">
              إمساكية دقيقة مع عداد حيّ لموعد الإفطار والإمساك، متتبع للختمة، زاد يومي متجدد، حاسبة زكاة الفطر، ودليل ميسّر لفقه الصيام.
            </p>
            <div className="text-xs text-[#E5C57B] font-medium">
              التوقيت المعروض حسب: <span className="font-bold">{activeLocationLabel}</span>
            </div>
          </div>

          {/* Live Countdown Widget */}
          {countdown && (
            <div className="w-full lg:w-auto lg:min-w-[340px] rounded-2xl border border-[#D4AF37]/50 bg-[#071F19]/80 dark:bg-[#0B1219]/75 backdrop-blur-xs p-4 sm:p-5 text-center space-y-3">
              <div className="text-xs sm:text-sm font-semibold text-[#E5C57B]">
                {countdown.label}
              </div>
              <div
                dir="ltr"
                data-testid="ramadan-countdown"
                className="flex items-center justify-center gap-2 sm:gap-3"
              >
                {[
                  { label: 'ساعة', value: pad2(countdown.hours) },
                  { label: 'دقيقة', value: pad2(countdown.minutes) },
                  { label: 'ثانية', value: pad2(countdown.seconds) },
                ].map((unit, idx) => (
                  <div key={unit.label} className="flex items-center gap-2 sm:gap-3">
                    <div className="min-w-[66px] sm:min-w-[74px] rounded-xl bg-[#FAF7F0]/10 border border-[#FAF7F0]/15 py-2.5 px-2">
                      <div className="text-2xl sm:text-3xl font-bold tabular-nums text-[#FFFFFF]">
                        {unit.value}
                      </div>
                      <div className="text-[11px] text-[#DCE7E2] mt-0.5">{unit.label}</div>
                    </div>
                    {idx < 2 && (
                      <span className="text-xl font-bold text-[#D4AF37] select-none">:</span>
                    )}
                  </div>
                ))}
              </div>
              <div className="text-xs text-[#DCE7E2]">
                {countdown.mode === 'iftar' ? 'موعد أذان المغرب: ' : 'موعد الإمساك: '}
                <strong className="text-[#E5C57B]">
                  {formatTimeArabic12(countdown.targetTime)}
                </strong>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Smooth scrollable single-row tab bar (one-handed mobile friendly) */}
      <nav
        aria-label="أقسام رمضانيات مشكاة"
        className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`h-11 px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                active
                  ? 'bg-[#0D4A3A] text-[#FAF7F0] border-[#D4AF37]/60 shadow-sm dark:bg-[#D4AF37] dark:text-[#0B1219]'
                  : 'bg-[#FFFFFF] dark:bg-[#111B24] border-[#E5DCCB] dark:border-[#233242] text-[#4B5751] dark:text-[#B4BEC8] hover:border-[#D4AF37]/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[#E5C57B] dark:text-[#0B1219]' : 'text-[#D4AF37]'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active tab panel */}
      {activeTab === 'imsakiyah' && (
        <ImsakiyahSection
          selectedCityId={selectedCityId}
          customLocationLabel={customCoords?.label ?? null}
          onSelectCity={handleSelectCity}
          onDetectLocation={handleDetectLocation}
          locating={locating}
          locationError={locationError}
          rows={rows}
          loading={loading}
          usingFallback={usingFallback}
        />
      )}
      {activeTab === 'khatma' && <KhatmaTrackerSection />}
      {activeTab === 'daily' && <DailySpiritualCard onOpenCards={onOpenCards} />}
      {activeTab === 'zakat' && <ZakatCalculatorSection />}
      {activeTab === 'fatawa' && <FastingGuideSection />}
    </div>
  );
}
