import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Compass,
  HeartHandshake,
  Library,
  MapPin,
  Palette,
  Play,
  Radio,
  RefreshCw,
  ScrollText,
  Search,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  AppDatabase,
  PrayerCity,
  SalawatReminderConfig,
  SalawatStats,
  SectionId,
  VideoEpisode,
} from '../types';
import { HERO_IMAGE_PATH } from '../data/seedData';
import { getTodayKey } from '../utils/khatmah';
import { getDailySelection } from '../utils/dailyPicks';
import {
  calculatePrayerTimes,
  formatRemainingArabic,
  formatTimeArabic12,
  PRESET_CITIES,
} from '../utils/prayerTimes';
import { SafeImage } from './SafeImage';
import { RamadanCountdownBar } from './RamadanCountdownBar';
import { SalawatCard } from './SalawatCard';

interface HomeViewProps {
  db: AppDatabase;
  onNavigate: (section: SectionId) => void;
  onOpenSearch: (initialQuery?: string) => void;
  onOpenSurah: (surahNumber: number) => void;
  onPlayEpisode: (episode: VideoEpisode) => void;
  salawatStats: SalawatStats;
  salawatReminder: SalawatReminderConfig;
  onIncrementSalawat: (delta?: number) => void;
  onResetSalawat: (scope: 'daily' | 'all') => void;
  onUpdateSalawatReminder: (patch: Partial<SalawatReminderConfig>) => void;
  onOpenSalawatFull: () => void;
}

