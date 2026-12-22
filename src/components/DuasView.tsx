import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Heart, Image as ImageIcon, X } from 'lucide-react';
import { DuaItem } from '../types';
import { DUA_CATEGORIES } from '../data/seedData';
import { CardTheme, renderDuaCardToCanvas } from '../utils/duaCardCanvas';

interface DuasViewProps {
  duas: DuaItem[];
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  initialCategoryId?: string | null;
}

export function DuasView({
  duas,
  favoriteIds,
  onToggleFavorite,
  initialCategoryId,
}: DuasViewProps) {
  const [selectedCat, setSelectedCat] = useState<string>(initialCategoryId || 'all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [cardDua, setCardDua] = useState<DuaItem | null>(null);
  const [cardTheme, setCardTheme] = useState<CardTheme>('emerald');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (initialCategoryId) setSelectedCat(initialCategoryId);
  }, [initialCategoryId]);

  useEffect(() => {
    if (!cardDua || !canvasRef.current) return;
    const render = () => {
      if (canvasRef.current) renderDuaCardToCanvas(canvasRef.current, cardDua, cardTheme);
    };
    render();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(render);
    }
  }, [cardDua, cardTheme]);

  const filtered = useMemo(() => {
    if (selectedCat === 'all') return duas;
    if (selectedCat === 'favorites') return duas.filter((d) => favoriteIds.includes(d.id));
    return duas.filter((d) => d.categoryId === selectedCat);
  }, [duas, selectedCat, favoriteIds]);

  const handleCopy = async (dua: DuaItem) => {
    try {
      await navigator.clipboard.writeText(`${dua.text}\n(${dua.source})`);
      setCopiedId(dua.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore
    }
  };

  const handleDownloadCard = () => {
    if (!canvasRef.current || !cardDua) return;
    const link = document.createElement('a');
    link.download = `mishkat-dua-${cardDua.id}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 space-y-8">
      <div className="border-b border-[#E2D8C5] dark:border-[#233242] pb-6">
        <h1 className="font-amiri text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
          الأدعية الجامعة
        </h1>
        <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-1">
          مختارات من الأدعية القرآنية والنبوية مع النسخ، الحفظ في المفضلة، وتصميم بطاقة دعاء جاهزة للمشاركة
        </p>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="تصنيفات الأدعية">
        <button
          type="button"
          onClick={() => setSelectedCat('all')}
          className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
            selectedCat === 'all'
              ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
              : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4]'
          }`}
        >
          الكل ({duas.length})
        </button>
        <button
          type="button"
          onClick={() => setSelectedCat('favorites')}
          className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            selectedCat === 'favorites'
              ? 'bg-[#A67C32] dark:bg-[#D4AF5A] text-white dark:text-[#0B1219]'
              : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4]'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${selectedCat === 'favorites' ? 'fill-current' : ''}`} />
          <span>المفضلة ({favoriteIds.length})</span>
        </button>
        {DUA_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCat(cat.id)}
            className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              selectedCat === cat.id
                ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
                : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4]'
            }`}
          >
            {cat.title}
          </button>
        ))}
      </div>

      {/* Duas Grid */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl text-sm text-[#57635C] dark:text-[#9AA7B4]">
          {selectedCat === 'favorites'
            ? 'لم تضف أي دعاء إلى المفضلة بعد. اضغط على أيقونة القلب لحفظ الأدعية التي تحبها.'
            : 'لا توجد أدعية في هذا التصنيف حالياً.'}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((dua) => {
            const isFav = favoriteIds.includes(dua.id);
            const catLabel = DUA_CATEGORIES.find((c) => c.id === dua.categoryId)?.title ?? '';
            return (
              <article
                key={dua.id}
                className="bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#A67C32] dark:text-[#D4AF5A]">
                    <span>{catLabel}</span>
                    <span>{dua.source}</span>
                  </div>
                  <h2 className="text-base font-bold text-[#0D4A3A] dark:text-[#3AA37E]">
                    {dua.title}
                  </h2>
                  <p className="font-amiri text-2xl leading-[1.95] text-[#17201C] dark:text-[#F1EDE4]">
                    {dua.text}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E2D8C5]/70 dark:border-[#233242] flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(dua)}
                    className="px-3 py-2 rounded-md border border-[#E2D8C5] dark:border-[#233242] text-xs font-medium text-[#17201C] dark:text-[#F1EDE4] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedId === dua.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#0D4A3A] dark:text-[#3AA37E]" />
                        <span>تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>نسخ النص</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(dua.id)}
                    className={`px-3 py-2 rounded-md border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                      isFav
                        ? 'bg-[#A67C32]/15 border-[#A67C32] text-[#A67C32] dark:text-[#D4AF5A] dark:border-[#D4AF5A]'
                        : 'border-[#E2D8C5] dark:border-[#233242] text-[#17201C] dark:text-[#F1EDE4] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                    <span>{isFav ? 'في المفضلة' : 'مفضلة'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCardDua(dua)}
                    className="px-3 py-2 rounded-md bg-[#0D4A3A] dark:bg-[#1D5C49] text-[#FAF7F0] text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-95 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>مشاركة كبطاقة</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Shareable Image Card Modal */}
      {cardDua && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1219]/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="تصميم بطاقة دعاء للمشاركة"
          onClick={() => setCardDua(null)}
        >
          <div
            className="w-full max-w-lg bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-5 sm:p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E2D8C5] dark:border-[#233242] pb-3">
              <h3 className="text-base font-bold text-[#17201C] dark:text-[#F1EDE4]">
                بطاقة دعاء جاهزة للمشاركة
              </h3>
              <button
                type="button"
                onClick={() => setCardDua(null)}
                className="h-8 w-8 rounded-md inline-flex items-center justify-center text-[#57635C] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] cursor-pointer"
                aria-label="إغلاق نافذة البطاقة"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-lg overflow-hidden border border-[#E2D8C5] dark:border-[#233242] aspect-square bg-[#0B1219]">
              <canvas ref={canvasRef} className="w-full h-full block" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {[
                  { id: 'emerald', label: 'زمردي' },
                  { id: 'midnight', label: 'ليلي' },
                  { id: 'parchment', label: 'كريمي' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCardTheme(t.id as CardTheme)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer ${
                      cardTheme === t.id
                        ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] text-white dark:text-[#0B1219] border-transparent'
                        : 'border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleDownloadCard}
                className="px-4 py-2 rounded-md bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>تحميل البطاقة</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
