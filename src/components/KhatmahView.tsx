import { useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  Check,
  Download,
  Flame,
  Search,
} from 'lucide-react';
import { KhatmahReminderConfig } from '../types';
import { SURAHS_META } from '../data/quranMeta';
import {
  TOTAL_QURAN_PAGES,
  buildKhatmahIcs,
  getDailyWirdPages,
  getMemorizationSummary,
  getSurahMasteryPercent,
  getTodayKey,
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

export function KhatmahView({
  memorizedMap,
  onSetSurahMastery,
  khatmahReminder,
  onUpdateReminder,
  onToggleTodayWird,
  onOpenSurah,
}: KhatmahViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'done' | 'pending'>('all');

  const summary = useMemo(
    () => getMemorizationSummary(memorizedMap, SURAHS_META),
    [memorizedMap]
  );

  const todayKey = getTodayKey();
  const completedToday = khatmahReminder.completedDays.includes(todayKey);
  const dailyPages = getDailyWirdPages(khatmahReminder.targetDays);

  const filteredSurahs = useMemo(() => {
    const norm = normalizeArabic(search);
    return SURAHS_META.filter((s) => {
      if (norm && !normalizeArabic(s.name).includes(norm) && String(s.number) !== norm) {
        return false;
      }
      const pct = getSurahMasteryPercent(memorizedMap[s.number], s.ayahCount);
      if (filter === 'done') return pct === 100;
      if (filter === 'pending') return pct < 100;
      return true;
    });
  }, [search, filter, memorizedMap]);

  const downloadIcs = () => {
    const ics = buildKhatmahIcs(
      khatmahReminder.dailyLabel,
      khatmahReminder.time,
      khatmahReminder.targetDays
    );
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mishkat-khatmah-reminder.ics';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
          متتبع الختمة والحفظ
        </h1>
        <p className="text-sm text-[#57635C] dark:text-[#9CA3AF] mt-1">
          تقدمك محفوظ محليًا على جهازك فقط ويبدأ من الصفر لكل مستخدم جديد
        </p>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <div className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-5">
          <div className="text-xs text-[#57635C] dark:text-[#9CA3AF]">نسبة الحفظ الكلية</div>
          <div className="text-3xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A] mt-1 tabular-nums">
            {summary.overallPercent}%
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-[#EFE9DB] dark:bg-[#1E2B39] overflow-hidden">
            <div
              className="h-full bg-[#0D4A3A] dark:bg-[#3AA37E] transition-all"
              style={{ width: `${summary.overallPercent}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-5">
          <div className="text-xs text-[#57635C] dark:text-[#9CA3AF]">السور المكتملة</div>
          <div className="text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4] mt-1 tabular-nums">
            {summary.completedSurahs} / {summary.totalSurahs}
          </div>
          <div className="text-xs text-[#57635C] dark:text-[#9CA3AF] mt-1 tabular-nums">
            {summary.masteredAyahs} آية محفوظة
          </div>
        </div>

        <div className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-5">
          <div className="text-xs text-[#57635C] dark:text-[#9CA3AF]">الورد اليومي المقترح</div>
          <div className="text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4] mt-1 tabular-nums">
            {dailyPages} صفحات
          </div>
          <div className="text-xs text-[#57635C] dark:text-[#9CA3AF] mt-1 tabular-nums">
            ختمة {TOTAL_QURAN_PAGES} صفحة خلال {khatmahReminder.targetDays} يومًا
          </div>
        </div>

        <div className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-5">
          <div className="text-xs text-[#57635C] dark:text-[#9CA3AF] inline-flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-[#A67C32] dark:text-[#D4AF5A]" />
            <span>الالتزام المتواصل</span>
          </div>
          <div className="text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4] mt-1 tabular-nums">
            {khatmahReminder.streak} يوم
          </div>
          <button
            type="button"
            onClick={onToggleTodayWird}
            className={`mt-2 w-full py-1.5 rounded-md text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer ${
              completedToday
                ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
                : 'border border-[#0D4A3A] text-[#0D4A3A] dark:border-[#D4AF5A] dark:text-[#D4AF5A]'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>{completedToday ? 'أتممت ورد اليوم' : 'تسجيل إتمام ورد اليوم'}</span>
          </button>
        </div>
      </div>

      {/* Reminder Settings */}
      <section className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-5 sm:p-6 mb-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-[#0D4A3A] dark:text-[#D4AF5A]" />
            <div>
              <h2 className="font-serif text-xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
                إعدادات خطة الختمة والتذكير
              </h2>
              <p className="text-xs text-[#57635C] dark:text-[#9CA3AF]">
                يمكنك تفعيل تذكير داخل التطبيق أو تصدير الموعد إلى تقويم هاتفك
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={downloadIcs}
            className="px-3.5 py-2 rounded-md border border-[#DDD2BE] dark:border-[#263646] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] cursor-pointer shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تصدير للتقويم (.ics)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <label className="text-xs text-[#57635C] dark:text-[#9CA3AF] block">
            مدة الختمة (بالأيام)
            <select
              value={khatmahReminder.targetDays}
              onChange={(e) => onUpdateReminder({ targetDays: Number(e.target.value) })}
              className="mt-1.5 w-full rounded-md border border-[#DDD2BE] dark:border-[#263646] bg-[#FAF7F0] dark:bg-[#0F1720] px-3 py-2 text-sm text-[#17201C] dark:text-[#F1EDE4]"
            >
              <option value={15}>15 يومًا (جزآن يوميًا)</option>
              <option value={30}>30 يومًا (جزء يوميًا)</option>
              <option value={60}>60 يومًا (نصف جزء يوميًا)</option>
              <option value={90}>90 يومًا (ربع جزء تقريبًا)</option>
            </select>
          </label>

          <label className="text-xs text-[#57635C] dark:text-[#9CA3AF] block">
            وقت التذكير اليومي
            <input
              type="time"
              value={khatmahReminder.time}
              onChange={(e) => onUpdateReminder({ time: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-[#DDD2BE] dark:border-[#263646] bg-[#FAF7F0] dark:bg-[#0F1720] px-3 py-2 text-sm text-[#17201C] dark:text-[#F1EDE4]"
            />
          </label>

          <label className="text-xs text-[#57635C] dark:text-[#9CA3AF] block">
            عنوان الورد
            <input
              type="text"
              value={khatmahReminder.dailyLabel}
              onChange={(e) => onUpdateReminder({ dailyLabel: e.target.value })}
              className="mt-1.5 w-full rounded-md border border-[#DDD2BE] dark:border-[#263646] bg-[#FAF7F0] dark:bg-[#0F1720] px-3 py-2 text-sm text-[#17201C] dark:text-[#F1EDE4]"
            />
          </label>

          <button
            type="button"
            onClick={() => onUpdateReminder({ enabled: !khatmahReminder.enabled })}
            className={`h-10 px-4 rounded-md text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              khatmahReminder.enabled
                ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
                : 'border border-[#DDD2BE] dark:border-[#263646] text-[#2D3A34] dark:text-[#E5E1D8]'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{khatmahReminder.enabled ? 'التذكير اليومي مفعّل' : 'تفعيل التذكير اليومي'}</span>
          </button>
        </div>
      </section>

      {/* Surah Mastery List */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#868E89] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث عن سورة..."
              className="w-full pr-9 pl-3 py-2 rounded-md border border-[#DDD2BE] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#131D27] text-sm"
            />
          </div>
          <div className="flex gap-1.5">
            {[
              { id: 'all' as const, label: 'الكل (114)' },
              { id: 'done' as const, label: 'المكتملة' },
              { id: 'pending' as const, label: 'قيد الحفظ' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                  filter === t.id
                    ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
                    : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E5DCCB] dark:border-[#233242] text-[#2D3A34] dark:text-[#D6D2C9]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredSurahs.map((s) => {
            const pct = getSurahMasteryPercent(memorizedMap[s.number], s.ayahCount);
            const done = pct === 100;
            return (
              <div
                key={s.number}
                className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[#57635C] dark:text-[#9CA3AF] tabular-nums">
                      سورة {s.number} · {s.ayahCount} آية
                    </div>
                    <h3 className="font-serif text-xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
                      {s.name}
                    </h3>
                  </div>
                  <span
                    className={`text-xs font-bold tabular-nums ${
                      done ? 'text-[#0D4A3A] dark:text-[#3AA37E]' : 'text-[#57635C] dark:text-[#9CA3AF]'
                    }`}
                  >
                    {pct}%
                  </span>
                </div>

                <div className="mt-2.5 h-1.5 rounded-full bg-[#EFE9DB] dark:bg-[#1E2B39] overflow-hidden">
                  <div
                    className="h-full bg-[#0D4A3A] dark:bg-[#3AA37E] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSetSurahMastery(s.number, s.ayahCount, !done)}
                    className={`flex-1 py-1.5 rounded-md text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1 ${
                      done
                        ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
                        : 'border border-[#DDD2BE] dark:border-[#263646] text-[#2D3A34] dark:text-[#E5E1D8]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{done ? 'مكتملة' : 'تحديد كمكتملة'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSurah(s.number)}
                    aria-label={`قراءة سورة ${s.name}`}
                    className="px-2.5 py-1.5 rounded-md border border-[#DDD2BE] dark:border-[#263646] text-[#57635C] dark:text-[#9CA3AF] hover:border-[#0D4A3A] cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
