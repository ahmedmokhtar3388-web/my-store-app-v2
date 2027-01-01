import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark as BookmarkIcon,
  BookOpen,
  Check,
  ChevronRight,
  Headphones,
  Loader2,
  Minus,
  Pause,
  Play,
  Plus,
  Search,
  SkipForward,
  Volume2,
} from 'lucide-react';
import { AyahItem, Bookmark } from '../types';
import { JUZ_LIST, SURAHS_META } from '../data/quranMeta';
import {
  RECITERS,
  getAyahAudioUrl,
  getFullSurahAudioUrl,
  getNextAvailableSurah,
} from '../data/reciters';
import { getSurahMasteryPercent } from '../utils/khatmah';
import { normalizeArabic } from '../utils/search';

interface QuranViewProps {
  initialSurah: number | null;
  bookmarks: Bookmark[];
  onToggleBookmark: (bm: Bookmark) => void;
  memorizedMap: Record<number, number[]>;
  onToggleMasteredAyah: (surahNumber: number, ayahNumberInSurah: number) => void;
}

export function QuranView({
  initialSurah,
  bookmarks,
  onToggleBookmark,
  memorizedMap,
  onToggleMasteredAyah,
}: QuranViewProps) {
  const [selectedSurahNum, setSelectedSurahNum] = useState<number>(initialSurah ?? 1);
  const [listMode, setListMode] = useState<'surahs' | 'juz' | 'bookmarks'>('surahs');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileShowReader, setMobileShowReader] = useState<boolean>(initialSurah !== null);

  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTafsir, setShowTafsir] = useState(false);
  const [fontSize, setFontSize] = useState(26);

  // Audio player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [reciterId, setReciterId] = useState<string>(RECITERS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [playingAyahNum, setPlayingAyahNum] = useState<number | null>(null);

  useEffect(() => {
    if (initialSurah && initialSurah >= 1 && initialSurah <= 114) {
      setSelectedSurahNum(initialSurah);
      setMobileShowReader(true);
    }
  }, [initialSurah]);

  const surahMeta = useMemo(
    () => SURAHS_META.find((s) => s.number === selectedSurahNum) ?? SURAHS_META[0],
    [selectedSurahNum]
  );

  const reciter = useMemo(
    () => RECITERS.find((r) => r.id === reciterId) ?? RECITERS[0],
    [reciterId]
  );

  const masteredSet = useMemo(
    () => new Set(memorizedMap[selectedSurahNum] ?? []),
    [memorizedMap, selectedSurahNum]
  );

  const surahPercent = getSurahMasteryPercent(memorizedMap[selectedSurahNum], surahMeta.ayahCount);

  const fetchSurah = useCallback(async (surahNum: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://api.alquran.cloud/v1/surah/${surahNum}/editions/quran-uthmani,ar.muyassar`
      );
      if (!res.ok) throw new Error('Network error');
      const json = await res.json();
      const editions = json?.data;
      if (!Array.isArray(editions) || editions.length < 1) throw new Error('Malformed data');
      const textAyahs: { number: number; numberInSurah: number; text: string }[] =
        editions[0].ayahs ?? [];
      const tafsirAyahs: { text: string }[] = editions[1]?.ayahs ?? [];
      const merged: AyahItem[] = textAyahs.map((a, idx) => ({
        number: a.number,
        numberInSurah: a.numberInSurah,
        text: a.text,
        tafsir: tafsirAyahs[idx]?.text,
      }));
      setAyahs(merged);
    } catch {
      setError('تعذر تحميل آيات السورة الآن. يرجى التحقق من الاتصال بالإنترنت وإعادة المحاولة.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSurah(selectedSurahNum);
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setPlayingAyahNum(null);
    setAudioError(null);
  }, [selectedSurahNum, fetchSurah]);

  const fullSurahUrl = useMemo(
    () => getFullSurahAudioUrl(reciter, selectedSurahNum),
    [reciter, selectedSurahNum]
  );

  const playFullSurah = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!fullSurahUrl) {
      const next = getNextAvailableSurah(reciter, selectedSurahNum);
      setAudioError(
        next
          ? `هذه السورة غير متوفرة ضمن أرشيف ${reciter.name}. جرّب الانتقال إلى السورة رقم ${next} أو اختر قارئًا آخر.`
          : `هذه السورة غير متوفرة ضمن مختارات ${reciter.name}.`
      );
      return;
    }
    if (isPlaying && playingAyahNum === null) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    setAudioError(null);
    setAudioLoading(true);
    setPlayingAyahNum(null);
    audio.src = fullSurahUrl;
    audio.play().then(
      () => {
        setAudioLoading(false);
        setIsPlaying(true);
      },
      () => {
        setAudioLoading(false);
        setIsPlaying(false);
        setAudioError('تعذر تشغيل التلاوة حاليًا من الخادم الصوتي. يمكنك تجربة قارئ آخر.');
      }
    );
  };

  const playSingleAyah = (ayahNum: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const url = getAyahAudioUrl(reciter, selectedSurahNum, ayahNum);
    if (!url) {
      setAudioError(`القارئ ${reciter.name} يدعم الاستماع للسورة كاملة فقط.`);
      return;
    }
    if (isPlaying && playingAyahNum === ayahNum) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    setAudioError(null);
    setAudioLoading(true);
    setPlayingAyahNum(ayahNum);
    audio.src = url;
    audio.play().then(
      () => {
        setAudioLoading(false);
        setIsPlaying(true);
      },
      () => {
        setAudioLoading(false);
        setIsPlaying(false);
        setAudioError('تعذر تشغيل صوت هذه الآية حاليًا.');
      }
    );
  };

  const filteredSurahs = useMemo(() => {
    const norm = normalizeArabic(searchQuery);
    if (!norm) return SURAHS_META;
    return SURAHS_META.filter(
      (s) =>
        normalizeArabic(s.name).includes(norm) ||
        s.englishName.toLowerCase().includes(norm) ||
        String(s.number) === norm
    );
  }, [searchQuery]);

  const isBookmarked = (ayahNum: number) =>
    bookmarks.some(
      (b) => b.surahNumber === selectedSurahNum && b.ayahNumberInSurah === ayahNum
    );

  const handleOpenSurah = (num: number) => {
    setSelectedSurahNum(num);
    setMobileShowReader(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8">
      <audio
        ref={audioRef}
        preload="none"
        onPlaying={() => {
          setAudioLoading(false);
          setIsPlaying(true);
        }}
        onWaiting={() => setAudioLoading(true)}
        onEnded={() => {
          if (playingAyahNum !== null && playingAyahNum < surahMeta.ayahCount) {
            playSingleAyah(playingAyahNum + 1);
          } else {
            setIsPlaying(false);
            setPlayingAyahNum(null);
          }
        }}
        onError={() => {
          setAudioLoading(false);
          setIsPlaying(false);
          setAudioError('تعذر تحميل الملف الصوتي. يرجى اختيار قارئ آخر أو إعادة المحاولة.');
        }}
      />

      <div className="mb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
          المصحف الشريف
        </h1>
        <p className="text-sm text-[#57635C] dark:text-[#9CA3AF] mt-1">
          النص العثماني مع التفسير الميسّر، متابعة الحفظ الشخصي، وتلاوات {RECITERS.length} قارئًا
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Directory */}
        <aside
          className={`lg:col-span-4 rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] overflow-hidden ${
            mobileShowReader ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="p-4 border-b border-[#EFE8DA] dark:border-[#1E2B39]">
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#FAF7F0] dark:bg-[#0F1720] mb-3">
              {[
                { id: 'surahs' as const, label: 'السور' },
                { id: 'juz' as const, label: 'الأجزاء' },
                { id: 'bookmarks' as const, label: `الفواصل (${bookmarks.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setListMode(tab.id)}
                  className={`py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    listMode === tab.id
                      ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
                      : 'text-[#57635C] dark:text-[#9CA3AF]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {listMode === 'surahs' && (
              <div className="relative">
                <Search className="w-4 h-4 text-[#868E89] absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث باسم السورة أو رقمها..."
                  className="w-full pr-9 pl-3 py-2 rounded-md border border-[#DDD2BE] dark:border-[#263646] bg-[#FAF7F0] dark:bg-[#0F1720] text-sm text-[#17201C] dark:text-[#F1EDE4] focus:outline-none focus:border-[#0D4A3A]"
                />
              </div>
            )}
          </div>

          <div className="max-h-[68vh] overflow-y-auto divide-y divide-[#F0E9DC] dark:divide-[#1E2B39]">
            {listMode === 'surahs' &&
              filteredSurahs.map((s) => {
                const active = s.number === selectedSurahNum;
                const pct = getSurahMasteryPercent(memorizedMap[s.number], s.ayahCount);
                return (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => handleOpenSurah(s.number)}
                    className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-right transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0D4A3A]/8 dark:bg-[#3AA37E]/12'
                        : 'hover:bg-[#FAF7F0] dark:hover:bg-[#192633]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`h-8 w-8 rounded-md text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                          active
                            ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
                            : 'bg-[#F3EDE0] dark:bg-[#1E2B39] text-[#2D3A34] dark:text-[#D6D2C9]'
                        }`}
                      >
                        {s.number}
                      </span>
                      <div className="min-w-0">
                        <div className="font-serif text-base font-bold text-[#17201C] dark:text-[#F1EDE4] truncate">
                          سورة {s.name}
                        </div>
                        <div className="text-[11px] text-[#57635C] dark:text-[#9CA3AF]">
                          {s.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} · {s.ayahCount} آية
                        </div>
                      </div>
                    </div>
                    <div className="text-left shrink-0">
                      <div
                        className={`text-xs font-semibold tabular-nums ${
                          pct > 0
                            ? 'text-[#0D4A3A] dark:text-[#3AA37E]'
                            : 'text-[#868E89] dark:text-[#6B7885]'
                        }`}
                      >
                        حفظ {pct}%
                      </div>
                    </div>
                  </button>
                );
              })}

            {listMode === 'juz' &&
              JUZ_LIST.map((j) => (
                <button
                  key={j.number}
                  type="button"
                  onClick={() => handleOpenSurah(j.startSurah)}
                  className="w-full px-4 py-3 flex items-center justify-between text-right hover:bg-[#FAF7F0] dark:hover:bg-[#192633] transition-colors cursor-pointer"
                >
                  <div>
                    <div className="font-serif text-base font-bold text-[#17201C] dark:text-[#F1EDE4]">
                      الجزء {j.number} — {j.name}
                    </div>
                    <div className="text-xs text-[#57635C] dark:text-[#9CA3AF]">
                      يبدأ من سورة رقم {j.startSurah} · آية {j.startAyah}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#868E89] rotate-180" />
                </button>
              ))}

            {listMode === 'bookmarks' &&
              (bookmarks.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#57635C] dark:text-[#9CA3AF]">
                  لم تضف فواصل مرجعية بعد. اضغط على أيقونة الفاصلة بجانب أي آية لحفظ موضعك.
                </div>
              ) : (
                bookmarks.map((bm) => (
                  <button
                    key={`${bm.surahNumber}-${bm.ayahNumberInSurah}`}
                    type="button"
                    onClick={() => handleOpenSurah(bm.surahNumber)}
                    className="w-full px-4 py-3 text-right hover:bg-[#FAF7F0] dark:hover:bg-[#192633] cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-[#A67C32] dark:text-[#D4AF5A]">
                      سورة {bm.surahName} · آية {bm.ayahNumberInSurah}
                    </div>
                    <div className="font-serif text-sm text-[#17201C] dark:text-[#F1EDE4] mt-1 line-clamp-2">
                      {bm.ayahSnippet}
                    </div>
                  </button>
                ))
              ))}
          </div>
        </aside>

        {/* Reader Panel */}
        <section
          className={`lg:col-span-8 space-y-5 ${
            mobileShowReader ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* Back button on mobile */}
          <button
            type="button"
            onClick={() => setMobileShowReader(false)}
            className="lg:hidden inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D4A3A] dark:text-[#D4AF5A] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
            <span>العودة إلى فهرس السور</span>
          </button>

          {/* Header & Audio Bar */}
          <div className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A] font-semibold">
                  السورة رقم {surahMeta.number} · {surahMeta.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} · الجزء {surahMeta.juz}
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0D4A3A] dark:text-[#F1EDE4] mt-1">
                  سورة {surahMeta.name}
                </h2>
                <div className="text-xs text-[#57635C] dark:text-[#9CA3AF] mt-1 tabular-nums">
                  {surahMeta.ayahCount} آية · نسبة حفظك: <strong className="text-[#0D4A3A] dark:text-[#3AA37E]">{surahPercent}%</strong>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowTafsir((v) => !v)}
                  className={`px-3 py-2 rounded-md border text-xs font-semibold cursor-pointer transition-colors ${
                    showTafsir
                      ? 'bg-[#0D4A3A] text-[#FAF7F0] border-[#0D4A3A] dark:bg-[#3AA37E] dark:text-[#0B1219]'
                      : 'border-[#DDD2BE] dark:border-[#263646] text-[#2D3A34] dark:text-[#E5E1D8]'
                  }`}
                >
                  {showTafsir ? 'إخفاء التفسير' : 'إظهار التفسير الميسّر'}
                </button>
                <div className="inline-flex items-center border border-[#DDD2BE] dark:border-[#263646] rounded-md overflow-hidden">
                  <button
                    type="button"
                    aria-label="تصغير الخط"
                    onClick={() => setFontSize((s) => Math.max(20, s - 2))}
                    className="p-2 hover:bg-[#FAF7F0] dark:hover:bg-[#192633] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-2 text-xs tabular-nums text-[#57635C] dark:text-[#9CA3AF]">
                    {fontSize}
                  </span>
                  <button
                    type="button"
                    aria-label="تكبير الخط"
                    onClick={() => setFontSize((s) => Math.min(40, s + 2))}
                    className="p-2 hover:bg-[#FAF7F0] dark:hover:bg-[#192633] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Reciter & Play controls */}
            <div className="mt-5 pt-5 border-t border-[#EFE8DA] dark:border-[#1E2B39] flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 flex items-center gap-2 min-w-0">
                <Headphones className="w-4 h-4 text-[#0D4A3A] dark:text-[#D4AF5A] shrink-0" />
                <select
                  value={reciterId}
                  onChange={(e) => {
                    setReciterId(e.target.value);
                    if (audioRef.current) audioRef.current.pause();
                    setIsPlaying(false);
                    setPlayingAyahNum(null);
                    setAudioError(null);
                  }}
                  aria-label="اختر القارئ"
                  className="flex-1 min-w-0 rounded-md border border-[#DDD2BE] dark:border-[#263646] bg-[#FAF7F0] dark:bg-[#0F1720] px-3 py-2 text-sm text-[#17201C] dark:text-[#F1EDE4] focus:outline-none focus:border-[#0D4A3A]"
                >
                  {RECITERS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} — {r.style}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={playFullSurah}
                  className="h-10 px-5 rounded-md bg-[#0D4A3A] hover:bg-[#0A3B2E] dark:bg-[#D4AF5A] dark:hover:bg-[#E0BF6E] text-[#FAF7F0] dark:text-[#0B1219] text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  {audioLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isPlaying && playingAyahNum === null ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                  <span>{isPlaying && playingAyahNum === null ? 'إيقاف السورة' : 'استماع للسورة'}</span>
                </button>
                {selectedSurahNum < 114 && (
                  <button
                    type="button"
                    onClick={() => handleOpenSurah(selectedSurahNum + 1)}
                    aria-label="السورة التالية"
                    className="h-10 w-10 rounded-md border border-[#DDD2BE] dark:border-[#263646] inline-flex items-center justify-center hover:bg-[#FAF7F0] dark:hover:bg-[#192633] cursor-pointer"
                  >
                    <SkipForward className="w-4 h-4 rotate-180" />
                  </button>
                )}
              </div>
            </div>

            {audioError && (
              <p role="alert" className="mt-3 text-xs text-[#9B2C2C] dark:text-[#F87171]">
                {audioError}
              </p>
            )}
          </div>

          {/* Ayahs Canvas */}
          <div className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFEFA] dark:bg-[#111A24] p-5 sm:p-8">
            {selectedSurahNum !== 1 && selectedSurahNum !== 9 && (
              <div className="text-center font-serif text-2xl sm:text-3xl text-[#0D4A3A] dark:text-[#D4AF5A] pb-6 mb-6 border-b border-[#EFE8DA] dark:border-[#1E2B39]">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </div>
            )}

            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#57635C] dark:text-[#9CA3AF]">
                <Loader2 className="w-7 h-7 animate-spin text-[#0D4A3A] dark:text-[#D4AF5A]" />
                <span className="text-sm">جارٍ تحميل آيات سورة {surahMeta.name}…</span>
              </div>
            ) : error ? (
              <div className="py-12 text-center space-y-4">
                <BookOpen className="w-8 h-8 mx-auto text-[#A67C32]" />
                <p className="text-sm text-[#57635C] dark:text-[#9CA3AF]">{error}</p>
                <button
                  type="button"
                  onClick={() => fetchSurah(selectedSurahNum)}
                  className="px-4 py-2 rounded-md bg-[#0D4A3A] text-[#FAF7F0] text-sm font-semibold cursor-pointer"
                >
                  إعادة المحاولة
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#F0E9DC] dark:divide-[#1C2836]">
                {ayahs.map((ayah) => {
                  const bookmarked = isBookmarked(ayah.numberInSurah);
                  const mastered = masteredSet.has(ayah.numberInSurah);
                  const isActiveAudio = isPlaying && playingAyahNum === ayah.numberInSurah;
                  return (
                    <article
                      key={ayah.number}
                      className={`py-5 first:pt-0 last:pb-0 transition-colors ${
                        isActiveAudio ? 'bg-[#0D4A3A]/5 dark:bg-[#3AA37E]/8 -mx-3 px-3 rounded-lg' : ''
                      }`}
                    >
                      <p
                        dir="rtl"
                        style={{ fontSize: `${fontSize}px` }}
                        className="font-serif leading-[2.15] text-[#17201C] dark:text-[#F4EFE4] text-right"
                      >
                        {ayah.text}{' '}
                        <span className="inline-flex items-center justify-center w-8 h-8 mx-1 rounded-full border border-[#A67C32]/60 dark:border-[#D4AF5A]/60 text-xs font-sans font-bold text-[#0D4A3A] dark:text-[#D4AF5A] align-middle tabular-nums">
                          {ayah.numberInSurah}
                        </span>
                      </p>

                      {showTafsir && ayah.tafsir && (
                        <p className="mt-3 text-sm leading-relaxed text-[#4A5550] dark:text-[#B5C0CA] bg-[#F7F2E7] dark:bg-[#17222F] rounded-lg px-4 py-3">
                          <span className="font-bold text-[#0D4A3A] dark:text-[#D4AF5A] ml-1.5">
                            التفسير الميسّر:
                          </span>
                          {ayah.tafsir}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                        {reciter.supportsAyahByAyah && (
                          <button
                            type="button"
                            onClick={() => playSingleAyah(ayah.numberInSurah)}
                            className="px-2.5 py-1 rounded-md border border-[#E5DCCB] dark:border-[#253545] text-[#57635C] dark:text-[#A5B0BA] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] inline-flex items-center gap-1 cursor-pointer"
                          >
                            {isActiveAudio ? (
                              <Pause className="w-3.5 h-3.5 text-[#0D4A3A] dark:text-[#D4AF5A]" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                            <span>{isActiveAudio ? 'إيقاف' : 'استماع للآية'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            onToggleBookmark({
                              surahNumber: selectedSurahNum,
                              surahName: surahMeta.name,
                              ayahNumberInSurah: ayah.numberInSurah,
                              ayahSnippet: ayah.text.slice(0, 90),
                              savedAt: new Date().toISOString(),
                            })
                          }
                          className={`px-2.5 py-1 rounded-md border inline-flex items-center gap-1 cursor-pointer ${
                            bookmarked
                              ? 'border-[#A67C32] bg-[#A67C32]/10 text-[#8F6824] dark:text-[#D4AF5A] font-semibold'
                              : 'border-[#E5DCCB] dark:border-[#253545] text-[#57635C] dark:text-[#A5B0BA]'
                          }`}
                        >
                          <BookmarkIcon className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`} />
                          <span>{bookmarked ? 'محفوظة بالفاصلة' : 'إضافة فاصلة'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleMasteredAyah(selectedSurahNum, ayah.numberInSurah)}
                          className={`px-2.5 py-1 rounded-md border inline-flex items-center gap-1 cursor-pointer ${
                            mastered
                              ? 'border-[#0D4A3A] bg-[#0D4A3A] text-[#FAF7F0] dark:border-[#3AA37E] dark:bg-[#3AA37E] dark:text-[#0B1219] font-semibold'
                              : 'border-[#E5DCCB] dark:border-[#253545] text-[#57635C] dark:text-[#A5B0BA]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{mastered ? 'تم الحفظ' : 'تحديد كمحفوظة'}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
