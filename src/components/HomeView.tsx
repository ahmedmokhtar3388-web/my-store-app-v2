import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Feather,
  HeartHandshake,
  Library,
  LocateFixed,
  Lock,
  MoonStar,
  Palette,
  Play,
  PlayCircle,
  Radio,
  RefreshCw,
  Search,
  Sparkles,
  Target,
} from 'lucide-react';
import { AppDatabase, SectionId, VideoEpisode } from '../types';
import { HERO_IMAGE_PATH } from '../data/seedData';
import { getTodayKey } from '../utils/khatmah';
import { getDailySelection } from '../utils/dailyPicks';
import {
  PRESET_CITIES,
  calculatePrayerTimes,
  formatRemainingArabic,
  formatTimeArabic12,
} from '../utils/prayerTimes';
import { RamadanCountdownBar } from './RamadanCountdownBar';
import { SafeImage } from './SafeImage';

interface HomeViewProps {
  db: AppDatabase;
  onNavigate: (section: SectionId) => void;
  onOpenSearch: (initialQuery?: string) => void;
  onOpenSurah: (surahNumber: number) => void;
  onPlayEpisode: (episode: VideoEpisode) => void;
  isRamadanLocked?: boolean;
}

export function HomeView({
  db,
  onNavigate,
  onOpenSearch,
  onOpenSurah,
  onPlayEpisode,
  isRamadanLocked = false,
}: HomeViewProps) {
  const [heroSearch, setHeroSearch] = useState('');
  const [pickOffset, setPickOffset] = useState(0);
  const [showTafsir, setShowTafsir] = useState(false);

  // Prayer location state (default: Makkah matching reference site)
  const [cityId, setCityId] = useState('makkah');
  const [geoCoords, setGeoCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoBusy, setGeoBusy] = useState(false);
  const [geoNote, setGeoNote] = useState<string | null>(null);

  const todayKey = useMemo(() => getTodayKey(new Date()), []);
  const daily = useMemo(() => getDailySelection(todayKey, pickOffset), [todayKey, pickOffset]);

  const selectedCity = PRESET_CITIES.find((c) => c.id === cityId) ?? PRESET_CITIES[0];
  const prayer = useMemo(() => {
    if (geoCoords) {
      const tz = -new Date().getTimezoneOffset() / 60;
      return calculatePrayerTimes(geoCoords.lat, geoCoords.lng, tz, new Date());
    }
    return calculatePrayerTimes(
      selectedCity.lat,
      selectedCity.lng,
      selectedCity.tzOffset,
      new Date()
    );
  }, [selectedCity, geoCoords]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoNote('المتصفح لا يدعم تحديد الموقع الجغرافي.');
      return;
    }
    setGeoBusy(true);
    setGeoNote(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoBusy(false);
        setGeoNote('تم ضبط المواقيت حسب موقعك الحالي.');
      },
      () => {
        setGeoBusy(false);
        setGeoNote('تعذر الوصول للموقع. يمكنك اختيار المدينة يدويًا.');
      },
      { timeout: 8000 }
    );
  };

  const latestEpisodes = db.episodes.slice(0, 4);

  const prayerRows = [
    { key: 'fajr', label: 'الفجر', time: prayer.fajr },
    { key: 'sunrise', label: 'الشروق', time: prayer.sunrise },
    { key: 'dhuhr', label: 'الظهر', time: prayer.dhuhr },
    { key: 'asr', label: 'العصر', time: prayer.asr },
    { key: 'maghrib', label: 'المغرب', time: prayer.maghrib },
    { key: 'isha', label: 'العشاء', time: prayer.isha },
  ];

  const sectionCards: {
    id: SectionId;
    meta: string;
    title: string;
    desc: string;
    icon: typeof BookOpen;
  }[] = [
    {
      id: 'ramadan',
      meta: isRamadanLocked ? 'قريباً' : 'إمساكية · ختمة · زكاة',
      title: 'رمضانيات مشكاة',
      desc: 'إمساكية ذكية بعداد حي، متتبع للختمة اليومية، حاسبة زكاة الفطر، زاد اليوم، ودليل فقه الصيام.',
      icon: MoonStar,
    },
    {
      id: 'quran',
      meta: '114 سورة · 30 جزءًا',
      title: 'المصحف الشريف',
      desc: 'تلاوة بالرسم العثماني مع التفسير الميسر وخيار السورة الكاملة وعلامات الوقوف.',
      icon: BookOpen,
    },
    {
      id: 'khatmah',
      meta: 'متابعة الآيات والتذكير',
      title: 'حفظي والختمة اليومية',
      desc: 'علّم الآيات المتقنة لقياس نسبة إنجازك واضبط وردك اليومي مع تصدير للتقويم.',
      icon: Target,
    },
    {
      id: 'radio',
      meta: 'بث مباشر متواصل',
      title: 'الإذاعة الإسلامية',
      desc: 'إذاعات القرآن الكريم وكبار القراء والتفسير والسيرة مع مؤقت نوم والمفضلة.',
      icon: Radio,
    },
    {
      id: 'adhkar',
      meta: `${db.adhkar.length} ذكرًا · 16 تصنيفًا`,
      title: 'حصن المسلم',
      desc: 'أذكار الصباح والمساء والنوم والصلاة مع عداد تفاعلي ومؤشر تقدم دائري.',
      icon: Compass,
    },
    {
      id: 'duas',
      meta: `${db.duas.length} دعاءً موثقًا`,
      title: 'الأدعية الجامعة',
      desc: 'مختارات من القرآن والسنة مع النسخ والمفضلة ومشاركة الدعاء كبطاقة مصورة.',
      icon: HeartHandshake,
    },
    {
      id: 'oasis',
      meta: 'مسبحة · مسابقة · 99 اسمًا',
      title: 'واحة الإيمان',
      desc: 'سبّح بالمسبحة الإلكترونية واختبر معرفتك وتدبّر في أسماء الله الحسنى.',
      icon: Sparkles,
    },
    {
      id: 'stories',
      meta: `${db.stories.length} قصة مطوّلة`,
      title: 'القصص الدينية',
      desc: 'قراءة هادئة مريحة للعين مع شريط تقدم القراءة والتحكم في حجم الخط.',
      icon: Feather,
    },
    {
      id: 'library',
      meta: `${db.books.length} كتابًا مرجعيًا`,
      title: 'المكتبة الإسلامية',
      desc: 'تصفح أمهات الكتب وكتب القصص الدينية مع القارئ المدمج وإمكانية التحميل.',
      icon: Library,
    },
    {
      id: 'cards',
      meta: '20 تصميمًا · تخصيص فوري',
      title: 'بطاقات مشكاة والتهنئة',
      desc: 'صمّم بطاقات رمضان والأعياد ويوم الجمعة باسمك وحمّلها بدقة عالية للمشاركة.',
      icon: Palette,
    },
    {
      id: 'media',
      meta: `${db.scholars.length} علماء · ${db.episodes.length} حلقة`,
      title: 'المرئيات والدروس',
      desc: 'دروس مرئية منظمة حسب العلماء والمواضيع مع حفظ سجل المشاهدة.',
      icon: PlayCircle,
    },
  ];

  const go = (id: SectionId) => {
    onNavigate(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pb-10">
      {/* Full-width Slim Ramadan Countdown Banner — Strictly on Home only */}
      <RamadanCountdownBar />

      {/* Asymmetric Editorial Hero */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-10 pb-12 sm:pt-14 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Right Column (Text & Search) */}
          <div className="lg:col-span-6 text-right">
            <p className="text-xs sm:text-sm font-semibold text-[#A67C32] dark:text-[#D4AF5A] mb-3">
              موسوعة إسلامية شاملة · قراءة وتدبر وذكر
            </p>
            <h1 className="font-amiri text-4xl sm:text-5xl lg:text-[50px] font-bold leading-[1.45] text-[#17201C] dark:text-[#F1EDE4]">
              رحاب هادئة لكتاب الله
              <br />
              والذكر والعلم النافع
            </h1>
            <p className="mt-5 text-base leading-[1.85] text-[#57635C] dark:text-[#A8B4C0] max-w-xl">
              منصة عربية تجمع بين المصحف الشريف مع التفسير والتلاوة، وموسوعة حصن المسلم، والأدعية، والدروس المرئية، والقصص التربوية، والمكتبة الإسلامية في تجربة روحانية مريحة للعين.
            </p>

            {/* Clean Search Box */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onOpenSearch(heroSearch.trim());
              }}
              className="mt-7 flex items-center gap-2 p-1.5 rounded-xl border border-[#E2D8C5] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#131D27] shadow-sm max-w-lg"
            >
              <div className="flex-1 flex items-center gap-2.5 px-3">
                <Search className="w-4 h-4 text-[#868E89] shrink-0" />
                <input
                  type="search"
                  aria-label="بحث سريع في الموسوعة"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="ابحث في القرآن، الأذكار، الأدعية، القصص، الكتب..."
                  className="flex-1 bg-transparent text-sm text-[#17201C] dark:text-[#F1EDE4] placeholder:text-[#868E89] focus:outline-none py-1.5"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#0D4A3A] hover:bg-[#0A3B2E] dark:bg-[#D4AF5A] dark:hover:bg-[#E0BF6E] text-[#FAF7F0] dark:text-[#0B1219] text-sm font-bold transition-colors cursor-pointer shrink-0"
              >
                بحث
              </button>
            </form>

            {/* Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onOpenSurah(1)}
                className="px-5 py-2.5 rounded-lg border border-[#0D4A3A] dark:border-[#D4AF5A] text-[#0D4A3A] dark:text-[#D4AF5A] hover:bg-[#0D4A3A] hover:text-[#FAF7F0] dark:hover:bg-[#D4AF5A] dark:hover:text-[#0B1219] text-sm font-bold transition-colors cursor-pointer"
              >
                تصفح المصحف الشريف
              </button>
              <button
                type="button"
                onClick={() => go('adhkar')}
                className="text-sm font-semibold text-[#17201C] dark:text-[#F1EDE4] hover:text-[#0D4A3A] dark:hover:text-[#D4AF5A] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>أذكار اليوم</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Left Column (Framed Courtyard Photograph + Verse Overlay) */}
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden border border-[#E2D8C5] dark:border-[#233242] shadow-md aspect-[4/3] bg-[#0D4A3A]">
              <img
                src={HERO_IMAGE_PATH}
                alt="فناء إسلامي هادئ بأقواس حجرية وإضاءة الفجر الدافئة"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#061A15]/90 via-[#061A15]/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-right text-[#FAF7F0]">
                <p className="font-serif text-xl sm:text-2xl leading-[1.85] text-[#FAF7F0]">
                  ﴿ وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ ﴾
                </p>
                <div className="mt-2 flex items-center gap-2 text-xs text-[#E5C57B] font-medium">
                  <span>سورة البقرة</span>
                  <span aria-hidden="true">·</span>
                  <span>آية 186</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Prayer Times Card */}
      <section aria-label="مواقيت الصلاة" className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-5 sm:p-7">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#EFE8DA] dark:border-[#1E2B39]">
            <div>
              <h2 className="text-lg font-bold text-[#17201C] dark:text-[#F1EDE4]">
                مواقيت الصلاة
              </h2>
              <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-1 tabular-nums">
                الصلاة القادمة:{' '}
                <strong className="text-[#0D4A3A] dark:text-[#D4AF5A]">
                  {prayer.nextPrayer.name}
                </strong>{' '}
                ({formatTimeArabic12(prayer.nextPrayer.time)}) · بعد{' '}
                {formatRemainingArabic(prayer.nextPrayer.minutesRemaining)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={geoCoords ? 'custom' : cityId}
                onChange={(e) => {
                  setGeoCoords(null);
                  setGeoNote(null);
                  setCityId(e.target.value);
                }}
                aria-label="اختر المدينة"
                className="h-10 rounded-lg border border-[#DDD2BE] dark:border-[#263646] bg-[#FAF7F0] dark:bg-[#0F1720] px-3.5 text-sm text-[#17201C] dark:text-[#F1EDE4] focus:outline-none focus:border-[#0D4A3A] cursor-pointer"
              >
                {geoCoords && <option value="custom">موقعي الحالي</option>}
                {PRESET_CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={geoBusy}
                className="h-10 px-4 rounded-lg border border-[#DDD2BE] dark:border-[#263646] bg-[#FAF7F0] dark:bg-[#0F1720] text-sm font-medium text-[#17201C] dark:text-[#F1EDE4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LocateFixed className={`w-4 h-4 text-[#0D4A3A] dark:text-[#D4AF5A] ${geoBusy ? 'animate-spin' : ''}`} />
                <span>{geoBusy ? 'جارٍ التحديد…' : 'موقعي الحالي'}</span>
              </button>
            </div>
          </div>

          {geoNote && (
            <p className="text-xs text-[#0D4A3A] dark:text-[#3AA37E] mt-3">{geoNote}</p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-5">
            {prayerRows.map((row) => {
              const isNext = prayer.nextPrayer.key === row.key;
              return (
                <div
                  key={row.key}
                  className={`rounded-xl px-4 py-4 text-center border transition-colors ${
                    isNext
                      ? 'bg-[#0D4A3A] text-[#FAF7F0] border-[#0D4A3A] dark:bg-[#16382E] dark:border-[#D4AF5A]/50'
                      : 'bg-[#FAF7F0] dark:bg-[#0F1720] border-[#EAE2D3] dark:border-[#1E2B39] text-[#17201C] dark:text-[#F1EDE4]'
                  }`}
                >
                  <div
                    className={`text-xs font-medium ${
                      isNext ? 'text-[#E5C57B]' : 'text-[#57635C] dark:text-[#9AA7B4]'
                    }`}
                  >
                    {row.label}
                  </div>
                  <div className="text-lg font-bold mt-1.5 tabular-nums">
                    {formatTimeArabic12(row.time)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Daily Picks (مختارات اليوم) */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-4 mb-6 border-b border-[#E5DCCB] dark:border-[#233242]">
          <div>
            <h2 className="font-serif text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
              مختارات اليوم
            </h2>
            <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-1">
              تتجدد تلقائيًا يوميًا{daily.hijriDateLabel ? ` · ${daily.hijriDateLabel}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setPickOffset((o) => o + 1);
              setShowTafsir(false);
            }}
            className="px-4 py-2 rounded-lg border border-[#E2D8C5] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#131D27] text-xs font-semibold text-[#17201C] dark:text-[#F1EDE4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>تجديد المختارات</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Ayah Card */}
          <article className="rounded-xl border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs mb-4">
                <span className="font-semibold text-[#A67C32] dark:text-[#D4AF5A]">آية اليوم</span>
                <span className="text-[#A67C32] dark:text-[#D4AF5A] tabular-nums">
                  {daily.ayah.surah} · {daily.ayah.ayahNumber}
                </span>
              </div>
              <p className="font-serif text-[23px] leading-[1.95] text-[#0D4A3A] dark:text-[#F1EDE4]">
                ﴿ {daily.ayah.text} ﴾
              </p>
              {showTafsir && (
                <p className="mt-4 p-3 rounded-lg bg-[#FAF7F0] dark:bg-[#0F1720] text-xs leading-relaxed text-[#4A5550] dark:text-[#B5C0CA]">
                  {daily.ayah.tafsir}
                </p>
              )}
            </div>
            <div className="mt-6 pt-4 border-t border-[#EFE8DA] dark:border-[#1E2B39] flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setShowTafsir((v) => !v)}
                className="font-semibold text-[#0D4A3A] dark:text-[#3AA37E] hover:underline cursor-pointer"
              >
                {showTafsir ? 'إخفاء التفسير الميسر' : 'عرض التفسير الميسر'}
              </button>
              <button
                type="button"
                onClick={() => onOpenSurah(daily.ayah.surahNumber)}
                className="text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4] cursor-pointer"
              >
                فتح السورة
              </button>
            </div>
          </article>

          {/* Hadith Card */}
          <article className="rounded-xl border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs mb-4">
                <span className="font-semibold text-[#A67C32] dark:text-[#D4AF5A]">حديث اليوم</span>
                <span className="text-[#A67C32] dark:text-[#D4AF5A]">{daily.hadith.narrator}</span>
              </div>
              <p className="font-serif text-[21px] leading-[1.95] text-[#17201C] dark:text-[#F1EDE4]">
                {daily.hadith.text}
              </p>
            </div>
            <p className="mt-6 pt-4 border-t border-[#EFE8DA] dark:border-[#1E2B39] text-xs leading-relaxed text-[#57635C] dark:text-[#9AA7B4]">
              {daily.hadith.benefit}
            </p>
          </article>

          {/* Dua Card */}
          <article className="rounded-xl border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs mb-4">
                <span className="font-semibold text-[#A67C32] dark:text-[#D4AF5A]">دعاء مختار</span>
                <span className="text-[#A67C32] dark:text-[#D4AF5A]">{daily.dua.source}</span>
              </div>
              <h3 className="text-sm font-bold text-[#0D4A3A] dark:text-[#3AA37E] mb-2">
                {daily.dua.title}
              </h3>
              <p className="font-serif text-[19px] leading-[1.95] text-[#17201C] dark:text-[#F1EDE4]">
                {daily.dua.text}
              </p>
            </div>
            <button
              type="button"
              onClick={() => go('duas')}
              className="mt-6 pt-4 border-t border-[#EFE8DA] dark:border-[#1E2B39] w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0D4A3A] dark:text-[#D4AF5A] hover:underline cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>تصفح موسوعة الأدعية</span>
            </button>
          </article>
        </div>
      </section>

      {/* Sections Directory (أقسام الموسوعة) */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 mt-16">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-4 mb-6 border-b border-[#E5DCCB] dark:border-[#233242]">
          <h2 className="font-serif text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            أقسام الموسوعة
          </h2>
          <span className="text-xs text-[#57635C] dark:text-[#9AA7B4]">
            وصول سريع لجميع المراجع اليومية
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {sectionCards.map((card) => {
            const Icon = card.icon;
            const locked = card.id === 'ramadan' && isRamadanLocked;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  if (locked) {
                    onNavigate(card.id);
                    return;
                  }
                  go(card.id);
                }}
                className={`group text-right rounded-xl p-6 transition-colors flex flex-col justify-between cursor-pointer border ${
                  locked
                    ? 'bg-[#FAF7F0]/90 dark:bg-[#101922] border-dashed border-[#D4AF37]/55 opacity-85 hover:opacity-100'
                    : 'bg-[#FFFFFF] dark:bg-[#131D27] border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <Icon
                      className={`w-5 h-5 ${
                        locked
                          ? 'text-[#B8922E] dark:text-[#D4AF37]'
                          : 'text-[#0D4A3A] dark:text-[#D4AF5A]'
                      }`}
                      strokeWidth={1.7}
                    />
                    {locked ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#D4AF37]/20 text-[#7A5D14] dark:text-[#E8CE82] text-[11px] font-bold">
                        <Lock className="w-3 h-3" />
                        <span>قريباً</span>
                      </span>
                    ) : (
                      <span className="text-xs text-[#57635C] dark:text-[#9AA7B4]">
                        {card.meta}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-[#17201C] dark:text-[#F1EDE4] group-hover:text-[#0D4A3A] dark:group-hover:text-[#D4AF5A] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#57635C] dark:text-[#9AA7B4] mt-2">
                    {card.desc}
                  </p>
                </div>

                <div
                  className={`mt-5 inline-flex items-center gap-1.5 text-xs font-bold ${
                    locked
                      ? 'text-[#8C6D1F] dark:text-[#D9C48A]'
                      : 'text-[#0D4A3A] dark:text-[#D4AF5A]'
                  }`}
                >
                  {locked ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>مغلق مؤقتاً · ترقبوه قريباً</span>
                    </>
                  ) : (
                    <>
                      <span>دخول القسم</span>
                      <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Latest Added Episodes (أحدث الحلقات المضافة) */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 mt-16">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-4 mb-6 border-b border-[#E5DCCB] dark:border-[#233242]">
          <h2 className="font-serif text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            أحدث الحلقات المضافة
          </h2>
          <button
            type="button"
            onClick={() => go('media')}
            className="text-sm font-semibold text-[#0D4A3A] dark:text-[#D4AF5A] inline-flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>عرض جميع الحلقات</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {latestEpisodes.map((ep) => {
            const scholar = db.scholars.find((s) => s.id === ep.scholarId);
            return (
              <button
                key={ep.id}
                type="button"
                onClick={() => onPlayEpisode(ep)}
                className="group text-right rounded-xl border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] overflow-hidden hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] transition-colors cursor-pointer flex flex-col"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#17201C]">
                  <SafeImage
                    src={`https://i.ytimg.com/vi/${ep.youtubeId}/hqdefault.jpg`}
                    alt={ep.title}
                    fallbackTitle={ep.title}
                    fallbackTone={scholar?.accentColor ?? '#0D4A3A'}
                    aspectClassName="aspect-video"
                    className="group-hover:scale-105 transition-transform duration-300"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-black/20 flex items-center justify-center"
                  >
                    <span className="h-11 w-11 rounded-full bg-[#0D4A3A]/90 border border-[#D4AF5A]/60 text-[#FAF7F0] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                      <Play className="w-4 h-4 fill-current" />
                    </span>
                  </span>
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/75 text-[11px] font-medium text-white">
                    {ep.duration}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] font-semibold text-[#A67C32] dark:text-[#D4AF5A]">
                      {ep.topic}
                    </div>
                    <h3 className="text-base font-bold text-[#17201C] dark:text-[#F1EDE4] mt-1 leading-snug line-clamp-2">
                      {ep.title}
                    </h3>
                  </div>
                  <div className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-3 truncate">
                    {scholar?.name ?? ep.channelName}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
