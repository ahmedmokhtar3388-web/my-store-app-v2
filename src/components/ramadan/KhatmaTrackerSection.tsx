import { useEffect, useMemo, useState } from 'react';
import { BookOpenCheck, CheckCircle2, RotateCcw } from 'lucide-react';
import {
  buildKhatmaPlan,
  computeKhatmaProgress,
  KhatmaGoal,
} from '../../utils/ramadanHub';

const STORAGE_KEY = 'mishkat_ramadan_khatma_v1';

interface StoredKhatmaState {
  goal: KhatmaGoal;
  completedDays: number[];
}

function loadKhatmaState(): StoredKhatmaState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { goal: 1, completedDays: [] };
    const parsed = JSON.parse(raw) as Partial<StoredKhatmaState>;
    const goal: KhatmaGoal = parsed.goal === 2 || parsed.goal === 3 ? parsed.goal : 1;
    const completedDays = Array.isArray(parsed.completedDays)
      ? parsed.completedDays.filter((d): d is number => Number.isInteger(d) && d >= 1 && d <= 30)
      : [];
    return { goal, completedDays };
  } catch {
    return { goal: 1, completedDays: [] };
  }
}

const GOAL_OPTIONS: { goal: KhatmaGoal; title: string; subtitle: string }[] = [
  { goal: 1, title: 'ختمة واحدة', subtitle: 'جزء واحد يوميًا' },
  { goal: 2, title: 'ختمتان', subtitle: 'جزءان يوميًا' },
  { goal: 3, title: '3 ختمات', subtitle: '3 أجزاء يوميًا' },
];

type DayFilter = 'all' | 'remaining' | 'done';

