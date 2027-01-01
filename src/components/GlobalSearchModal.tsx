import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { AppDatabase, SearchResult } from '../types';
import { SURAHS_META } from '../data/quranMeta';
import { searchEncyclopedia } from '../utils/search';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  db: AppDatabase;
  initialQuery: string;
  onSelectResult: (result: SearchResult) => void;
}

const QUICK_SUGGESTIONS = ['الفاتحة', 'الكهف', 'أذكار الصباح', 'سورة يوسف', 'الرحيق المختوم', 'الاستغفار'];

export function GlobalSearchModal({
  open,
  onClose,
  db,
  initialQuery,
  onSelectResult,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery, open]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchEncyclopedia(query, {
      surahs: SURAHS_META,
      adhkar: db.adhkar,
      duas: db.duas,
      stories: db.stories,
      books: db.books,
      episodes: db.episodes,
    });
  }, [query, db]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="البحث الشامل في مشكاة"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-[#0B1219]/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FAF7F0] dark:bg-[#131D27] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#0F1720]">
          <Search className="w-5 h-5 text-[#0D4A3A] dark:text-[#D4AF5A] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن سورة، ذكر، دعاء، قصة، كتاب، أو درس..."
            className="flex-1 bg-transparent text-base text-[#17201C] dark:text-[#F1EDE4] placeholder:text-[#868E89] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق البحث"
            className="p-1.5 rounded-md text-[#57635C] dark:text-[#9CA3AF] hover:bg-[#EFE9DB] dark:hover:bg-[#1E2C3B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4">
          {!query.trim() ? (
            <div>
              <p className="text-xs font-semibold text-[#57635C] dark:text-[#9CA3AF] mb-3">
                عمليات بحث شائعة
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQuery(s)}
                    className="px-3 py-1.5 rounded-md border border-[#E5DCCB] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#192633] text-sm text-[#2D3A34] dark:text-[#E5E1D8] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#57635C] dark:text-[#9CA3AF]">
              لا توجد نتائج مطابقة لـ «{query}». جرّب كلمات أبسط أو اسم سورة أو كتاب.
            </div>
          ) : (
            <ul className="divide-y divide-[#EAE2D3] dark:divide-[#202E3D]">
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectResult(item);
                      onClose();
                    }}
                    className="w-full py-3 px-2 flex items-center justify-between gap-3 text-right hover:bg-[#FFFFFF] dark:hover:bg-[#192633] rounded-md transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#A67C32] dark:text-[#D4AF5A] font-medium mb-0.5">
                        <span>{item.sectionLabel}</span>
                      </div>
                      <div className="text-sm font-semibold text-[#17201C] dark:text-[#F1EDE4] truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-[#57635C] dark:text-[#9CA3AF] truncate mt-0.5">
                        {item.subtitle}
                      </div>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-[#868E89] shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
