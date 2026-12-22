import { useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  BookOpen,
  CalendarPlus,
  Check,
  CheckCheck,
  ChevronRight,
  Flame,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { KhatmahReminderConfig } from '../types';
import { ALL_SURAHS } from '../data/quranMeta';
import {
  buildKhatmahIcsContent,
  computeDailyWirdPages,
  computeMemorizationSummary,
  getSurahMasteryPercent,
  getTodayKey,
  TOTAL_QURAN_VERSES,
} from '../utils/khatmah';
import { normalizeArabic } from '../utils/search';

interface KhatmahViewProps {
  memorizedMap: Record<number, number[]>;
  onToggleMasteredAyah: (surahNumber: number, ayahNumberInSurah: number) => void;
  onSetSurahMastery: (surahNumber: number, ayahCount: number, mastered: boolean) => void;
  khatmahReminder: KhatmahReminderConfig;
  onUpdateReminder: (patch: Partial<KhatmahReminderConfig>) => void;
  onToggleTodayWird: () => void;
  onOpenSurah: (surahNumber: number) => void;
}

const PLAN_OPTIONS = [
  { days: 15, label: 'ختمة مكثفة (15 يومًا)' },
  { days: 30, label: 'ختمة شهرية (30 يومًا)' },
  { days: 45, label: 'ختمة هادئة (45 يومًا)' },
  { days: 60, label: 'ختمة شهرين (60 يومًا)' },
  { days: 90, label: 'ختمة ثلاثة أشهر (90 يومًا)' },
];

export function KhatmahView({
  memorizedMap,
  onToggleMasteredAyah,
  onSetSurahMastery,
  khatmahReminder,
  onUpdateReminder,
  onToggleTodayWird,
  onOpenSurah,
}: KhatmahViewProps) {
  const [activeTab, setActiveTab] = useState<'memorization' | 'planner'>('memorization');
  const [searchText, setSearchText] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'in_progress' | 'completed' | 'not_started'>('all');
  const [selectedSurahNum, setSelectedSurahNum] = useState<number | null>(null);
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);
  const [icsFeedback, setIcsFeedback] = useState<string | null>(null);

  const summary = useMemo(
    () => computeMemorizationSummary(memorizedMap, ALL_SURAHS),
    [memorizedMap]
  );

  const todayKey = getTodayKey();
  const isTodayCompleted = khatmahReminder.completedDays.includes(todayKey);
  const dailyPages = computeDailyWirdPages(khatmahReminder.targetDays);

  const selectedSurah = useMemo(
    () => ALL_SURAHS.find((s) => s.number === selectedSurahNum) ?? null,
    [selectedSurahNum]
  );

  const filteredSurahs = useMemo(() => {
    const q = normalizeArabic(searchText);
    return ALL_SURAHS.filter((s) => {
      if (q) {
        const hit =
          normalizeArabic(s.name).includes(q) ||
          normalizeArabic(s.englishName).includes(q) ||
          String(s.number) === q;
        if (!hit) return false;
      }
      const pct = getSurahMasteryPercent(memorizedMap[s.number], s.ayahCount);
      if (filterMode === 'completed') return pct === 100;
      if (filterMode === 'in_progress') return pct > 0 && pct < 100;
      if (filterMode === 'not_started') return pct === 0;
      return true;
    });
  }, [searchText, filterMode, memorizedMap]);

  const handleToggleReminderEnabled = async () => {
    const nextEnabled = !khatmahReminder.enabled;
    setNotifFeedback(null);
    onUpdateReminder({ enabled: nextEnabled, lastNotifiedDate: null });

    if (nextEnabled && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        try {
          const perm = await Notification.requestPermission();
          if (perm === 'granted') {
            setNotifFeedback('تم تفعيل إشعارات المتصفح اليومية بنجاح.');
          } else {
            setNotifFeedback('سيصلك التنبيه داخل المنصة في الوقت المحدد.');
          }
        } catch {
          setNotifFeedback('سيصلك التنبيه داخل المنصة في الوقت المحدد.');
        }
      } else if (Notification.permission === 'granted') {
        setNotifFeedback('التذكير اليومي مفعّل عبر إشعارات المتصفح وداخل المنصة.');
      } else {
        setNotifFeedback('إشعارات المتصفح موقوفة، سيظهر لك التذكير داخل المنصة في موعده.');
      }
    } else if (nextEnabled) {
      setNotifFeedback('تم تفعيل التذكير اليومي داخل المنصة.');
    }
  };

  const handleDownloadIcs = () => {
    const ics = buildKhatmahIcsContent(
      khatmahReminder.time,
      khatmahReminder.targetDays,
      khatmahReminder.dailyLabel || 'موعد ورد القرآن اليومي'
    );
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mishkat-khatmah-${khatmahReminder.targetDays}days.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setIcsFeedback('تم تنزيل ملف التقويم (.ics) لإضافته إلى تطبيق التقويم على جهازك.');
    setTimeout(() => setIcsFeedback(null), 5000);
  };

  // Ring geometry
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (Math.min(100, summary.overallPercentage) / 100) * circumference;

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-6">
        <div>
          <div className="text-xs font-medium text-[#A67C32] dark:text-[#D4AF5A] mb-1">
            رحلة الثبات مع كتاب الله
          </div>
          <h1 className="font-amiri text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            متابعة الحفظ والختمة اليومية
          </h1>
          <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-1">
            علّم الآيات المتقنة لقياس نسبة إنجازك، ورتّب وردك اليومي مع تذكير محلي في الوقت الذي يناسبك
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F2ECE0] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('memorization')}
            className={`px-4 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'memorization'
                ? 'bg-[#FFFFFF] dark:bg-[#1D2B38] text-[#0D4A3A] dark:text-[#D4AF5A] shadow-sm'
                : 'text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4]'
            }`}
          >
            لوحة الحفظ
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('planner')}
            className={`px-4 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'planner'
                ? 'bg-[#FFFFFF] dark:bg-[#1D2B38] text-[#0D4A3A] dark:text-[#D4AF5A] shadow-sm'
                : 'text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4]'
            }`}
          >
            الختمة والتذكير اليومي
          </button>
        </div>
      </div>

      {/* Overview KPI Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-6 flex items-center gap-6">
          <div className="relative w-28 h-28 shrink-0">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden="true">
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                strokeWidth="8"
                className="stroke-[#E9E2D4] dark:stroke-[#233242]"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                className="stroke-[#0D4A3A] dark:stroke-[#D4AF5A] transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A] tabular-nums">
                {summary.overallPercentage}%
              </span>
              <span className="text-[11px] text-[#57635C] dark:text-[#9AA7B4]">إنجاز المصحف</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A]">ملخص الإتقان العام</div>
            <div className="text-2xl font-bold text-[#17201C] dark:text-[#F1EDE4] tabular-nums">
              {summary.totalMasteredVerses} <span className="text-sm font-normal text-[#57635C] dark:text-[#9AA7B4]">من {TOTAL_QURAN_VERSES} آية</span>
            </div>
            <div className="text-xs text-[#57635C] dark:text-[#9AA7B4] tabular-nums">
              {summary.completedSurahs} سورة مكتملة · {summary.inProgressSurahs} قيد الحفظ
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 grid sm:grid-cols-3 gap-4">
          <div className="bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#0D4A3A] dark:text-[#D4AF5A]">
              <span className="text-xs text-[#57635C] dark:text-[#9AA7B4]">سور مكتملة</span>
              <CheckCheck className="w-4 h-4" />
            </div>
            <div className="text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4] mt-3 tabular-nums">
              {summary.completedSurahs}
            </div>
            <div className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-1 tabular-nums">
              من أصل 114 سورة
            </div>
          </div>

          <div className="bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#A67C32] dark:text-[#D4AF5A]">
              <span className="text-xs text-[#57635C] dark:text-[#9AA7B4]">سلسلة الالتزام</span>
              <Flame className="w-4 h-4" />
            </div>
            <div className="text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4] mt-3 tabular-nums">
              {khatmahReminder.streak}
            </div>
            <div className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-1">
              {khatmahReminder.streak === 1 ? 'يوم متواصل' : 'أيام متواصلة'}
            </div>
          </div>

          <div className="bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#0D4A3A] dark:text-[#3AA37E]">
              <span className="text-xs text-[#57635C] dark:text-[#9AA7B4]">الورد اليومي</span>
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4] mt-3 tabular-nums">
              {dailyPages}
            </div>
            <button
              type="button"
              onClick={onToggleTodayWird}
              className={`mt-2 text-xs font-medium text-right inline-flex items-center gap-1 cursor-pointer ${
                isTodayCompleted
                  ? 'text-[#0D4A3A] dark:text-[#3AA37E]'
                  : 'text-[#A67C32] dark:text-[#D4AF5A] hover:underline'
              }`}
            >
              {isTodayCompleted ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>أُنجز ورد اليوم</span>
                </>
              ) : (
                <span>صفحات · علّم كمكتمل</span>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Tab 1: Surah Memorization */}
      {activeTab === 'memorization' && !selectedSurah && (
        <section className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#57635C] dark:text-[#9AA7B4] absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="ابحث باسم السورة لمتابعة حفظها..."
                className="w-full h-11 pr-10 pl-4 rounded-lg bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] text-sm text-[#17201C] dark:text-[#F1EDE4] focus:outline-none focus:border-[#0D4A3A] dark:focus:border-[#D4AF5A]"
                aria-label="بحث في السور للمتابعة"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: 'الكل' },
                { id: 'in_progress', label: 'قيد الحفظ' },
                { id: 'completed', label: 'مكتملة' },
                { id: 'not_started', label: 'لم تبدأ' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterMode(f.id as typeof filterMode)}
                  className={`px-3.5 py-2 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    filterMode === f.id
                      ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] border-[#0D4A3A] dark:border-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
                      : 'border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredSurahs.length === 0 ? (
            <div className="py-14 text-center bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl text-sm text-[#57635C] dark:text-[#9AA7B4]">
              لا توجد سور مطابقة للتصفية الحالية.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSurahs.map((s) => {
                const mastered = (memorizedMap[s.number] ?? []).length;
                const pct = getSurahMasteryPercent(memorizedMap[s.number], s.ayahCount);
                return (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => setSelectedSurahNum(s.number)}
                    className="group text-right p-5 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] rounded-xl space-y-3 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-md flex items-center justify-center text-sm font-bold tabular-nums border ${
                            pct === 100
                              ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] border-[#0D4A3A] dark:border-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
                              : 'bg-[#FAF7F0] dark:bg-[#0B1219] border-[#E2D8C5] dark:border-[#2A3B4C] text-[#0D4A3A] dark:text-[#D4AF5A]'
                          }`}
                        >
                          {s.number}
                        </div>
                        <div>
                          <div className="font-amiri text-xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
                            سورة {s.name}
                          </div>
                          <div className="text-xs text-[#57635C] dark:text-[#9AA7B4] tabular-nums">
                            {mastered} / {s.ayahCount} آية متقنة
                          </div>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-[#0D4A3A] dark:text-[#D4AF5A] tabular-nums">
                        {pct}%
                      </span>
                    </div>

                    <div className="h-1.5 w-full rounded-full bg-[#EFE9DC] dark:bg-[#1E2B38] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          pct === 100
                            ? 'bg-[#0D4A3A] dark:bg-[#3AA37E]'
                            : 'bg-[#A67C32] dark:bg-[#D4AF5A]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Surah Ayah Mastery Checklist */}
      {activeTab === 'memorization' && selectedSurah && (() => {
        const masteredList = new Set(memorizedMap[selectedSurah.number] ?? []);
        const pct = getSurahMasteryPercent(memorizedMap[selectedSurah.number], selectedSurah.ayahCount);
        const ayahNumbers = Array.from({ length: selectedSurah.ayahCount }, (_, i) => i + 1);

        return (
          <section className="bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedSurahNum(null)}
                  className="h-10 px-3.5 rounded-md border border-[#E2D8C5] dark:border-[#233242] bg-[#FAF7F0] dark:bg-[#0B1219] text-sm text-[#17201C] dark:text-[#F1EDE4] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734]"
                >
                  <ChevronRight className="w-4 h-4" />
                  <span>كل السور</span>
                </button>
                <div>
                  <h2 className="font-amiri text-3xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A]">
                    سورة {selectedSurah.name}
                  </h2>
                  <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] tabular-nums">
                    أُتقن {masteredList.size} من {selectedSurah.ayahCount} آية ({pct}%)
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenSurah(selectedSurah.number)}
                  className="px-3.5 py-2 rounded-md border border-[#E2D8C5] dark:border-[#233242] text-xs font-medium text-[#17201C] dark:text-[#F1EDE4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>قراءة السورة</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetSurahMastery(selectedSurah.number, selectedSurah.ayahCount, true)}
                  className="px-3.5 py-2 rounded-md bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>تعليم الكل كمُتقَن</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetSurahMastery(selectedSurah.number, selectedSurah.ayahCount, false)}
                  className="px-3.5 py-2 rounded-md border border-[#E2D8C5] dark:border-[#233242] text-xs text-[#57635C] dark:text-[#9AA7B4] hover:text-[#9A3412] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>تصفير</span>
                </button>
              </div>
            </div>

            <div className="h-2 w-full rounded-full bg-[#EFE9DC] dark:bg-[#1E2B38] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0D4A3A] dark:bg-[#D4AF5A] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>

            <p className="text-xs text-[#57635C] dark:text-[#9AA7B4]">
              اضغط على رقم الآية لتبديل حالة إتقان حفظها (الأخضر يعني متقنة):
            </p>

            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-2.5">
              {ayahNumbers.map((num) => {
                const done = masteredList.has(num);
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => onToggleMasteredAyah(selectedSurah.number, num)}
                    aria-pressed={done}
                    aria-label={`آية ${num} ${done ? 'متقنة' : 'غير متقنة'}`}
                    className={`h-11 rounded-lg border text-sm font-medium tabular-nums inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      done
                        ? 'bg-[#0D4A3A] dark:bg-[#1D5C49] border-[#0D4A3A] dark:border-[#3AA37E] text-[#FAF7F0]'
                        : 'bg-[#FAF7F0] dark:bg-[#0B1219] border-[#E2D8C5] dark:border-[#233242] text-[#17201C] dark:text-[#D7DCE2] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A]'
                    }`}
                  >
                    {done && <Check className="w-3.5 h-3.5" />}
                    <span>{num}</span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* Tab 2: Daily Khatmah Planner & Local Reminder */}
      {activeTab === 'planner' && (
        <section className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Daily Khatmah Goal */}
          <div className="lg:col-span-6 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-6 space-y-6">
            <div className="border-b border-[#E2D8C5] dark:border-[#233242] pb-4">
              <h2 className="font-amiri text-2xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
                خطة الختمة اليومية
              </h2>
              <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-1">
                اختر المدة المناسبة لختم المصحف (604 صفحات) وسنحسب لك مقدار وردك اليومي تلقائيًا
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {PLAN_OPTIONS.map((opt) => {
                const active = khatmahReminder.targetDays === opt.days;
                const pages = computeDailyWirdPages(opt.days);
                return (
                  <button
                    key={opt.days}
                    type="button"
                    onClick={() => onUpdateReminder({ targetDays: opt.days })}
                    className={`text-right p-4 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E8F0EC] dark:bg-[#122923] border-[#0D4A3A] dark:border-[#3AA37E]'
                        : 'bg-[#FAF7F0] dark:bg-[#0B1219] border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A]'
                    }`}
                  >
                    <div className="text-sm font-bold text-[#17201C] dark:text-[#F1EDE4]">
                      {opt.label}
                    </div>
                    <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A] mt-1 tabular-nums">
                      قرابة {pages} صفحات يوميًا
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-5 rounded-xl bg-[#FAF7F0] dark:bg-[#0B1219] border border-[#E2D8C5] dark:border-[#233242] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-[#57635C] dark:text-[#9AA7B4]">ورد اليوم المقترح</div>
                <div className="text-xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A] tabular-nums mt-0.5">
                  {dailyPages} صفحات يوميًا
                </div>
                <div className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-0.5">
                  تقريبًا {Math.max(1, Math.round(dailyPages / 5))} صفحات عقب كل صلاة مكتوبة
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleTodayWird}
                className={`px-5 py-2.5 rounded-md text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                  isTodayCompleted
                    ? 'bg-[#0D4A3A] dark:bg-[#3AA37E] text-[#FAF7F0] dark:text-[#0B1219]'
                    : 'border border-[#0D4A3A] dark:border-[#D4AF5A] text-[#0D4A3A] dark:text-[#D4AF5A] hover:bg-[#0D4A3A] hover:text-[#FAF7F0] dark:hover:bg-[#D4AF5A] dark:hover:text-[#0B1219]'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>{isTodayCompleted ? 'تم إنجاز ورد اليوم' : 'تأكيد إتمام اليوم'}</span>
              </button>
            </div>
          </div>

          {/* Local Reminder & ICS Export */}
          <div className="lg:col-span-6 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-6 space-y-6">
            <div className="border-b border-[#E2D8C5] dark:border-[#233242] pb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="font-amiri text-2xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
                  التذكير اليومي لورد القرآن
                </h2>
                <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-1 leading-relaxed">
                  يُحفظ محليًا على جهازك ويعرض تنبيهًا في موعدك اليومي مع تصدير ملف تقويم{' '}
                  <span dir="ltr" className="inline-block font-medium text-[#17201C] dark:text-[#F1EDE4]">
                    (.ics)
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleReminderEnabled}
                aria-pressed={khatmahReminder.enabled}
                className={`h-10 px-4 rounded-md text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  khatmahReminder.enabled
                    ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
                    : 'border border-[#E2D8C5] dark:border-[#233242] text-[#17201C] dark:text-[#F1EDE4] hover:border-[#0D4A3A]'
                }`}
              >
                {khatmahReminder.enabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                <span>{khatmahReminder.enabled ? 'مفعّل' : 'تفعيل'}</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="reminder-label"
                  className="block text-xs font-medium text-[#57635C] dark:text-[#9AA7B4] mb-1.5"
                >
                  عنوان التذكير
                </label>
                <input
                  id="reminder-label"
                  type="text"
                  value={khatmahReminder.dailyLabel}
                  onChange={(e) => onUpdateReminder({ dailyLabel: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E2D8C5] dark:border-[#233242] bg-[#FAF7F0] dark:bg-[#0B1219] text-sm text-[#17201C] dark:text-[#F1EDE4] focus:outline-none focus:border-[#0D4A3A] dark:focus:border-[#D4AF5A]"
                />
              </div>

              <div>
                <label
                  htmlFor="reminder-time"
                  className="block text-xs font-medium text-[#57635C] dark:text-[#9AA7B4] mb-1.5"
                >
                  وقت التذكير اليومي
                </label>
                <input
                  id="reminder-time"
                  type="time"
                  value={khatmahReminder.time}
                  onChange={(e) =>
                    onUpdateReminder({ time: e.target.value, lastNotifiedDate: null })
                  }
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E2D8C5] dark:border-[#233242] bg-[#FAF7F0] dark:bg-[#0B1219] text-sm text-[#17201C] dark:text-[#F1EDE4] tabular-nums focus:outline-none focus:border-[#0D4A3A] dark:focus:border-[#D4AF5A]"
                />
              </div>

              {notifFeedback && (
                <p className="text-xs text-[#0D4A3A] dark:text-[#3AA37E] bg-[#E8F0EC] dark:bg-[#122923] px-3.5 py-2.5 rounded-lg">
                  {notifFeedback}
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-[#E2D8C5] dark:border-[#233242] space-y-3">
              <div className="flex items-start gap-2.5 text-xs text-[#57635C] dark:text-[#9AA7B4] leading-relaxed">
                <Sparkles className="w-4 h-4 text-[#A67C32] dark:text-[#D4AF5A] shrink-0 mt-0.5" />
                <span>
                  يمكنك تنزيل جدول ختمتك بصيغة{' '}
                  <strong dir="ltr" className="inline-block text-[#17201C] dark:text-[#F1EDE4]">.ics</strong>{' '}
                  وفتحه مباشرة في تقويم الهاتف أو الحاسوب دون الحاجة لتسجيل الدخول أو ربط أي حساب.
                </span>
              </div>
              <button
                type="button"
                onClick={handleDownloadIcs}
                className="w-full h-11 px-4 rounded-lg bg-[#A67C32] dark:bg-[#D4AF5A] text-white dark:text-[#0B1219] text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4" />
                <span>تنزيل جدول الختمة للتقويم (.ics)</span>
              </button>
              {icsFeedback && (
                <p className="text-xs text-[#0D4A3A] dark:text-[#3AA37E]">{icsFeedback}</p>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
