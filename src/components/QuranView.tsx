import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark as BookmarkIcon,
  Check,
  ChevronDown,
  ChevronRight,
  Minus,
  Pause,
  Play,
  Plus,
  Search,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { AyahItem, Bookmark } from '../types';
import {
  ALL_JUZ,
  ALL_SURAHS,
  fetchSurahWithTafsir,
  getAyahAudioUrl,
  getFirstAvailableSurah,
  getFullSurahAudioUrl,
  getNextAvailableSurah,
  isSurahAvailableForReciter,
  RECITERS,
} from '../data/quranMeta';
import { normalizeArabic } from '../utils/search';
import { getSurahMasteryPercent } from '../utils/khatmah';

interface QuranViewProps {
  initialSurah?: number | null;
  bookmarks: Bookmark[];
  onToggleBookmark: (entry: Bookmark) => void;
  memorizedMap?: Record<number, number[]>;
  onToggleMasteredAyah?: (surahNumber: number, ayahNumberInSurah: number) => void;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];

function formatDuration(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '00:00';
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function QuranView({
  initialSurah,
  bookmarks,
  onToggleBookmark,
  memorizedMap = {},
  onToggleMasteredAyah,
}: QuranViewProps) {
  const [indexTab, setIndexTab] = useState<'surahs' | 'juz' | 'bookmarks'>('surahs');
  const [filterText, setFilterText] = useState('');
  const [selectedSurahNum, setSelectedSurahNum] = useState<number | null>(initialSurah ?? null);
  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
  const [loadState, setLoadState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [dataSource, setDataSource] = useState<'live' | 'cache' | 'offline'>('offline');
  const [fontSize, setFontSize] = useState<number>(30);
  const [activeAyah, setActiveAyah] = useState<AyahItem | null>(null);
  const [reciterId, setReciterId] = useState<string>(RECITERS[0].id);

  // Playback mode: continuous full surah vs ayah-by-ayah
  const [audioMode, setAudioMode] = useState<'full' | 'ayah'>('full');
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [autoNextSurah, setAutoNextSurah] = useState(true);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ayahElsRef = useRef<Record<number, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (initialSurah) {
      setSelectedSurahNum(initialSurah);
    }
  }, [initialSurah]);

  const selectedSurah = useMemo(
    () => ALL_SURAHS.find((s) => s.number === selectedSurahNum) ?? null,
    [selectedSurahNum]
  );

  const activeReciter = useMemo(
    () => RECITERS.find((r) => r.id === reciterId) ?? RECITERS[0],
    [reciterId]
  );

  const murattalReciters = useMemo(
    () => RECITERS.filter((r) => !r.availableSurahs || r.availableSurahs.length === 0),
    []
  );

  const archivalReciters = useMemo(
    () => RECITERS.filter((r) => r.availableSurahs && r.availableSurahs.length > 0),
    []
  );

  const isCurrentSurahAvailable = useMemo(
    () => (selectedSurah ? isSurahAvailableForReciter(reciterId, selectedSurah.number) : true),
    [reciterId, selectedSurah]
  );

  const supportsAyahMode = activeReciter.supportsAyahByAyah !== false;

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    if (!selectedSurahNum) return;
    let cancelled = false;
    setLoadState('loading');
    setActiveAyah(null);
    setPlayingIdx(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(null);
    if (audioRef.current) {
      audioRef.current.pause();
    }

    fetchSurahWithTafsir(selectedSurahNum).then((res) => {
      if (cancelled) return;
      if (res.ayahs.length > 0) {
        setAyahs(res.ayahs);
        setDataSource(res.source);
        setLoadState('ready');
      } else {
        setAyahs([]);
        setLoadState('error');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [selectedSurahNum]);

  const playFullSurah = useCallback(
    (surahNum: number, rId: string) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (!isSurahAvailableForReciter(rId, surahNum)) {
        const rec = RECITERS.find((r) => r.id === rId);
        const firstSurah = ALL_SURAHS.find((s) => s.number === getFirstAvailableSurah(rId));
        setIsPlaying(false);
        setAudioError(
          `لا تتوفر هذه السورة للشيخ ${rec?.name ?? ''} — تبدأ التسجيلات المتاحة من سورة ${firstSurah?.name ?? 'البقرة'}.`
        );
        return;
      }
      setAudioError(null);
      setPlayingIdx(null);
      const targetUrl = getFullSurahAudioUrl(rId, surahNum);
      if (audio.src !== targetUrl) {
        audio.src = targetUrl;
        audio.playbackRate = playbackRate;
      }
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
          setAudioError('تعذر تشغيل ملف السورة الكاملة حاليًا (تحقق من الاتصال بالإنترنت).');
        });
    },
    [playbackRate]
  );

  const playAyahAtIndex = useCallback(
    (idx: number) => {
      const target = ayahs[idx];
      if (!target || !audioRef.current) return;
      if (activeReciter.supportsAyahByAyah === false) {
        setAudioMode('full');
        if (selectedSurah) playFullSurah(selectedSurah.number, reciterId);
        return;
      }
      setAudioMode('ayah');
      setAudioError(null);
      setPlayingIdx(idx);
      setActiveAyah(target);
      audioRef.current.src = getAyahAudioUrl(
        reciterId,
        target.number,
        selectedSurah?.number,
        target.numberInSurah
      );
      audioRef.current.playbackRate = playbackRate;
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
          setAudioError('تعذر تشغيل التلاوة الصوتية حاليًا (تحقق من الاتصال بالإنترنت).');
        });
      const el = ayahElsRef.current[target.numberInSurah];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    },
    [ayahs, reciterId, playbackRate, activeReciter.supportsAyahByAyah, selectedSurah, playFullSurah]
  );

  const handleTogglePlay = () => {
    if (!audioRef.current || !selectedSurah) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    if (audioMode === 'full') {
      playFullSurah(selectedSurah.number, reciterId);
    } else if (playingIdx !== null) {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setAudioError('تعذر تشغيل الصوت.'));
    } else if (ayahs.length > 0) {
      playAyahAtIndex(0);
    }
  };

  const handleSwitchMode = (nextMode: 'full' | 'ayah') => {
    if (nextMode === audioMode) return;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
    }
    setIsPlaying(false);
    setPlayingIdx(null);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(null);
    setAudioMode(nextMode);
  };

  const handleSeek = (val: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = val;
    setCurrentTime(val);
  };

  useEffect(() => {
    const nextReciter = RECITERS.find((r) => r.id === reciterId);
    if (nextReciter?.supportsAyahByAyah === false && audioMode === 'ayah') {
      setAudioMode('full');
    }
    setAudioError(null);
    if (!selectedSurah || !isPlaying) return;
    if (nextReciter?.supportsAyahByAyah === false || audioMode === 'full') {
      playFullSurah(selectedSurah.number, reciterId);
    } else if (playingIdx !== null) {
      playAyahAtIndex(playingIdx);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reciterId]);

  const filteredSurahs = useMemo(() => {
    const q = normalizeArabic(filterText);
    if (!q) return ALL_SURAHS;
    return ALL_SURAHS.filter(
      (s) =>
        normalizeArabic(s.name).includes(q) ||
        normalizeArabic(s.englishName).includes(q) ||
        String(s.number) === q
    );
  }, [filterText]);

  const isBookmarked = (surahNum: number, ayahNum: number) =>
    bookmarks.some((b) => b.surahNumber === surahNum && b.ayahNumberInSurah === ayahNum);

  const isMastered = (surahNum: number, ayahNum: number) =>
    (memorizedMap[surahNum] ?? []).includes(ayahNum);

  const handleRetryLoad = () => {
    if (!selectedSurahNum) return;
    setLoadState('loading');
    fetchSurahWithTafsir(selectedSurahNum).then((res) => {
      if (res.ayahs.length > 0) {
        setAyahs(res.ayahs);
        setDataSource(res.source);
        setLoadState('ready');
      } else {
        setLoadState('error');
      }
    });
  };

  // Surah / Juz Index View
  if (!selectedSurah) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-6">
          <div>
            <h1 className="font-amiri text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
              المصحف الشريف
            </h1>
            <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-1">
              فهرس 114 سورة و30 جزءًا مع التفسير الميسر وخيار تشغيل السورة كاملة متصلة أو آية بآية
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#F2ECE0] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-lg w-fit">
            {[
              { id: 'surahs', label: 'السور (114)' },
              { id: 'juz', label: 'الأجزاء (30)' },
              { id: 'bookmarks', label: `العلامات (${bookmarks.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setIndexTab(tab.id as 'surahs' | 'juz' | 'bookmarks')}
                className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  indexTab === tab.id
                    ? 'bg-[#FFFFFF] dark:bg-[#1D2B38] text-[#0D4A3A] dark:text-[#D4AF5A] shadow-sm'
                    : 'text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {indexTab === 'surahs' && (
          <div className="space-y-6">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-[#57635C] dark:text-[#9AA7B4] absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="ابحث باسم السورة أو رقمها..."
                className="w-full h-11 pr-10 pl-4 rounded-lg bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] text-sm text-[#17201C] dark:text-[#F1EDE4] focus:outline-none focus:border-[#0D4A3A] dark:focus:border-[#D4AF5A]"
                aria-label="تصفية السور"
              />
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSurahs.map((s) => {
                const mastery = getSurahMasteryPercent(memorizedMap[s.number], s.ayahCount);
                return (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => setSelectedSurahNum(s.number)}
                    className="group text-right p-4 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] rounded-xl flex items-center justify-between gap-4 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 shrink-0 rounded-md border border-[#E2D8C5] dark:border-[#2A3B4C] bg-[#FAF7F0] dark:bg-[#0B1219] flex items-center justify-center text-sm font-bold text-[#0D4A3A] dark:text-[#D4AF5A] tabular-nums">
                        {s.number}
                      </div>
                      <div className="min-w-0">
                        <div className="font-amiri text-xl font-bold text-[#17201C] dark:text-[#F1EDE4] group-hover:text-[#0D4A3A] dark:group-hover:text-[#D4AF5A] transition-colors">
                          سورة {s.name}
                        </div>
                        <div className="text-xs text-[#57635C] dark:text-[#9AA7B4] tabular-nums">
                          {s.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} · {s.ayahCount} آية · جزء {s.juz}
                        </div>
                      </div>
                    </div>
                    <div className="text-left shrink-0 space-y-0.5">
                      <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A] tabular-nums">
                        ص {s.pageStart}
                      </div>
                      {mastery > 0 && (
                        <div className="text-[11px] text-[#0D4A3A] dark:text-[#3AA37E] tabular-nums font-medium">
                          حفظ {mastery}%
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {indexTab === 'juz' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ALL_JUZ.map((j) => {
              const startSurah = ALL_SURAHS.find((s) => s.number === j.startSurah);
              return (
                <button
                  key={j.number}
                  type="button"
                  onClick={() => setSelectedSurahNum(j.startSurah)}
                  className="text-right p-5 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] rounded-xl transition-colors cursor-pointer"
                >
                  <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A] tabular-nums mb-1">
                    جزء {j.number} من 30
                  </div>
                  <div className="font-amiri text-xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
                    {j.name}
                  </div>
                  <div className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-2">
                    يبدأ من سورة {startSurah?.name} · آية {j.startAyah}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {indexTab === 'bookmarks' && (
          <div className="space-y-4">
            {bookmarks.length === 0 ? (
              <div className="py-16 text-center bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl">
                <BookmarkIcon className="w-8 h-8 mx-auto text-[#A67C32]/70 dark:text-[#D4AF5A]/70 mb-3" />
                <p className="font-medium text-[#17201C] dark:text-[#F1EDE4]">
                  لا توجد علامات وقوف محفوظة بعد
                </p>
                <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-1">
                  افتح أي سورة وانقر على آية ثم اختر «حفظ علامة الوقوف».
                </p>
              </div>
            ) : (
              bookmarks.map((b) => (
                <div
                  key={`${b.surahNumber}-${b.ayahNumberInSurah}`}
                  className="p-5 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A] tabular-nums">
                      سورة {b.surahName} · آية {b.ayahNumberInSurah}
                    </div>
                    <p className="font-amiri text-xl text-[#17201C] dark:text-[#F1EDE4] mt-1">
                      ﴿ {b.ayahSnippet} ﴾
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedSurahNum(b.surahNumber)}
                      className="px-4 py-2 rounded-md bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219] text-xs font-medium cursor-pointer"
                    >
                      متابعة القراءة
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(b)}
                      className="px-3 py-2 rounded-md border border-[#E2D8C5] dark:border-[#233242] text-xs text-[#57635C] dark:text-[#9AA7B4] hover:text-[#9A3412] cursor-pointer"
                    >
                      إزالة
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    );
  }

  // Surah Reading View
  const currentActiveAyah = activeAyah;
  const bookmarkedActive = currentActiveAyah
    ? isBookmarked(selectedSurah.number, currentActiveAyah.numberInSurah)
    : false;
  const masteredActive = currentActiveAyah
    ? isMastered(selectedSurah.number, currentActiveAyah.numberInSurah)
    : false;
  const surahMasteryPct = getSurahMasteryPercent(
    memorizedMap[selectedSurah.number],
    selectedSurah.ayahCount
  );

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-6 pb-40 space-y-6">
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => {
          if (audioMode === 'ayah') {
            if (playingIdx !== null && playingIdx < ayahs.length - 1) {
              playAyahAtIndex(playingIdx + 1);
            } else {
              setIsPlaying(false);
            }
          } else {
            const nextNum = getNextAvailableSurah(reciterId, selectedSurah.number);
            if (autoNextSurah && nextNum !== null) {
              setSelectedSurahNum(nextNum);
              setTimeout(() => playFullSurah(nextNum, reciterId), 250);
            } else {
              setIsPlaying(false);
            }
          }
        }}
        onError={() => {
          setIsPlaying(false);
          setAudioError(
            audioMode === 'full'
              ? 'تعذر تحميل ملف السورة الكاملة من الخادم الصوتي حاليًا.'
              : 'تعذر تحميل مقطع الصوت لهذه الآية.'
          );
        }}
      />

      {/* Reading Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2D8C5] dark:border-[#233242]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (audioRef.current) audioRef.current.pause();
              setIsPlaying(false);
              setSelectedSurahNum(null);
            }}
            className="h-10 px-3.5 rounded-md border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-sm text-[#17201C] dark:text-[#F1EDE4] inline-flex items-center gap-1.5 hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
            <span>الفهرس</span>
          </button>
          <div>
            <h1 className="font-amiri text-2xl sm:text-3xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A]">
              سورة {selectedSurah.name}
            </h1>
            <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] tabular-nums">
              {selectedSurah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} · {selectedSurah.ayahCount} آية · جزء {selectedSurah.juz} · الحفظ {surahMasteryPct}%
            </p>
          </div>
        </div>

        {/* Font Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.max(20, s - 3))}
            className="h-9 w-9 rounded-md border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] inline-flex items-center justify-center text-[#17201C] dark:text-[#F1EDE4] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] cursor-pointer"
            aria-label="تصغير حجم الخط القرآني"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-xs text-[#57635C] dark:text-[#9AA7B4] min-w-[44px] text-center tabular-nums">
            {fontSize}px
          </span>
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.min(46, s + 3))}
            className="h-9 w-9 rounded-md border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] inline-flex items-center justify-center text-[#17201C] dark:text-[#F1EDE4] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] cursor-pointer"
            aria-label="تكبير حجم الخط القرآني"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content + Tafsir Side Panel */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-6 sm:p-10">
          {selectedSurah.number !== 1 && selectedSurah.number !== 9 && (
            <div className="text-center font-amiri text-2xl sm:text-3xl text-[#0D4A3A] dark:text-[#D4AF5A] pb-6 mb-6 border-b border-[#E2D8C5]/70 dark:border-[#233242]">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </div>
          )}

          {loadState === 'loading' && (
            <div className="py-20 text-center space-y-3">
              <div className="w-7 h-7 mx-auto rounded-full border-2 border-[#0D4A3A] dark:border-[#D4AF5A] border-t-transparent animate-spin" />
              <p className="text-sm text-[#57635C] dark:text-[#9AA7B4]">جارٍ تحميل الآيات والتفسير الميسر...</p>
            </div>
          )}

          {loadState === 'error' && (
            <div className="py-16 text-center space-y-3">
              <p className="font-medium text-[#17201C] dark:text-[#F1EDE4]">
                تعذر جلب آيات هذه السورة الآن
              </p>
              <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] max-w-md mx-auto">
                تحقق من الاتصال بالإنترنت أو تصفح السور المتاحة دون اتصال (الفاتحة، العصر، الكوثر، الإخلاص، الفلق، الناس).
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRetryLoad}
                  className="px-4 py-2 rounded-md bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219] text-sm cursor-pointer"
                >
                  إعادة المحاولة
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSurahNum(1)}
                  className="px-4 py-2 rounded-md border border-[#E2D8C5] dark:border-[#233242] text-sm text-[#17201C] dark:text-[#F1EDE4] cursor-pointer"
                >
                  فتح سورة الفاتحة
                </button>
              </div>
            </div>
          )}

          {loadState === 'ready' && (
            <>
              <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] mb-6 text-center">
                انقر على أي آية لعرض التفسير الميسر، أو تعليمها كمُتقنة الحفظ، أو بدء التلاوة منها
                {dataSource === 'offline' ? ' · نسخة مدمجة' : ''}
              </p>
              <div className="quran-text text-right" style={{ fontSize: `${fontSize}px` }}>
                {ayahs.map((ayah, idx) => {
                  const isRecited = audioMode === 'ayah' && playingIdx === idx;
                  const isSelected = activeAyah?.numberInSurah === ayah.numberInSurah;
                  const marked = isBookmarked(selectedSurah.number, ayah.numberInSurah);
                  const mastered = isMastered(selectedSurah.number, ayah.numberInSurah);
                  return (
                    <button
                      key={ayah.numberInSurah}
                      ref={(el) => {
                        ayahElsRef.current[ayah.numberInSurah] = el;
                      }}
                      type="button"
                      onClick={() => setActiveAyah(ayah)}
                      className={`inline text-right rounded-md px-1.5 py-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D4A3A] dark:focus-visible:ring-[#D4AF5A] ${
                        isRecited
                          ? 'bg-[#E8F0EC] dark:bg-[#173A30] text-[#0D4A3A] dark:text-[#FAF7F0]'
                          : isSelected
                            ? 'bg-[#F7F1E3] dark:bg-[#2A2416] text-[#17201C] dark:text-[#FAF7F0]'
                            : 'hover:bg-[#FAF7F0] dark:hover:bg-[#1A2734] text-[#17201C] dark:text-[#F1EDE4]'
                      }`}
                    >
                      <span>{ayah.text}</span>
                      <span
                        className={`inline-flex items-center justify-center mx-1.5 px-2 text-[0.5em] leading-none rounded-full border align-middle tabular-nums font-cairo ${
                          marked
                            ? 'bg-[#A67C32] border-[#A67C32] text-white'
                            : mastered
                              ? 'bg-[#0D4A3A] border-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:border-[#3AA37E] dark:text-[#0B1219]'
                              : 'border-[#A67C32]/50 text-[#A67C32] dark:text-[#D4AF5A] dark:border-[#D4AF5A]/50'
                        }`}
                        style={{ minWidth: '1.8em', height: '1.8em' }}
                        title={mastered ? 'آية متقنة الحفظ' : marked ? 'علامة وقوف' : undefined}
                      >
                        {ayah.numberInSurah}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Tafsir Panel */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2D8C5] dark:border-[#233242] pb-3">
            <h2 className="text-base font-bold text-[#17201C] dark:text-[#F1EDE4]">التفسير الميسر</h2>
            {currentActiveAyah && (
              <button
                type="button"
                onClick={() => setActiveAyah(null)}
                className="text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] cursor-pointer"
                aria-label="إغلاق تفاصيل الآية"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {!currentActiveAyah ? (
            <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] leading-relaxed py-4">
              اختر أي آية من السورة لعرض معناها في التفسير الميسر، وتشغيل تلاوتها الصوتية، أو حفظ
              علامة الوقوف، أو تعليمها كمُتقنة في سجل حفظك.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A] tabular-nums">
                سورة {selectedSurah.name} · آية {currentActiveAyah.numberInSurah}
              </div>
              <p className="font-amiri text-xl leading-[1.9] text-[#0D4A3A] dark:text-[#F1EDE4] bg-[#FAF7F0] dark:bg-[#0B1219] p-4 rounded-lg border border-[#E2D8C5]/70 dark:border-[#233242]">
                ﴿ {currentActiveAyah.text} ﴾
              </p>
              <p className="text-sm leading-[1.9] text-[#17201C] dark:text-[#D7DCE2]">
                {currentActiveAyah.tafsir || 'التفسير غير متوفر لهذه الآية.'}
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const idx = ayahs.findIndex(
                      (a) => a.numberInSurah === currentActiveAyah.numberInSurah
                    );
                    if (idx >= 0) playAyahAtIndex(idx);
                  }}
                  className="flex-1 px-3 py-2.5 rounded-md bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{supportsAyahMode ? 'تلاوة الآية' : 'تشغيل السورة'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onToggleBookmark({
                      surahNumber: selectedSurah.number,
                      surahName: selectedSurah.name,
                      ayahNumberInSurah: currentActiveAyah.numberInSurah,
                      ayahSnippet: currentActiveAyah.text.slice(0, 90),
                      savedAt: new Date().toISOString(),
                    })
                  }
                  className={`flex-1 px-3 py-2.5 rounded-md border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    bookmarkedActive
                      ? 'bg-[#A67C32] border-[#A67C32] text-white'
                      : 'border-[#E2D8C5] dark:border-[#233242] text-[#17201C] dark:text-[#F1EDE4] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734]'
                  }`}
                >
                  <BookmarkIcon className={`w-3.5 h-3.5 ${bookmarkedActive ? 'fill-current' : ''}`} />
                  <span>{bookmarkedActive ? 'علامة محفوظة' : 'حفظ الوقوف'}</span>
                </button>
              </div>

              {onToggleMasteredAyah && (
                <button
                  type="button"
                  onClick={() =>
                    onToggleMasteredAyah(selectedSurah.number, currentActiveAyah.numberInSurah)
                  }
                  className={`w-full px-3 py-2.5 rounded-md border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    masteredActive
                      ? 'bg-[#0D4A3A] dark:bg-[#3AA37E] border-[#0D4A3A] dark:border-[#3AA37E] text-[#FAF7F0] dark:text-[#0B1219]'
                      : 'border-[#0D4A3A]/40 dark:border-[#D4AF5A]/40 text-[#0D4A3A] dark:text-[#D4AF5A] hover:bg-[#E8F0EC] dark:hover:bg-[#122923]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{masteredActive ? 'متقنة في سجل الحفظ' : 'تعليم الآية كمُتقنة الحفظ'}</span>
                </button>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* Persistent Audio Player Bar (Full Surah Continuous OR Ayah-by-Ayah) */}
      <div className="fixed bottom-0 inset-x-0 z-30 border-t border-[#E2D8C5] dark:border-[#233242] bg-[#FAF7F0]/95 dark:bg-[#0B1219]/95 backdrop-blur-md">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-3 space-y-2.5">
          {/* Seek bar shown for continuous full surah mode */}
          {audioMode === 'full' && (
            <div className="flex items-center gap-3 text-[11px] text-[#57635C] dark:text-[#9AA7B4] tabular-nums">
              <span className="min-w-[42px] text-center">{formatDuration(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={1}
                value={Math.min(currentTime, duration || 100)}
                onChange={(e) => handleSeek(Number(e.target.value))}
                disabled={!duration}
                aria-label="تقديم أو تأخير تلاوة السورة"
                className="flex-1 accent-[#0D4A3A] dark:accent-[#D4AF5A] cursor-pointer disabled:opacity-40"
              />
              <span className="min-w-[42px] text-center">{formatDuration(duration)}</span>
            </div>
          )}

          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            {/* Mode Switch + Reciter */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 w-full md:w-auto">
              <div className="inline-flex items-center p-0.5 rounded-md bg-[#F2ECE0] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242]">
                <button
                  type="button"
                  onClick={() => handleSwitchMode('full')}
                  className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap cursor-pointer ${
                    audioMode === 'full'
                      ? 'bg-[#FFFFFF] dark:bg-[#1D2B38] text-[#0D4A3A] dark:text-[#D4AF5A] shadow-sm'
                      : 'text-[#57635C] dark:text-[#9AA7B4]'
                  }`}
                >
                  سورة كاملة متصلة
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchMode('ayah')}
                  disabled={!supportsAyahMode}
                  title={
                    supportsAyahMode
                      ? 'تشغيل آية بآية'
                      : 'التسجيل المتاح لهذا القارئ بنظام السورة الكاملة'
                  }
                  className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    audioMode === 'ayah'
                      ? 'bg-[#FFFFFF] dark:bg-[#1D2B38] text-[#0D4A3A] dark:text-[#D4AF5A] shadow-sm'
                      : 'text-[#57635C] dark:text-[#9AA7B4]'
                  }`}
                >
                  آية بآية
                </button>
              </div>

              <div className="relative flex items-center">
                <Volume2 className="w-4 h-4 text-[#0D4A3A] dark:text-[#D4AF5A] absolute right-2.5 pointer-events-none" />
                <label htmlFor="reciter-select" className="sr-only">اختر القارئ</label>
                <select
                  id="reciter-select"
                  value={reciterId}
                  onChange={(e) => setReciterId(e.target.value)}
                  className="appearance-none h-9 pr-8 pl-8 rounded-md border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-xs text-[#17201C] dark:text-[#F1EDE4] cursor-pointer max-w-[235px]"
                >
                  <optgroup label={`المصحف المرتل الكامل (${murattalReciters.length} قراء)`}>
                    {murattalReciters.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label={`تلاوات مجودة ونادرة (${archivalReciters.length} قراء)`}>
                    {archivalReciters.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.availableSurahs?.length ?? 0} سورة)
                      </option>
                    ))}
                  </optgroup>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#57635C] dark:text-[#9AA7B4] absolute left-2 pointer-events-none" />
              </div>
            </div>

            {/* Playback Controls */}
            <div className="flex items-center gap-2">
              {audioMode === 'ayah' && (
                <button
                  type="button"
                  onClick={() => {
                    if (playingIdx !== null && playingIdx > 0) playAyahAtIndex(playingIdx - 1);
                  }}
                  disabled={playingIdx === null || playingIdx <= 0}
                  className="h-9 w-9 rounded-md border border-[#E2D8C5] dark:border-[#233242] inline-flex items-center justify-center text-[#17201C] dark:text-[#F1EDE4] disabled:opacity-40 cursor-pointer"
                  aria-label="الآية السابقة"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={handleTogglePlay}
                className="h-10 px-5 rounded-md bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219] text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                aria-label={isPlaying ? 'إيقاف التلاوة مؤقتًا' : 'تشغيل التلاوة'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>
                  {isPlaying
                    ? 'إيقاف'
                    : audioMode === 'full'
                      ? 'استماع للسورة كاملة'
                      : 'استماع آية بآية'}
                </span>
              </button>

              {audioMode === 'ayah' && (
                <button
                  type="button"
                  onClick={() => {
                    if (playingIdx !== null && playingIdx < ayahs.length - 1) {
                      playAyahAtIndex(playingIdx + 1);
                    }
                  }}
                  disabled={playingIdx === null || playingIdx >= ayahs.length - 1}
                  className="h-9 w-9 rounded-md border border-[#E2D8C5] dark:border-[#233242] inline-flex items-center justify-center text-[#17201C] dark:text-[#F1EDE4] disabled:opacity-40 cursor-pointer"
                  aria-label="الآية التالية"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Secondary Controls / Status */}
            <div className="flex items-center gap-3 text-xs text-[#57635C] dark:text-[#9AA7B4]">
              {audioMode === 'full' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const idx = SPEED_OPTIONS.indexOf(playbackRate);
                      setPlaybackRate(SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length]);
                    }}
                    className="h-8 px-2.5 rounded border border-[#E2D8C5] dark:border-[#233242] tabular-nums cursor-pointer hover:border-[#0D4A3A]"
                    title="تغيير سرعة التلاوة"
                  >
                    {playbackRate}x
                  </button>
                  <label className="hidden sm:inline-flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoNextSurah}
                      onChange={(e) => setAutoNextSurah(e.target.checked)}
                      className="accent-[#0D4A3A] dark:accent-[#D4AF5A]"
                    />
                    <span>تشغيل التالية تلقائيًا</span>
                  </label>
                </>
              )}
              {audioMode === 'ayah' && playingIdx !== null && ayahs[playingIdx] && (
                <span className="tabular-nums">
                  آية {ayahs[playingIdx].numberInSurah} / {ayahs.length}
                </span>
              )}
              {audioError && (
                <span className="text-[#9A3412] dark:text-[#F59E0B]">{audioError}</span>
              )}
              {!isCurrentSurahAvailable && !audioError && (
                <button
                  type="button"
                  onClick={() => {
                    const target = getFirstAvailableSurah(reciterId);
                    setSelectedSurahNum(target);
                    setTimeout(() => playFullSurah(target, reciterId), 250);
                  }}
                  className="px-2.5 py-1 rounded border border-[#A67C32]/60 text-[#A67C32] dark:text-[#D4AF5A] hover:bg-[#FAF7F0] dark:hover:bg-[#1D2B38] whitespace-nowrap cursor-pointer"
                >
                  انتقل لأول سورة متاحة
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
