import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { AppDatabase, SearchResult } from '../types';
import { ALL_SURAHS } from '../data/quranMeta';
import { searchPlatform } from '../utils/search';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  db: AppDatabase;
  initialQuery?: string;
  onSelectResult: (result: SearchResult) => void;
}

const SUGGESTIONS = ['الكهف', 'الصباح', 'موسى', 'الفاتحة', 'الرحيق المختوم', 'الرزق'];

export function GlobalSearchModal({
  open,
  onClose,
  db,
  initialQuery = '',
  onSelectResult,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open, initialQuery]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => searchPlatform(query, ALL_SURAHS, db, 5), [query, db]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-[#0B1219]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="البحث الشامل في المنصة"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 sm:px-5 h-16 border-b border-[#E2D8C5] dark:border-[#233242]">
          <Search className="w-5 h-5 text-[#0D4A3A] dark:text-[#D4AF5A] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في القرآن، الأذكار، الأدعية، القصص، الكتب، والمرئيات..."
            className="w-full bg-transparent text-base text-[#17201C] dark:text-[#F1EDE4] placeholder:text-[#57635C]/70 dark:placeholder:text-[#9AA7B4]/70 focus:outline-none"
            aria-label="كلمة البحث"
          />
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 inline-flex items-center justify-center rounded-md text-[#57635C] dark:text-[#9AA7B4] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] cursor-pointer"
            aria-label="إغلاق نافذة البحث"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 sm:p-5">
          {!query.trim() ? (
            <div>
              <p className="text-xs font-medium text-[#57635C] dark:text-[#9AA7B4] mb-3">
                عمليات بحث مقترحة
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQuery(s)}
                    className="px-3.5 py-2 rounded-md text-sm bg-[#F2ECE0] dark:bg-[#1A2734] text-[#17201C] dark:text-[#F1EDE4] hover:bg-[#E8F0EC] dark:hover:bg-[#122923] hover:text-[#0D4A3A] dark:hover:text-[#3AA37E] transition-colors cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-base font-medium text-[#17201C] dark:text-[#F1EDE4]">
                لا توجد نتائج مطابقة لعبارة «{query}»
              </p>
              <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-1">
                جرّب البحث باسم سورة أو دعاء أو قصة أو مؤلف كتاب.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E2D8C5]/70 dark:divide-[#233242]">
              <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] pb-3 tabular-nums">
                تم العثور على {results.length} نتيجة عبر أقسام المنصة
              </p>
              {results.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectResult(item);
                    onClose();
                  }}
                  className="w-full py-3.5 px-2 flex items-center justify-between gap-4 text-right hover:bg-[#FAF7F0] dark:hover:bg-[#1A2734] rounded-md transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A] mb-0.5">
                      {item.sectionLabel}
                    </div>
                    <div className="font-medium text-sm sm:text-base text-[#17201C] dark:text-[#F1EDE4] truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#57635C] dark:text-[#9AA7B4] truncate mt-0.5">
                      {item.subtitle}
                    </div>
                  </div>
                  <ArrowLeft className="w-4 h-4 text-[#57635C] dark:text-[#9AA7B4] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
