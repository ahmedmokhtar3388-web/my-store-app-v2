import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { DhikrItem } from '../types';
import { DHIKR_CATEGORIES } from '../data/seedData';

interface AdhkarViewProps {
  adhkar: DhikrItem[];
  initialCategoryId: string | null;
}

export function AdhkarView({ adhkar, initialCategoryId }: AdhkarViewProps) {
  const [activeCatId, setActiveCatId] = useState<string>(initialCategoryId ?? DHIKR_CATEGORIES[0].id);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialCategoryId && DHIKR_CATEGORIES.some((c) => c.id === initialCategoryId)) {
      setActiveCatId(initialCategoryId);
    }
  }, [initialCategoryId]);

  const activeCategory =
    DHIKR_CATEGORIES.find((c) => c.id === activeCatId) ?? DHIKR_CATEGORIES[0];

  const items = useMemo(
    () => adhkar.filter((item) => item.categoryId === activeCatId),
    [adhkar, activeCatId]
  );

  const completedInCat = items.filter((item) => (counts[item.id] ?? 0) >= item.count).length;

  const increment = (item: DhikrItem) => {
    setCounts((prev) => {
      const current = prev[item.id] ?? 0;
      if (current >= item.count) return prev;
      const next = current + 1;
      if (navigator.vibrate) {
        try {
          navigator.vibrate(15);
        } catch {
          // ignore
        }
      }
      return { ...prev, [item.id]: next };
    });
  };

  const resetCategory = () => {
    setCounts((prev) => {
      const copy = { ...prev };
      for (const item of items) delete copy[item.id];
      return copy;
    });
  };

  const copyText = (item: DhikrItem) => {
    navigator.clipboard?.writeText(`${item.text}\n(${item.reference})`);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            أذكار المسلم
          </h1>
          <p className="text-sm text-[#57635C] dark:text-[#9CA3AF] mt-1">
            16 بابًا من أذكار الكتاب والسنة بعدّاد تكرار تفاعلي مريح
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-[#57635C] dark:text-[#9CA3AF] tabular-nums">
            المكتمل: <strong className="text-[#0D4A3A] dark:text-[#3AA37E]">{completedInCat} / {items.length}</strong>
          </span>
          <button
            type="button"
            onClick={resetCategory}
            className="px-3 py-1.5 rounded-md border border-[#DDD2BE] dark:border-[#263646] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة ضبط الباب</span>
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2 mb-7">
        {DHIKR_CATEGORIES.map((cat) => {
          const active = cat.id === activeCatId;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCatId(cat.id)}
              className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
                  : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E5DCCB] dark:border-[#233242] text-[#2D3A34] dark:text-[#D6D2C9] hover:border-[#A67C32]'
              }`}
            >
              {cat.title}
            </button>
          );
        })}
      </div>

      <div className="mb-5 pb-4 border-b border-[#E5DCCB] dark:border-[#233242]">
        <h2 className="font-serif text-2xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A]">
          {activeCategory.title}
        </h2>
        <p className="text-sm text-[#57635C] dark:text-[#9CA3AF] mt-1">
          {activeCategory.description}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {items.map((item) => {
          const doneCount = counts[item.id] ?? 0;
          const completed = doneCount >= item.count;
          const pct = Math.min(100, (doneCount / Math.max(1, item.count)) * 100);
          const circumference = 2 * Math.PI * 24;
          const dashOffset = circumference - (pct / 100) * circumference;

          return (
            <article
              key={item.id}
              className={`rounded-xl border p-5 sm:p-6 transition-colors ${
                completed
                  ? 'border-[#0D4A3A]/50 dark:border-[#3AA37E]/50 bg-[#EFF5F2] dark:bg-[#122620]'
                  : 'border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-xl sm:text-2xl leading-[2] text-[#17201C] dark:text-[#F1EDE4]">
                    {item.text}
                  </p>
                  {item.virtue && (
                    <p className="mt-3 text-xs sm:text-sm text-[#0D4A3A] dark:text-[#7ECBB0]">
                      {item.virtue}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#57635C] dark:text-[#9CA3AF]">
                    <span>{item.reference}</span>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => copyText(item)}
                      className="inline-flex items-center gap-1 hover:text-[#0D4A3A] dark:hover:text-[#D4AF5A] cursor-pointer"
                    >
                      {copiedId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === item.id ? 'تم النسخ' : 'نسخ'}</span>
                    </button>
                  </div>
                </div>

                {/* Circular SVG Counter */}
                <button
                  type="button"
                  onClick={() => increment(item)}
                  aria-label={`عدّ الذكر (${doneCount} من ${item.count})`}
                  className="relative h-16 w-16 shrink-0 self-end sm:self-center flex items-center justify-center cursor-pointer group"
                >
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 60 60">
                    <circle
                      cx="30"
                      cy="30"
                      r="24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      className="text-[#E5DCCB] dark:text-[#233242]"
                    />
                    <circle
                      cx="30"
                      cy="30"
                      r="24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      className="text-[#0D4A3A] dark:text-[#D4AF5A] transition-all duration-200"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-bold tabular-nums text-[#17201C] dark:text-[#F1EDE4]">
                    {completed ? <Check className="w-5 h-5 text-[#0D4A3A] dark:text-[#3AA37E]" /> : `${doneCount}/${item.count}`}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
