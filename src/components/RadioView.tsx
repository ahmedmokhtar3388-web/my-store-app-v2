import { useMemo, useState } from 'react';
import {
  ChevronDown,
  Clock,
  Heart,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Search,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RadioStation } from '../types';
import { RADIO_STATIONS } from '../data/oasisData';
import { normalizeArabic } from '../utils/search';

interface RadioViewProps {
  currentStation: RadioStation | null;
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  volume: number;
  isMuted: boolean;
  sleepSecondsLeft: number | null;
  favoriteIds: string[];
  onPlayStation: (station: RadioStation) => void;
  onTogglePlay: () => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onSetSleepTimer: (minutes: number | null) => void;
  onToggleFavorite: (stationId: string) => void;
}

const CATEGORIES = ['الكل', 'المفضلة', 'قرآن كريم', 'قراء', 'تفسير وسيرة', 'رقائق وأدعية'] as const;
const TIMER_PRESETS = [
  { minutes: null, label: 'إيقاف المؤقت' },
  { minutes: 15, label: '15 دقيقة' },
  { minutes: 30, label: '30 دقيقة' },
  { minutes: 45, label: '45 دقيقة' },
  { minutes: 60, label: 'ساعة' },
];

function formatCountdown(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function RadioView({
  currentStation,
  isPlaying,
  isLoading,
  error,
  volume,
  isMuted,
  sleepSecondsLeft,
  favoriteIds,
  onPlayStation,
  onTogglePlay,
  onVolumeChange,
  onToggleMute,
  onSetSleepTimer,
  onToggleFavorite,
}: RadioViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('الكل');
  const [searchText, setSearchText] = useState('');

  const filteredStations = useMemo(() => {
    const q = normalizeArabic(searchText);
    return RADIO_STATIONS.filter((st) => {
      if (selectedCategory === 'المفضلة' && !favoriteIds.includes(st.id)) return false;
      if (
        selectedCategory !== 'الكل' &&
        selectedCategory !== 'المفضلة' &&
        st.category !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        normalizeArabic(st.name).includes(q) ||
        normalizeArabic(st.description).includes(q) ||
        normalizeArabic(st.country).includes(q)
      );
    });
  }, [selectedCategory, searchText, favoriteIds]);

  const activeStation = currentStation ?? RADIO_STATIONS[0];

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 space-y-8">
      {/* Header */}
      <div className="border-b border-[#E2D8C5] dark:border-[#233242] pb-6">
        <div className="text-xs font-medium text-[#A67C32] dark:text-[#D4AF5A] mb-1">
          بث متواصل على مدار الساعة
        </div>
        <h1 className="font-amiri text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
          الإذاعة الإسلامية المباشرة
        </h1>
        <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-1">
          استمع إلى إذاعات القرآن الكريم وكبار القراء والتفسير والسيرة في الخلفية أثناء تصفحك للمنصة
        </p>
      </div>

      {/* Featured Player Deck */}
      <section className="bg-[#0D4A3A] dark:bg-[#102620] text-[#FAF7F0] rounded-2xl p-6 sm:p-8 border border-[#0A3B2E] dark:border-[#21453A] space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-16 h-16 shrink-0 rounded-xl bg-[#FAF7F0]/10 border border-[#D4AF5A]/50 flex items-center justify-center">
              <Radio className="w-8 h-8 text-[#D4AF5A]" strokeWidth={1.6} />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="text-xs text-[#E5D7B8] flex items-center gap-2">
                <span>{activeStation.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeStation.country}</span>
                {isPlaying && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#D4AF5A] font-medium">قيد البث الآن</span>
                  </>
                )}
              </div>
              <h2 className="font-amiri text-2xl sm:text-3xl font-bold leading-snug">
                {activeStation.name}
              </h2>
              <p className="text-sm text-[#DCE7E2] max-w-2xl leading-relaxed">
                {activeStation.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(activeStation.id)}
              aria-label={favoriteIds.includes(activeStation.id) ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
              className={`h-11 w-11 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                favoriteIds.includes(activeStation.id)
                  ? 'bg-[#D4AF5A]/20 border-[#D4AF5A] text-[#D4AF5A]'
                  : 'border-[#FAF7F0]/25 text-[#FAF7F0] hover:border-[#D4AF5A]'
              }`}
            >
              <Heart
                className={`w-5 h-5 ${favoriteIds.includes(activeStation.id) ? 'fill-current' : ''}`}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                if (currentStation?.id === activeStation.id) onTogglePlay();
                else onPlayStation(activeStation);
              }}
              className="h-12 px-7 rounded-lg bg-[#D4AF5A] text-[#0B1219] text-sm font-bold inline-flex items-center gap-2 hover:bg-[#E0BE6C] transition-colors cursor-pointer"
            >
              {isLoading ? (
                <span>جارٍ الاتصال…</span>
              ) : isPlaying && currentStation?.id === activeStation.id ? (
                <>
                  <Pause className="w-5 h-5 fill-current" />
                  <span>إيقاف مؤقت</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current" />
                  <span>تشغيل الإذاعة</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Audio Bar, Visualizer & Controls */}
        <div className="pt-5 border-t border-[#FAF7F0]/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Calm equalizer bars */}
          <div className="flex items-center gap-1.5 h-7" aria-hidden="true">
            {[0.45, 0.8, 0.6, 1, 0.55, 0.9, 0.5, 0.75, 0.4, 0.85, 0.65, 0.5].map((h, i) => (
              <span
                key={i}
                className={`w-1 rounded-full bg-[#D4AF5A] transition-all duration-300 ${
                  isPlaying ? 'opacity-95 animate-pulse' : 'opacity-30'
                }`}
                style={{
                  height: isPlaying ? `${Math.round(h * 26)}px` : '5px',
                  animationDelay: `${i * 110}ms`,
                  animationDuration: '1.4s',
                }}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-5">
            {/* Volume Control */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'إلغاء كتم الصوت' : 'كتم الصوت'}
                className="text-[#E5D7B8] hover:text-white cursor-pointer"
              >
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                aria-label="مستوى الصوت"
                className="w-24 accent-[#D4AF5A] cursor-pointer"
              />
            </div>

            {/* Sleep Timer */}
            <div className="flex items-center gap-2 text-xs">
              <Clock className="w-4 h-4 text-[#D4AF5A]" />
              <span className="text-[#E5D7B8]">مؤقت النوم:</span>
              <div className="relative">
                <select
                  value={sleepSecondsLeft !== null ? 'custom' : ''}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (!v) onSetSleepTimer(null);
                    else onSetSleepTimer(Number(v));
                  }}
                  aria-label="مؤقت إيقاف الإذاعة"
                  className="appearance-none h-8 pr-2.5 pl-7 rounded-md bg-[#FAF7F0]/10 border border-[#FAF7F0]/20 text-xs text-[#FAF7F0] cursor-pointer"
                >
                  {sleepSecondsLeft !== null && (
                    <option value="custom" className="text-[#17201C]">
                      متبقٍ {formatCountdown(sleepSecondsLeft)}
                    </option>
                  )}
                  {TIMER_PRESETS.map((t) => (
                    <option
                      key={String(t.minutes)}
                      value={t.minutes === null ? '' : String(t.minutes)}
                      className="text-[#17201C]"
                    >
                      {t.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#E5D7B8] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#9A3412]/30 border border-[#F59E0B]/40 rounded-lg px-4 py-2.5 text-xs text-[#FDE68A]">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => onPlayStation(activeStation)}
              className="inline-flex items-center gap-1 underline font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة المحاولة</span>
            </button>
          </div>
        )}
      </section>

      {/* Filter & Search */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] border-[#0D4A3A] dark:border-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
                  : 'bg-[#FFFFFF] dark:bg-[#131D27] border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A]'
              }`}
            >
              {cat === 'المفضلة' ? `المفضلة (${favoriteIds.length})` : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#57635C] dark:text-[#9AA7B4] absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="ابحث عن إذاعة أو قارئ..."
            className="w-full h-10 pr-10 pl-4 rounded-lg bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] text-sm text-[#17201C] dark:text-[#F1EDE4] focus:outline-none focus:border-[#0D4A3A] dark:focus:border-[#D4AF5A]"
            aria-label="بحث في الإذاعات"
          />
        </div>
      </section>

      {/* Station Grid */}
      {filteredStations.length === 0 ? (
        <div className="py-14 text-center bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl text-sm text-[#57635C] dark:text-[#9AA7B4]">
          لا توجد إذاعات مطابقة للبحث أو التصنيف المختار.
        </div>
      ) : (
        <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredStations.map((st) => {
            const isActive = currentStation?.id === st.id;
            const isFav = favoriteIds.includes(st.id);
            return (
              <article
                key={st.id}
                className={`bg-[#FFFFFF] dark:bg-[#131D27] border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isActive
                    ? 'border-[#0D4A3A] dark:border-[#D4AF5A]'
                    : 'border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A]/70 dark:hover:border-[#D4AF5A]/70'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#A67C32] dark:text-[#D4AF5A]">
                      {st.category} · {st.country}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(st.id)}
                      aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                        isFav
                          ? 'text-[#A67C32] dark:text-[#D4AF5A]'
                          : 'text-[#57635C]/70 dark:text-[#9AA7B4]/70 hover:text-[#A67C32]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <h3 className="font-amiri text-xl font-bold text-[#17201C] dark:text-[#F1EDE4] leading-snug">
                    {st.name}
                  </h3>
                  <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] leading-relaxed">
                    {st.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E2D8C5]/70 dark:border-[#233242] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (isActive) onTogglePlay();
                      else onPlayStation(st);
                    }}
                    className={`h-9 px-4 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      isActive && isPlaying
                        ? 'bg-[#A67C32] dark:bg-[#D4AF5A] text-white dark:text-[#0B1219]'
                        : 'bg-[#0D4A3A] dark:bg-[#1D5C49] text-[#FAF7F0] hover:opacity-95'
                    }`}
                  >
                    {isActive && isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-current" />
                        <span>إيقاف</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>استماع</span>
                      </>
                    )}
                  </button>
                  {isActive && isPlaying && (
                    <span className="text-xs text-[#0D4A3A] dark:text-[#3AA37E] font-medium">
                      تعمل الآن
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