export function HomeView({
  db,
  onNavigate,
  onOpenSearch,
  onOpenSurah,
  onPlayEpisode,
  salawatStats,
  salawatReminder,
  onIncrementSalawat,
  onResetSalawat,
  onUpdateSalawatReminder,
  onOpenSalawatFull,
}: HomeViewProps) {
  const [heroSearch, setHeroSearch] = useState('');
  const [showTafsir, setShowTafsir] = useState(false);
  const [selectedCityId, setSelectedCityId] = useState<string>('makkah');
  const [geoCity, setGeoCity] = useState<PrayerCity | null>(null);
  const [geoStatus, setGeoStatus] = useState<'idle' | 'locating' | 'error'>('idle');
  const [nowTick, setNowTick] = useState(() => new Date());
  const [pickOffset, setPickOffset] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setNowTick(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const todayKey = getTodayKey(nowTick);
  const dailySelection = useMemo(
    () => getDailySelection(todayKey, pickOffset),
    [todayKey, pickOffset]
  );

  const activeCity = useMemo(() => {
    if (selectedCityId === 'geo' && geoCity) return geoCity;
    return PRESET_CITIES.find((c) => c.id === selectedCityId) ?? PRESET_CITIES[0];
  }, [selectedCityId, geoCity]);

  const schedule = useMemo(
    () => calculatePrayerTimes(activeCity.lat, activeCity.lng, activeCity.tzOffset, nowTick),
    [activeCity, nowTick]
  );

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('error');
      return;
    }
    setGeoStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const tzOffset = -new Date().getTimezoneOffset() / 60;
        setGeoCity({
          id: 'geo',
          name: 'موقعك الحالي',
          country: 'تحديد تلقائي',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          tzOffset,
        });
        setSelectedCityId('geo');
        setGeoStatus('idle');
      },
      () => {
        setGeoStatus('error');
      },
      { timeout: 6000 }
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOpenSearch(heroSearch.trim());
  };

  const latestEpisodes = db.episodes.slice(0, 4);

  const prayerItems = [
    { key: 'fajr', label: 'الفجر', time: schedule.fajr },
    { key: 'sunrise', label: 'الشروق', time: schedule.sunrise },
    { key: 'dhuhr', label: 'الظهر', time: schedule.dhuhr },
    { key: 'asr', label: 'العصر', time: schedule.asr },
    { key: 'maghrib', label: 'المغرب', time: schedule.maghrib },
    { key: 'isha', label: 'العشاء', time: schedule.isha },
  ];

  const gateways: { id: SectionId; title: string; meta: string; desc: string; icon: React.ReactNode }[] = [
    {
      id: 'quran',
      title: 'المصحف الشريف',
      meta: '114 سورة · 30 جزءًا',
      desc: 'تلاوة بالرسم العثماني مع التفسير الميسر وخيار السورة الكاملة وعلامات الوقوف.',
      icon: <BookOpen className="w-5 h-5" strokeWidth={1.6} />,
    },
    {
      id: 'khatmah',
      title: 'حفظي والختمة اليومية',
      meta: 'متابعة الآيات والتذكير',
      desc: 'علّم الآيات المتقنة لقياس نسبة إنجازك واضبط وردك اليومي مع تصدير للتقويم.',
      icon: <Target className="w-5 h-5" strokeWidth={1.6} />,
    },
    {
      id: 'radio',
      title: 'الإذاعة الإسلامية',
      meta: 'بث مباشر متواصل',
      desc: 'إذاعات القرآن الكريم وكبار القراء والتفسير والسيرة مع مؤقت نوم والمفضلة.',
      icon: <Radio className="w-5 h-5" strokeWidth={1.6} />,
    },
    {
      id: 'adhkar',
      title: 'حصن المسلم',
      meta: `${db.adhkar.length} ذكرًا · 16 تصنيفًا`,
      desc: 'أذكار الصباح والمساء والنوم والصلاة مع عداد تفاعلي ومؤشر تقدم دائري.',
      icon: <Compass className="w-5 h-5" strokeWidth={1.6} />,
    },
    {
      id: 'duas',
      title: 'الأدعية الجامعة',
      meta: `${db.duas.length} دعاءً موثقًا`,
      desc: 'مختارات من القرآن والسنة مع النسخ والمفضلة ومشاركة الدعاء كبطاقة مصورة.',
      icon: <HeartHandshake className="w-5 h-5" strokeWidth={1.6} />,
    },
    {
      id: 'oasis',
      title: 'واحة الإيمان',
      meta: 'مسبحة · مسابقة · 99 اسمًا',
      desc: 'سبّح بالمسبحة الإلكترونية واختبر معرفتك وتدبّر في أسماء الله الحسنى.',
      icon: <Sparkles className="w-5 h-5" strokeWidth={1.6} />,
    },
    {
      id: 'stories',
      title: 'القصص الدينية',
      meta: `${db.stories.length} قصة مطوّلة`,
      desc: 'قراءة هادئة مريحة للعين مع شريط تقدم القراءة والتحكم في حجم الخط.',
      icon: <ScrollText className="w-5 h-5" strokeWidth={1.6} />,
    },
    {
      id: 'library',
      title: 'المكتبة الإسلامية',
      meta: `${db.books.length} كتابًا مرجعيًا`,
      desc: 'تصفح أمهات الكتب وكتب القصص الدينية مع القارئ المدمج وإمكانية التحميل.',
      icon: <Library className="w-5 h-5" strokeWidth={1.6} />,
    },
    {
      id: 'cards',
      title: 'بطاقات مشكاة والتهنئة',
      meta: '20 تصميمًا · تخصيص فوري',
      desc: 'صمّم بطاقات رمضان والأعياد ويوم الجمعة باسمك وحمّلها بدقة عالية للمشاركة.',
      icon: <Palette className="w-5 h-5" strokeWidth={1.6} />,
    },
    {
      id: 'media',
      title: 'المرئيات والدروس',
      meta: `${db.scholars.length} علماء · ${db.episodes.length} حلقة`,
      desc: 'دروس مرئية منظمة حسب العلماء والمواضيع مع حفظ سجل المشاهدة.',
      icon: <Play className="w-5 h-5" strokeWidth={1.6} />,
    },
  ];

  return (
    <>
      <RamadanCountdownBar />
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 space-y-14 sm:space-y-20">
      {/* Hero Split */}
      <section className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
          <div className="text-xs font-medium text-[#A67C32] dark:text-[#D4AF5A]">
            موسوعة إسلامية شاملة · قراءة وتدبر وذكر
          </div>
          <h1 className="font-amiri text-4xl sm:text-5xl lg:text-[50px] font-bold leading-[1.45] text-[#17201C] dark:text-[#F1EDE4]">
            رحاب هادئة لكتاب{'\u00A0'}الله والذكر والعلم النافع
          </h1>
          <p className="text-base text-[#57635C] dark:text-[#9AA7B4] leading-[1.8] max-w-xl">
            منصة عربية تجمع بين المصحف الشريف مع التفسير والتلاوة، وموسوعة حصن المسلم، والأدعية،
            والدروس المرئية، والقصص التربوية، والمكتبة الإسلامية في تجربة روحانية مريحة للعين.
          </p>

          <form onSubmit={handleSearchSubmit} className="max-w-lg">
            <div className="flex items-center gap-2 p-1.5 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-lg focus-within:border-[#0D4A3A] dark:focus-within:border-[#D4AF5A] transition-colors">
              <Search className="w-4 h-4 text-[#57635C] dark:text-[#9AA7B4] mr-2.5 shrink-0" />
              <input
                type="search"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="ابحث في القرآن، الأذكار، الأدعية، القصص، الكتب..."
                className="w-full bg-transparent text-sm text-[#17201C] dark:text-[#F1EDE4] placeholder:text-[#57635C]/75 dark:placeholder:text-[#9AA7B4]/70 focus:outline-none py-2"
                aria-label="بحث سريع في الموسوعة"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-md bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219] text-sm font-medium hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              >
                بحث
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('quran')}
              className="px-5 py-2.5 rounded-md border border-[#0D4A3A] dark:border-[#D4AF5A] text-[#0D4A3A] dark:text-[#D4AF5A] text-sm font-medium hover:bg-[#0D4A3A] hover:text-[#FAF7F0] dark:hover:bg-[#D4AF5A] dark:hover:text-[#0B1219] transition-colors cursor-pointer"
            >
              تصفح المصحف الشريف
            </button>
            <button
              type="button"
              onClick={() => onNavigate('adhkar')}
              className="px-5 py-2.5 rounded-md text-sm font-medium text-[#57635C] dark:text-[#9AA7B4] hover:text-[#0D4A3A] dark:hover:text-[#D4AF5A] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>أذكار اليوم</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[380px] rounded-xl overflow-hidden border border-[#E2D8C5] dark:border-[#233242]">
          <SafeImage
            src={HERO_IMAGE_PATH}
            alt="فناء إسلامي هادئ بأقواس حجرية وإضاءة الفجر الدافئة"
            className="w-full h-full object-cover"
            fallbackTone="#0D4A3A"
            fallbackLabel="مشكاة للمعرفة الإسلامية"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081512]/80 via-[#081512]/15 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 text-[#FAF7F0]">
            <p className="font-amiri text-2xl sm:text-3xl leading-relaxed">
              ﴿{'\u00A0'}{dailySelection.ayah.text}{'\u00A0'}﴾
            </p>
            <div className="mt-2 flex items-center gap-2 text-xs text-[#E5D7B8]">
              <span>{dailySelection.ayah.surah}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">آية {dailySelection.ayah.ayahNumber}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Prayer Times Utility Bar */}
      <section
        aria-label="مواقيت الصلاة"
        className="border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] rounded-xl p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2D8C5]/80 dark:border-[#233242]">
          <div>
            <h2 className="text-lg font-bold text-[#17201C] dark:text-[#F1EDE4]">مواقيت الصلاة</h2>
            <p className="text-xs sm:text-sm text-[#57635C] dark:text-[#9AA7B4] mt-0.5 tabular-nums">
              الصلاة القادمة: <strong className="text-[#0D4A3A] dark:text-[#D4AF5A]">{schedule.nextPrayer.name}</strong> ({formatTimeArabic12(schedule.nextPrayer.time)}) · بعد {formatRemainingArabic(schedule.nextPrayer.minutesRemaining)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <label htmlFor="city-select" className="sr-only">اختر المدينة</label>
              <select
                id="city-select"
                value={selectedCityId}
                onChange={(e) => {
                  setSelectedCityId(e.target.value);
                  setGeoStatus('idle');
                }}
                className="appearance-none h-10 pl-9 pr-3.5 rounded-md border border-[#E2D8C5] dark:border-[#233242] bg-[#FAF7F0] dark:bg-[#0B1219] text-sm text-[#17201C] dark:text-[#F1EDE4] focus:outline-none focus:border-[#0D4A3A] dark:focus:border-[#D4AF5A] cursor-pointer"
              >
                {geoCity && <option value="geo">{geoCity.name}</option>}
                {PRESET_CITIES.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#57635C] dark:text-[#9AA7B4] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <button
              type="button"
              onClick={handleUseLocation}
              className="h-10 px-3.5 rounded-md border border-[#E2D8C5] dark:border-[#233242] text-sm text-[#17201C] dark:text-[#F1EDE4] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <MapPin className="w-4 h-4 text-[#0D4A3A] dark:text-[#D4AF5A]" />
              <span>{geoStatus === 'locating' ? 'جارٍ التحديد…' : 'موقعي الحالي'}</span>
            </button>
          </div>
        </div>

        {geoStatus === 'error' && (
          <p className="text-xs text-[#9A3412] dark:text-[#F59E0B] mt-3">
            تعذر تحديد موقعك تلقائيًا، تم عرض مواقيت {activeCity.name}. يمكنك اختيار مدينتك من القائمة.
          </p>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-5">
          {prayerItems.map((p) => {
            const isNext = schedule.nextPrayer.key === p.key;
            return (
              <div
                key={p.key}
                className={`p-3.5 rounded-lg text-center transition-colors ${
                  isNext
                    ? 'bg-[#0D4A3A] dark:bg-[#1D5C49] text-[#FAF7F0]'
                    : 'bg-[#FAF7F0] dark:bg-[#0B1219] text-[#17201C] dark:text-[#F1EDE4]'
                }`}
              >
                <div className={`text-xs ${isNext ? 'text-[#E5D7B8]' : 'text-[#57635C] dark:text-[#9AA7B4]'}`}>
                  {p.label}
                </div>
                <div className="text-lg font-bold mt-1 tabular-nums">{formatTimeArabic12(p.time)}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Salawat Featured Card */}
      <SalawatCard
        variant="home"
        stats={salawatStats}
        reminder={salawatReminder}
        onIncrement={onIncrementSalawat}
        onReset={onResetSalawat}
        onUpdateReminder={onUpdateSalawatReminder}
        onOpenFull={onOpenSalawatFull}
      />

      {/* Daily Reflections Trio */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-4">
          <div>
            <h2 className="font-amiri text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
              مختارات اليوم
            </h2>
            <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-1">
              {pickOffset === 0
                ? `تتجدد تلقائيًا يوميًا · ${dailySelection.hijriDateLabel || dailySelection.gregorianDateLabel}`
                : 'تصفح مختارات إضافية من الوحي والأثر'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {pickOffset !== 0 && (
              <button
                type="button"
                onClick={() => {
                  setPickOffset(0);
                  setShowTafsir(false);
                }}
                className="px-3 py-1.5 rounded-md border border-[#E2D8C5] dark:border-[#233242] text-xs text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4] cursor-pointer"
              >
                اختيار اليوم
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setPickOffset((prev) => prev + 1);
                setShowTafsir(false);
              }}
              className="px-3.5 py-1.5 rounded-md bg-[#E8F0EC] dark:bg-[#122923] text-[#0D4A3A] dark:text-[#3AA37E] text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>تجديد المختارات</span>
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 items-stretch">
          {/* Ayah of the Day */}
          <article className="flex flex-col justify-between bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-6">
            <div>
              <div className="flex items-center justify-between text-xs text-[#A67C32] dark:text-[#D4AF5A] mb-4">
                <span>آية اليوم</span>
                <span>{dailySelection.ayah.surah} · {dailySelection.ayah.ayahNumber}</span>
              </div>
              <p className="font-amiri text-2xl sm:text-[26px] leading-[1.9] text-[#0D4A3A] dark:text-[#F1EDE4]">
                ﴿{'\u00A0'}{dailySelection.ayah.text}{'\u00A0'}﴾
              </p>
              {showTafsir && (
                <p className="mt-4 pt-4 border-t border-[#E2D8C5] dark:border-[#233242] text-sm text-[#57635C] dark:text-[#9AA7B4] leading-[1.85]">
                  {dailySelection.ayah.tafsir}
                </p>
              )}
            </div>
            <div className="mt-6 pt-4 border-t border-[#E2D8C5]/70 dark:border-[#233242] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowTafsir((prev) => !prev)}
                className="text-sm font-medium text-[#0D4A3A] dark:text-[#D4AF5A] hover:underline cursor-pointer"
              >
                {showTafsir ? 'إخفاء التفسير' : 'عرض التفسير الميسر'}
              </button>
              <button
                type="button"
                onClick={() => onOpenSurah(dailySelection.ayah.surahNumber)}
                className="text-xs text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4] cursor-pointer"
              >
                فتح السورة
              </button>
            </div>
          </article>

          {/* Hadith of the Day */}
          <article className="flex flex-col justify-between bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-6">
            <div>
              <div className="flex items-center justify-between text-xs text-[#A67C32] dark:text-[#D4AF5A] mb-4">
                <span>حديث اليوم</span>
                <span>{dailySelection.hadith.narrator}</span>
              </div>
              <p className="font-amiri text-xl sm:text-[22px] leading-[1.9] text-[#17201C] dark:text-[#F1EDE4]">
                {dailySelection.hadith.text}
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#E2D8C5]/70 dark:border-[#233242] text-xs text-[#57635C] dark:text-[#9AA7B4] leading-relaxed">
              {dailySelection.hadith.benefit}
            </div>
          </article>

          {/* Featured Dua */}
          <article className="flex flex-col justify-between bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-6">
            <div>
              <div className="flex items-center justify-between text-xs text-[#A67C32] dark:text-[#D4AF5A] mb-4">
                <span>دعاء مختار</span>
                <span>{dailySelection.dua.source}</span>
              </div>
              <h3 className="text-sm font-bold text-[#0D4A3A] dark:text-[#3AA37E] mb-2">
                {dailySelection.dua.title}
              </h3>
              <p className="font-amiri text-xl leading-[1.9] text-[#17201C] dark:text-[#F1EDE4]">
                {dailySelection.dua.text}
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#E2D8C5]/70 dark:border-[#233242]">
              <button
                type="button"
                onClick={() => onNavigate('duas')}
                className="text-sm font-medium text-[#0D4A3A] dark:text-[#D4AF5A] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>تصفح موسوعة الأدعية</span>
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Gateways Directory */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-4">
          <h2 className="font-amiri text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            أقسام الموسوعة
          </h2>
          <span className="text-xs text-[#57635C] dark:text-[#9AA7B4]">
            وصول سريع لجميع المراجع اليومية
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {gateways.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                onNavigate(g.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group text-right bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] rounded-xl p-6 transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between text-[#0D4A3A] dark:text-[#D4AF5A] mb-4">
                  {g.icon}
                  <span className="text-xs text-[#57635C] dark:text-[#9AA7B4] tabular-nums">{g.meta}</span>
                </div>
                <h3 className="text-lg font-bold text-[#17201C] dark:text-[#F1EDE4] group-hover:text-[#0D4A3A] dark:group-hover:text-[#D4AF5A] transition-colors">
                  {g.title}
                </h3>
                <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-2 leading-relaxed">
                  {g.desc}
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#0D4A3A] dark:text-[#D4AF5A]">
                <span>دخول القسم</span>
                <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Latest Episodes */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-4">
          <h2 className="font-amiri text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            أحدث الحلقات المضافة
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('media')}
            className="text-sm font-medium text-[#0D4A3A] dark:text-[#D4AF5A] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>عرض جميع الحلقات</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {latestEpisodes.map((ep) => {
            const scholar = db.scholars.find((s) => s.id === ep.scholarId);
            return (
              <button
                key={ep.id}
                type="button"
                onClick={() => onPlayEpisode(ep)}
                className="group text-right bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] rounded-xl overflow-hidden transition-colors cursor-pointer flex flex-col"
              >
                <div className="relative h-36 bg-[#0A1922] overflow-hidden">
                  <SafeImage
                    src={`https://i.ytimg.com/vi/${ep.youtubeId}/hqdefault.jpg`}
                    alt={ep.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    fallbackTone="#0D4A3A"
                  />
                  <div className="absolute inset-0 bg-[#0B1219]/25 flex items-center justify-center">
                    <div className="w-11 h-11 rounded-full bg-[#0B1219]/65 border border-[#D4AF5A]/80 flex items-center justify-center text-[#FAF7F0] group-hover:scale-105 transition-transform">
                      <Play className="w-4 h-4 fill-current" />
                    </div>
                  </div>
                  <span className="absolute bottom-2.5 left-2.5 text-[11px] font-medium text-[#FAF7F0] bg-[#0B1219]/80 px-2 py-0.5 rounded tabular-nums">
                    {ep.duration}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] text-[#A67C32] dark:text-[#D4AF5A] mb-1">
                      {ep.topic}
                    </div>
                    <h3 className="text-sm font-bold text-[#17201C] dark:text-[#F1EDE4] leading-snug line-clamp-2">
                      {ep.title}
                    </h3>
                  </div>
                  <div className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-3">
                    {scholar?.name ?? 'محاضر زائر'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
      </div>
    </>
  );
}
