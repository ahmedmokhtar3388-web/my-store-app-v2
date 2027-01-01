import { useMemo, useState } from 'react';
import {
  Heart,
  Loader2,
  Pause,
  Play,
  Radio as RadioIcon,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RadioStation } from '../types';
import { RADIO_STATIONS } from '../data/seedData';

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
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
  onSetSleepTimer: (mins: number | null) => void;
  onToggleFavorite: (id: string) => void;
}

const CATEGORIES: ('الكل' | 'المفضلة' | RadioStation['category'])[] = [
  'الكل',
  'المفضلة',
  'قرآن كريم',
  'قراء',
  'تفسير وسيرة',
  'رقائق وأدعية',
];

function formatSleep(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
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
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('الكل');

  const stations = useMemo(() => {
    if (category === 'الكل') return RADIO_STATIONS;
    if (category === 'المفضلة') return RADIO_STATIONS.filter((s) => favoriteIds.includes(s.id));
    return RADIO_STATIONS.filter((s) => s.category === category);
  }, [category, favoriteIds]);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
          إذاعات القرآن الكريم المباشرة
        </h1>
        <p className="text-sm text-[#57635C] dark:text-[#9CA3AF] mt-1">
          بث حي على مدار الساعة لكبار القراء وبرامج التفسير والسيرة والأذكار
        </p>
      </div>

      {/* Active Player Card */}
      <div className="rounded-xl border border-[#D4AF5A]/45 bg-[#0D4A3A] dark:bg-[#102722] text-[#FAF7F0] p-6 mb-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (currentStation) onTogglePlay();
                else onPlayStation(RADIO_STATIONS[0]);
              }}
              aria-label={isPlaying ? 'إيقاف البث' : 'تشغيل البث'}
              className="h-14 w-14 rounded-full bg-[#D4AF5A] text-[#0B1219] flex items-center justify-center shrink-0 cursor-pointer hover:bg-[#E0BF6E]"
            >
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-6 h-6 fill-current" />
              ) : (
                <Play className="w-6 h-6 fill-current" />
              )}
            </button>
            <div className="min-w-0">
              <div className="text-xs text-[#E5C57B] font-medium">
                {currentStation
                  ? isLoading
                    ? 'جارٍ الاتصال بالبث المباشر…'
                    : isPlaying
                    ? 'يُبث الآن مباشرة'
                    : 'متوقف مؤقتًا'
                  : 'اختر إذاعة لبدء الاستماع'}
              </div>
              <h2 className="font-serif text-2xl font-bold truncate mt-0.5">
                {currentStation?.name ?? RADIO_STATIONS[0].name}
              </h2>
              <p className="text-xs text-[#D5E3DC] mt-0.5 truncate">
                {currentStation?.description ?? RADIO_STATIONS[0].description}
              </p>
            </div>
          </div>

          {/* Volume & Sleep Timer */}
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'إلغاء كتم الصوت' : 'كتم الصوت'}
                className="p-1.5 rounded-md hover:bg-[#FAF7F0]/10 cursor-pointer"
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

            <div className="flex items-center gap-1.5 text-xs">
              <Timer className="w-4 h-4 text-[#D4AF5A]" />
              <select
                value=""
                onChange={(e) => {
                  const v = e.target.value;
                  onSetSleepTimer(v === 'off' ? null : Number(v));
                }}
                aria-label="مؤقت النوم"
                className="rounded-md bg-[#083529] border border-[#D4AF5A]/35 px-2.5 py-1.5 text-xs text-[#FAF7F0] focus:outline-none cursor-pointer"
              >
                <option value="" disabled>
                  {sleepSecondsLeft !== null ? `إيقاف بعد ${formatSleep(sleepSecondsLeft)}` : 'مؤقت النوم'}
                </option>
                <option value="15">15 دقيقة</option>
                <option value="30">30 دقيقة</option>
                <option value="60">60 دقيقة</option>
                <option value="off">إلغاء المؤقت</option>
              </select>
            </div>
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-xs text-[#FCD34D]">
            {error}
          </p>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium cursor-pointer ${
              category === c
                ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
                : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E5DCCB] dark:border-[#233242] text-[#2D3A34] dark:text-[#D6D2C9]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Stations Grid */}
      {stations.length === 0 ? (
        <div className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] py-12 text-center text-sm text-[#57635C] dark:text-[#9CA3AF]">
          لا توجد إذاعات مفضلة بعد. اضغط على القلب بجانب أي إذاعة لحفظها هنا.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stations.map((station) => {
            const selected = currentStation?.id === station.id;
            const fav = favoriteIds.includes(station.id);
            return (
              <article
                key={station.id}
                className={`rounded-xl border p-5 flex flex-col transition-colors ${
                  selected
                    ? 'border-[#0D4A3A] dark:border-[#D4AF5A] bg-[#F2F7F5] dark:bg-[#152824]'
                    : 'border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A] font-medium">
                    {station.category} · {station.country}
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(station.id)}
                    aria-label={fav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                    className={`p-1 cursor-pointer ${
                      fav ? 'text-[#B91C1C] dark:text-[#F87171]' : 'text-[#868E89]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${fav ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <h3 className="font-serif text-xl font-bold text-[#17201C] dark:text-[#F1EDE4] mt-1.5">
                  {station.name}
                </h3>
                <p className="text-xs text-[#57635C] dark:text-[#9CA3AF] leading-relaxed mt-1.5 flex-1">
                  {station.description}
                </p>

                <button
                  type="button"
                  onClick={() => (selected ? onTogglePlay() : onPlayStation(station))}
                  className={`mt-4 h-10 rounded-md text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    selected && isPlaying
                      ? 'bg-[#D4AF5A] text-[#0B1219]'
                      : 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219] hover:opacity-90'
                  }`}
                >
                  {selected && isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : selected && isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <RadioIcon className="w-4 h-4" />
                  )}
                  <span>{selected && isPlaying ? 'إيقاف مؤقت' : 'استماع مباشر'}</span>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
