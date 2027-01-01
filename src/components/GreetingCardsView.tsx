import { useMemo, useState } from 'react';
import { Palette, Sparkles } from 'lucide-react';
import { GreetingCard, GreetingCardCategory } from '../types';
import { GREETING_CARDS, GREETING_CARD_CATEGORIES } from '../data/greetingCards';
import { GreetingCardPreview } from './GreetingCardPreview';
import { CardCustomizerModal } from './CardCustomizerModal';

export function GreetingCardsView() {
  const [category, setCategory] = useState<GreetingCardCategory | 'all'>('all');
  const [selectedCard, setSelectedCard] = useState<GreetingCard | null>(null);

  const filtered = useMemo(() => {
    if (category === 'all') return GREETING_CARDS;
    return GREETING_CARDS.filter((c) => c.category === category);
  }, [category]);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Header matching Vercel reference */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5DCCB] dark:border-[#233242] mb-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A67C32] dark:text-[#D4AF5A] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>تصاميم خطية فاخرة لمشاركة الخير والتهاني</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#0D4A3A] dark:text-[#F1EDE4]">
            بطاقات مشكاة الدعوية والتهنئة
          </h1>
          <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-2 leading-relaxed">
            اختر تصميمك المفضل بزخارف إسلامية فاخرة، وخصّصه باسمك ونوع الخط وحجمه وثيم الألوان، ثم حمّله بجودة عالية أو شاركه مباشرة عبر واتساب ومنصات التواصل.
          </p>
        </div>

        <span className="self-start md:self-center px-4 py-1.5 rounded-full border border-[#E2D8C5] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#131D27] text-xs font-semibold text-[#17201C] dark:text-[#F1EDE4] shrink-0">
          {GREETING_CARDS.length} بطاقة جاهزة
        </span>
      </div>

      {/* Category Filter Pills with Count Badges */}
      <div
        role="tablist"
        aria-label="تصنيفات بطاقات التهنئة"
        className="flex flex-wrap justify-center gap-2.5 mb-8"
      >
        {GREETING_CARD_CATEGORIES.map((cat) => {
          const count =
            cat.id === 'all'
              ? GREETING_CARDS.length
              : GREETING_CARDS.filter((c) => c.category === cat.id).length;
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors border ${
                active
                  ? 'bg-[#0D4A3A] text-[#FAF7F0] border-[#0D4A3A] dark:bg-[#D4AF5A] dark:text-[#0B1219] dark:border-[#D4AF5A]'
                  : 'bg-[#FFFFFF] dark:bg-[#131D27] border-[#E2D8C5] dark:border-[#233242] text-[#17201C] dark:text-[#D6D2C9] hover:border-[#A67C32]'
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`h-5 min-w-[20px] px-1.5 rounded-full text-[11px] font-bold inline-flex items-center justify-center tabular-nums ${
                  active
                    ? 'bg-white/20 text-[#FAF7F0] dark:bg-black/15 dark:text-[#0B1219]'
                    : 'bg-[#EFF3F1] dark:bg-[#1D2B38] text-[#0D4A3A] dark:text-[#D4AF5A]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 4-column Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filtered.map((card) => {
          const catLabel =
            GREETING_CARD_CATEGORIES.find((c) => c.id === card.category)?.label ?? '';
          return (
            <article
              key={card.id}
              className="group rounded-2xl overflow-hidden border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-3 shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-[#D4AF5A] transition-all duration-300 flex flex-col"
            >
              <button
                type="button"
                aria-label={`فتح تخصيص بطاقة ${card.title}`}
                onClick={() => setSelectedCard(card)}
                className="block w-full rounded-xl overflow-hidden cursor-pointer"
              >
                <GreetingCardPreview card={card} size="square" />
              </button>

              <div className="pt-3.5 px-1 flex-1 flex flex-col justify-between">
                <div className="mb-3">
                  <div className="text-[11px] font-medium text-[#A67C32] dark:text-[#D4AF5A]">
                    {catLabel}
                  </div>
                  <h2 className="font-serif text-lg font-bold text-[#17201C] dark:text-[#F1EDE4] truncate mt-0.5">
                    {card.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedCard(card)}
                  className="w-full py-2.5 rounded-lg bg-[#0D4A3A] hover:bg-[#093A2E] dark:bg-[#D4AF5A] dark:hover:bg-[#E0BF6E] text-[#FAF7F0] dark:text-[#0B1219] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span>تخصيص وتحميل</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {selectedCard && (
        <CardCustomizerModal
          card={selectedCard}
          onClose={() => setSelectedCard(null)}
        />
      )}
    </div>
  );
}
