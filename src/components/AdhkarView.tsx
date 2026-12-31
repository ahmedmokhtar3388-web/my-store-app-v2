import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  DhikrItem,
  SalawatReminderConfig,
  SalawatStats,
} from '../types';
import { DHIKR_CATEGORIES } from '../data/seedData';
import { SalawatCard } from './SalawatCard';

interface AdhkarViewProps {
  adhkar: DhikrItem[];
  initialCategoryId?: string | null;
  salawatStats: SalawatStats;
  salawatReminder: SalawatReminderConfig;
  onIncrementSalawat: (delta?: number) => void;
  onResetSalawat: (scope: 'daily' | 'all') => void;
  onUpdateSalawatReminder: (patch: Partial<SalawatReminderConfig>) => void;
}

export function AdhkarView({
  adhkar,
  initialCategoryId,
  salawatStats,
  salawatReminder,
  onIncrementSalawat,
  onResetSalawat,
  onUpdateSalawatReminder,
}: AdhkarViewProps) {
  const [sectionTab, setSectionTab] = useState<'adhkar' | 'salawat'>(
    initialCategoryId === 'salawat' ? 'salawat' : 'adhkar'
  );
  const [selectedCatId, setSelectedCatId] = useState<string>(
    initialCategoryId && initialCategoryId !== 'salawat' ? initialCategoryId : DHIKR_CATEGORIES[0].id
  );
  const [remainingMap, setRemainingMap] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (initialCategoryId === 'salawat') {
      setSectionTab('salawat');
    } else if (initialCategoryId && DHIKR_CATEGORIES.some((c) => c.id === initialCategoryId)) {
      setSectionTab('adhkar');
      setSelectedCatId(initialCategoryId);
    }
  }, [initialCategoryId]);

  const activeCategory = useMemo(
    () => DHIKR_CATEGORIES.find((c) => c.id === selectedCatId) ?? DHIKR_CATEGORIES[0],
    [selectedCatId]
  );

  const items = useMemo(
    () => adhkar.filter((d) => d.categoryId === selectedCatId),
    [adhkar, selectedCatId]
  );

  const getRemaining = (item: DhikrItem) =>
    remainingMap[item.id] !== undefined ? remainingMap[item.id] : item.count;

  const completedCount = items.filter((item) => getRemaining(item) === 0).length;
  const allCompleted = items.length > 0 && completedCount === items.length;

  const handleTap = (item: DhikrItem, index: number) => {
    const current = getRemaining(item);
    if (current <= 0) return;
    const nextVal = current - 1;
    setRemainingMap((prev) => ({ ...prev, [item.id]: nextVal }));

    if (nextVal === 0) {
      // Automatically scroll smoothly to the next incomplete dhikr
      const nextItem = items.slice(index + 1).find((it) => {
        const rem = remainingMap[it.id] !== undefined ? remainingMap[it.id] : it.count;
        return rem > 0;
      });
      if (nextItem) {
        setTimeout(() => {
          cardRefs.current[nextItem.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 220);
      }
    }
  };

  const handleResetItem = (item: DhikrItem) => {
    setRemainingMap((prev) => ({ ...prev, [item.id]: item.count }));
  };

  const handleResetCategory = () => {
    setRemainingMap((prev) => {
      const next = { ...prev };
      for (const item of items) {
        next[item.id] = item.count;
      }
      return next;
    });
  };

  const handleCopy = async (item: DhikrItem) => {
    try {
      await navigator.clipboard.writeText(item.text);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore clipboard permissions
    }
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-6">
        <div>
          <h1 className="font-amiri text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            {sectionTab === 'salawat' ? 'الصلاة على النبي ﷺ' : 'موسوعة الأذكار — حصن المسلم'}
          </h1>
          <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-1">
            {sectionTab === 'salawat'
              ? 'صيغ مأثورة للصلاة على النبي ﷺ مع عدّاد تفاعلي مستقل، وتشغيل صوتي اختياري، وتذكير دوري ويوم الجمعة'
              : '16 تصنيفًا يوميًا مع عداد إلكتروني تفاعلي ومؤشر تقدم دائري وانتقال تلقائي للذكر التالي'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="أقسام الأذكار"
            className="flex items-center gap-1 p-1 bg-[#F2ECE0] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-lg w-fit"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sectionTab === 'adhkar'}
              onClick={() => setSectionTab('adhkar')}
              className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                sectionTab === 'adhkar'
                  ? 'bg-[#FFFFFF] dark:bg-[#1D2B38] text-[#0D4A3A] dark:text-[#D4AF5A] shadow-sm'
                  : 'text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4]'
              }`}
            >
              حصن المسلم
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sectionTab === 'salawat'}
              onClick={() => setSectionTab('salawat')}
              className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                sectionTab === 'salawat'
                  ? 'bg-[#FFFFFF] dark:bg-[#1D2B38] text-[#0D4A3A] dark:text-[#D4AF5A] shadow-sm'
                  : 'text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4]'
              }`}
            >
              الصلاة على النبي ﷺ
            </button>
          </div>

          {sectionTab === 'adhkar' && (
            <button
              type="button"
              onClick={handleResetCategory}
              className="h-10 px-4 rounded-md border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-sm text-[#17201C] dark:text-[#F1EDE4] inline-flex items-center gap-2 hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] w-fit cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة تعيين التصنيف</span>
            </button>
          )}
        </div>
      </div>

      {sectionTab === 'salawat' ? (
        <SalawatCard
          variant="full"
          stats={salawatStats}
          reminder={salawatReminder}
          onIncrement={onIncrementSalawat}
          onReset={onResetSalawat}
          onUpdateReminder={onUpdateSalawatReminder}
        />
      ) : (
      /* Category Layout */
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* 16 Categories Selector */}
        <aside
          aria-label="تصنيفات الأذكار"
          className="lg:col-span-3 flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0 lg:sticky lg:top-20"
        >
          {DHIKR_CATEGORIES.map((cat) => {
            const count = adhkar.filter((d) => d.categoryId === cat.id).length;
            const active = cat.id === selectedCatId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCatId(cat.id)}
                className={`text-right px-3.5 py-2.5 rounded-lg text-sm flex items-center justify-between gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219] font-medium'
                    : 'bg-transparent text-[#57635C] dark:text-[#9AA7B4] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] hover:text-[#17201C] dark:hover:text-[#F1EDE4]'
                }`}
              >
                <span>{cat.title}</span>
                <span className={`text-xs tabular-nums ${active ? 'opacity-90' : 'opacity-65'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Active Adhkar List */}
        <div className="lg:col-span-9 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl px-5 py-4">
            <div>
              <h2 className="text-lg font-bold text-[#17201C] dark:text-[#F1EDE4]">
                {activeCategory.title}
              </h2>
              <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-0.5">
                {activeCategory.description}
              </p>
            </div>
            <div className="text-sm font-medium text-[#0D4A3A] dark:text-[#D4AF5A] tabular-nums">
              أُنجز {completedCount} من {items.length}
            </div>
          </div>

          {allCompleted && (
            <div className="p-4 rounded-xl bg-[#E8F0EC] dark:bg-[#122923] border border-[#0D4A3A]/20 dark:border-[#3AA37E]/30 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-[#0D4A3A] dark:text-[#D7EFE5]">
                تقبّل الله طاعتك — أتممت جميع أذكار {activeCategory.title}.
              </p>
              <button
                type="button"
                onClick={handleResetCategory}
                className="text-xs font-medium text-[#0D4A3A] dark:text-[#D4AF5A] underline cursor-pointer"
              >
                بدء من جديد
              </button>
            </div>
          )}

          {items.length === 0 ? (
            <div className="p-12 text-center bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl text-sm text-[#57635C] dark:text-[#9AA7B4]">
              لا توجد أذكار مضافة في هذا التصنيف حاليًا.
            </div>
          ) : (
            items.map((item, idx) => {
              const remaining = getRemaining(item);
              const done = remaining === 0;
              const progress = item.count > 0 ? (item.count - remaining) / item.count : 1;
              const radius = 30;
              const circumference = 2 * Math.PI * radius;
              const offset = circumference * (1 - progress);

              return (
                <div
                  key={item.id}
                  ref={(el) => {
                    cardRefs.current[item.id] = el;
                  }}
                  className={`bg-[#FFFFFF] dark:bg-[#131D27] border rounded-xl p-6 transition-colors ${
                    done
                      ? 'border-[#0D4A3A]/40 dark:border-[#3AA37E]/40 opacity-75'
                      : 'border-[#E2D8C5] dark:border-[#233242]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                    <div className="space-y-3 flex-1">
                      <p className="font-amiri text-2xl sm:text-[26px] leading-[1.95] text-[#17201C] dark:text-[#F1EDE4]">
                        {item.text}
                      </p>
                      {item.virtue && (
                        <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] leading-relaxed">
                          الفضل: {item.virtue}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#A67C32] dark:text-[#D4AF5A] pt-1">
                        <span>{item.reference}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">التكرار: {item.count}</span>
                      </div>
                    </div>

                    {/* Circular Interactive Counter */}
                    <div className="flex sm:flex-col items-center gap-3 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => handleTap(item, idx)}
                        disabled={done}
                        aria-label={
                          done
                            ? `تم إكمال الذكر: ${item.reference}`
                            : `تسبيح الذكر — المتبقي ${remaining} من ${item.count}`
                        }
                        className="relative w-20 h-20 rounded-full flex items-center justify-center bg-[#FAF7F0] dark:bg-[#0B1219] hover:scale-[1.03] active:scale-[0.97] transition-transform cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D4A3A] dark:focus-visible:ring-[#D4AF5A]"
                      >
                        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 72 72">
                          <circle
                            cx="36"
                            cy="36"
                            r={radius}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="4"
                            className="text-[#E2D8C5] dark:text-[#233242]"
                          />
                          <circle
                            cx="36"
                            cy="36"
                            r={radius}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={offset}
                            className="text-[#0D4A3A] dark:text-[#D4AF5A] transition-all duration-200"
                          />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center font-bold text-xl tabular-nums text-[#0D4A3A] dark:text-[#D4AF5A]">
                          {done ? <Check className="w-6 h-6" /> : remaining}
                        </span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(item)}
                          className="h-8 w-8 rounded-md border border-[#E2D8C5] dark:border-[#233242] inline-flex items-center justify-center text-[#57635C] dark:text-[#9AA7B4] hover:text-[#0D4A3A] dark:hover:text-[#D4AF5A] cursor-pointer"
                          aria-label="نسخ الذكر"
                          title="نسخ الذكر"
                        >
                          {copiedId === item.id ? (
                            <Check className="w-3.5 h-3.5 text-[#0D4A3A] dark:text-[#3AA37E]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {remaining !== item.count && (
                          <button
                            type="button"
                            onClick={() => handleResetItem(item)}
                            className="h-8 w-8 rounded-md border border-[#E2D8C5] dark:border-[#233242] inline-flex items-center justify-center text-[#57635C] dark:text-[#9AA7B4] hover:text-[#0D4A3A] dark:hover:text-[#D4AF5A] cursor-pointer"
                            aria-label="إعادة عداد الذكر"
                            title="إعادة العداد"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
      )}
    </div>
  );
}