export function KhatmaTrackerSection() {
  const [state, setState] = useState<StoredKhatmaState>(() => loadKhatmaState());
  const [filter, setFilter] = useState<DayFilter>('all');
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const plan = useMemo(() => buildKhatmaPlan(state.goal), [state.goal]);
  const completedSet = useMemo(() => new Set(state.completedDays), [state.completedDays]);
  const progress = useMemo(
    () => computeKhatmaProgress(state.completedDays),
    [state.completedDays]
  );

  const visibleDays = useMemo(() => {
    if (filter === 'done') return plan.filter((p) => completedSet.has(p.day));
    if (filter === 'remaining') return plan.filter((p) => !completedSet.has(p.day));
    return plan;
  }, [plan, filter, completedSet]);

  const handleSetGoal = (goal: KhatmaGoal) => {
    setState((prev) => ({ ...prev, goal }));
  };

  const handleToggleDay = (day: number) => {
    setState((prev) => {
      const exists = prev.completedDays.includes(day);
      const nextDays = exists
        ? prev.completedDays.filter((d) => d !== day)
        : [...prev.completedDays, day].sort((a, b) => a - b);
      return { ...prev, completedDays: nextDays };
    });
  };

  const handleResetConfirmed = () => {
    setState((prev) => ({ ...prev, completedDays: [] }));
    setConfirmReset(false);
  };

  return (
    <section aria-labelledby="khatma-heading" className="space-y-5">
      {/* Header + Goal selector + Progress card */}
      <div className="rounded-2xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#111B24] p-4 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="khatma-heading"
              className="font-amiri text-2xl font-bold text-[#0D4A3A] dark:text-[#E5C57B] flex items-center gap-2"
            >
              <BookOpenCheck className="w-5 h-5 text-[#D4AF37]" />
              <span>متتبع الختمة اليومي</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#57635C] dark:text-[#9AA7B4]">
              اختر هدفك الشهري وسيُقسَّم الورد تلقائيًا على 30 يومًا مع حفظ تقدمك مباشرة على جهازك.
            </p>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              disabled={state.completedDays.length === 0}
              className="self-start h-9 px-3 rounded-lg border border-[#DCD2BF] dark:border-[#2A3B4D] text-xs font-medium text-[#57635C] dark:text-[#9AA7B4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF37] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة التقدم</span>
            </button>
          ) : (
            <div className="self-start flex items-center gap-2 bg-[#FDF2F0] dark:bg-[#2A1715] border border-[#F0CFC9] dark:border-[#5C2B26] rounded-lg px-3 py-1.5">
              <span className="text-xs font-medium text-[#9B3B2B] dark:text-[#F2A69A]">
                تصفير جميع الأيام؟
              </span>
              <button
                type="button"
                onClick={handleResetConfirmed}
                className="px-2.5 py-1 rounded bg-[#9B3B2B] text-white text-xs font-bold cursor-pointer"
              >
                نعم
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 rounded border border-[#DCD2BF] dark:border-[#3A4A5A] text-xs cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          )}
        </div>

        {/* Goal options */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3" role="group" aria-label="اختيار هدف الختمة">
          {GOAL_OPTIONS.map((opt) => {
            const active = state.goal === opt.goal;
            return (
              <button
                key={opt.goal}
                type="button"
                onClick={() => handleSetGoal(opt.goal)}
                aria-pressed={active}
                className={`rounded-xl p-3 sm:p-4 text-center border transition-all cursor-pointer ${
                  active
                    ? 'border-[#D4AF37] bg-[#0D4A3A] text-[#FAF7F0] shadow-sm dark:bg-[#142D25]'
                    : 'border-[#E5DCCB] dark:border-[#233242] bg-[#FAF7F0] dark:bg-[#0B1219] text-[#17201C] dark:text-[#E5E1D8] hover:border-[#D4AF37]/60'
                }`}
              >
                <div className={`text-sm sm:text-base font-bold ${active ? 'text-[#E5C57B]' : ''}`}>
                  {opt.title}
                </div>
                <div
                  className={`text-[11px] sm:text-xs mt-0.5 ${
                    active ? 'text-[#DCE7E2]' : 'text-[#57635C] dark:text-[#9AA7B4]'
                  }`}
                >
                  {opt.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
            <span className="text-[#0D4A3A] dark:text-[#E5C57B] inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
              <span>الإنجاز: {progress.completedCount} من 30 يومًا</span>
            </span>
            <span className="tabular-nums text-[#0D4A3A] dark:text-[#F1EDE4]">
              {progress.percent}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progress.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="نسبة إنجاز الختمة"
            className="h-3.5 w-full rounded-full bg-[#EDE6D6] dark:bg-[#1B2836] overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-gradient-to-l from-[#D4AF37] via-[#C8A13B] to-[#0D4A3A] transition-all duration-300"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>

        {/* Filter chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {(
            [
              { id: 'all', label: `الكل (30)` },
              { id: 'remaining', label: `المتبقية (${30 - progress.completedCount})` },
              { id: 'done', label: `المكتملة (${progress.completedCount})` },
            ] as const
          ).map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#D4AF37] dark:text-[#0B1219]'
                    : 'bg-[#FAF7F0] dark:bg-[#0B1219] border border-[#E5DCCB] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4] hover:border-[#D4AF37]/60'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 30-day interactive checklist */}
      {visibleDays.length === 0 ? (
        <div className="rounded-2xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#111B24] p-8 text-center text-sm text-[#57635C] dark:text-[#9AA7B4]">
          {filter === 'done'
            ? 'لم تُنجز أي يوم بعد. ابدأ بتحديد اليوم الأول حين تُتم وردك.'
            : 'تبارك الله! لقد أتممت جميع أيام الختمة بنجاح.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleDays.map((item) => {
            const done = completedSet.has(item.day);
            return (
              <label
                key={item.day}
                className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-all ${
                  done
                    ? 'border-[#0D4A3A]/50 dark:border-[#D4AF37]/60 bg-[#0D4A3A]/6 dark:bg-[#D4AF37]/10'
                    : 'border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#111B24] hover:border-[#D4AF37]/60'
                }`}
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => handleToggleDay(item.day)}
                  className="mt-1 h-5 w-5 rounded accent-[#0D4A3A] dark:accent-[#D4AF37] shrink-0 cursor-pointer"
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-sm font-bold ${
                        done
                          ? 'text-[#0D4A3A] dark:text-[#E5C57B]'
                          : 'text-[#17201C] dark:text-[#F1EDE4]'
                      }`}
                    >
                      {item.label}
                    </span>
                    {done && (
                      <span className="text-[11px] font-semibold text-[#0D4A3A] dark:text-[#D4AF37]">
                        تم بحمد الله
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-[#57635C] dark:text-[#9AA7B4]">
                    {item.detail}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      )}
    </section>
  );
}
