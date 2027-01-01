import { useMemo, useState } from 'react';
import { BookMarked, ChevronDown, Search, X } from 'lucide-react';
import {
  FASTING_FATAWA,
  FATWA_CATEGORIES,
  FatwaCategory,
} from '../../data/ramadanData';
import { normalizeArabic } from '../../utils/search';

export function FastingGuideSection() {
  const [category, setCategory] = useState<'الكل' | FatwaCategory>('الكل');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(FASTING_FATAWA[0]?.id ?? null);

  const filtered = useMemo(() => {
    const norm = normalizeArabic(query);
    return FASTING_FATAWA.filter((item) => {
      if (category !== 'الكل' && item.category !== category) return false;
      if (!norm) return true;
      const haystack = [item.question, item.category, ...item.points].join(' ');
      return normalizeArabic(haystack).includes(norm);
    });
  }, [category, query]);

  const effectiveOpenId = filtered.length === 1 ? filtered[0].id : openId;

  return (
    <section aria-labelledby="fatawa-heading" className="space-y-5">
      {/* Header + Search + Category filters */}
      <div className="rounded-2xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#111B24] p-4 sm:p-6 shadow-xs space-y-4">
        <div className="space-y-1">
          <h2
            id="fatawa-heading"
            className="font-amiri text-2xl font-bold text-[#0D4A3A] dark:text-[#E5C57B] flex items-center gap-2"
          >
            <BookMarked className="w-5 h-5 text-[#D4AF37]" />
            <span>دليل فقه الصيام والأسئلة الشائعة</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#57635C] dark:text-[#9AA7B4]">
            إجابات ميسّرة وموثوقة على أبرز أحكام الصيام مصنفة في نقاط سريعة وقابلة للبحث.
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#57635C] dark:text-[#9AA7B4] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن سؤال… مثل: بخاخ الربو، ناسيًا، التراويح، ليلة القدر"
            aria-label="البحث في فقه الصيام"
            className="w-full h-11 pr-10 pl-9 rounded-xl border border-[#DCD2BF] dark:border-[#2A3B4D] bg-[#FAF7F0] dark:bg-[#0B1219] text-sm text-[#17201C] dark:text-[#F1EDE4] placeholder:text-[#7E8680] dark:placeholder:text-[#6B7C8D] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/60"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="مسح البحث"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B726D] hover:text-[#17201C] dark:hover:text-[#F1EDE4] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="تصنيفات فقه الصيام">
          {FATWA_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#D4AF37] dark:text-[#0B1219]'
                    : 'bg-[#FAF7F0] dark:bg-[#0B1219] border border-[#E5DCCB] dark:border-[#233242] text-[#4C5852] dark:text-[#B4BEC8] hover:border-[#D4AF37]/60'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Accordion list */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#111B24] p-8 text-center text-sm text-[#57635C] dark:text-[#9AA7B4]">
          لم تُعثر على أسئلة مطابقة لبحثك. جرّب كلمة أخرى أو اختر تصنيف «الكل».
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => {
            const isOpen = effectiveOpenId === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border transition-colors overflow-hidden bg-[#FFFFFF] dark:bg-[#111B24] ${
                  isOpen
                    ? 'border-[#D4AF37]/70 shadow-xs'
                    : 'border-[#E5DCCB] dark:border-[#233242]'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`fatwa-panel-${item.id}`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full px-4 sm:px-5 py-4 text-right flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded bg-[#0D4A3A]/8 dark:bg-[#D4AF37]/14 text-[11px] font-semibold text-[#0D4A3A] dark:text-[#E5C57B]">
                      {item.category}
                    </span>
                    <div className="text-sm sm:text-base font-bold text-[#17201C] dark:text-[#F1EDE4]">
                      {item.question}
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-[#0D4A3A] dark:text-[#D4AF37] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    id={`fatwa-panel-${item.id}`}
                    className="px-4 sm:px-5 pb-4 pt-1 border-t border-[#F0E9DC] dark:border-[#1E2C3A] bg-[#FAF7F0]/60 dark:bg-[#0D151D]"
                  >
                    <ul className="space-y-2 text-xs sm:text-sm text-[#2F3D36] dark:text-[#D3DCE5] leading-relaxed list-disc pr-5 pt-2">
                      {item.points.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                    {item.note && (
                      <p className="mt-3 text-xs text-[#6B726D] dark:text-[#8E9AA6]">{item.note}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
