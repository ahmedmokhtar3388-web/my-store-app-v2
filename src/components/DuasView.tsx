import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Heart } from 'lucide-react';
import { DuaItem } from '../types';
import { DUA_CATEGORIES } from '../data/seedData';
import { downloadDuaCard } from '../utils/duaCardCanvas';

interface DuasViewProps {
  duas: DuaItem[];
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  initialCategoryId: string | null;
}

export function DuasView({
  duas,
  favoriteIds,
  onToggleFavorite,
  initialCategoryId,
}: DuasViewProps) {
  const [filterId, setFilterId] = useState<string>(initialCategoryId ?? 'all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialCategoryId) setFilterId(initialCategoryId);
  }, [initialCategoryId]);

  const filtered = useMemo(() => {
    if (filterId === 'all') return duas;
    if (filterId === 'favorites') return duas.filter((d) => favoriteIds.includes(d.id));
    return duas.filter((d) => d.categoryId === filterId);
  }, [duas, filterId, favoriteIds]);

  const handleCopy = (dua: DuaItem) => {
    navigator.clipboard?.writeText(`${dua.title}\n${dua.text}\n(${dua.source})`);
    setCopiedId(dua.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
          جوامع الأدعية
        </h1>
        <p className="text-sm text-[#57635C] dark:text-[#9CA3AF] mt-1">
          أدعية مختارة من القرآن الكريم وصحيح السنة مع إمكانية الحفظ والتنزيل كبطاقة أنيقة
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-7">
        <button
          type="button"
          onClick={() => setFilterId('all')}
          className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium cursor-pointer ${
            filterId === 'all'
              ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
              : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E5DCCB] dark:border-[#233242] text-[#2D3A34] dark:text-[#D6D2C9]'
          }`}
        >
          الكل ({duas.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterId('favorites')}
          className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer ${
            filterId === 'favorites'
              ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
              : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E5DCCB] dark:border-[#233242] text-[#2D3A34] dark:text-[#D6D2C9]'
          }`}
        >
          <Heart className="w-3.5 h-3.5" />
          <span>المفضلة ({favoriteIds.length})</span>
        </button>
        {DUA_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setFilterId(cat.id)}
            className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium cursor-pointer ${
              filterId === cat.id
                ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
                : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E5DCCB] dark:border-[#233242] text-[#2D3A34] dark:text-[#D6D2C9]'
            }`}
          >
            {cat.title}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] py-14 text-center text-sm text-[#57635C] dark:text-[#9CA3AF]">
          لا توجد أدعية في هذا التصنيف حاليًا.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((dua) => {
            const fav = favoriteIds.includes(dua.id);
            return (
              <article
                key={dua.id}
                className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-6 flex flex-col"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h2 className="text-base font-bold text-[#0D4A3A] dark:text-[#D4AF5A]">
                    {dua.title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(dua.id)}
                    aria-label={fav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                    className={`p-1.5 rounded-md cursor-pointer ${
                      fav ? 'text-[#B91C1C] dark:text-[#F87171]' : 'text-[#868E89] hover:text-[#B91C1C]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${fav ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <p className="font-serif text-xl leading-[2] text-[#17201C] dark:text-[#F1EDE4] flex-1">
                  {dua.text}
                </p>

                <div className="mt-5 pt-4 border-t border-[#EFE8DA] dark:border-[#1E2B39] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-[#57635C] dark:text-[#9CA3AF]">{dua.source}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(dua)}
                      className="px-2.5 py-1.5 rounded-md border border-[#E5DCCB] dark:border-[#253545] text-[#2D3A34] dark:text-[#E5E1D8] inline-flex items-center gap-1 hover:border-[#0D4A3A] cursor-pointer"
                    >
                      {copiedId === dua.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === dua.id ? 'نُسخ' : 'نسخ'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadDuaCard(dua)}
                      className="px-2.5 py-1.5 rounded-md bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>تنزيل بطاقة</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
