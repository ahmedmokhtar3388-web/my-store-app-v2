import { useMemo, useState } from 'react';
import { Palette, Sparkles } from 'lucide-react';
import { GreetingCard, GreetingCardCategory } from '../types';
import { GREETING_CARD_CATEGORIES, GREETING_CARDS } from '../data/greetingCards';
import { GreetingCardPreview } from './GreetingCardPreview';
import { CardCustomizerModal } from './CardCustomizerModal';

export function GreetingCardsView() {
  const [activeCategory, setActiveCategory] = useState<'all' | GreetingCardCategory>('all');
  const [selectedCard, setSelectedCard] = useState<GreetingCard | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: GREETING_CARDS.length };
    for (const c of GREETING_CARDS) {
      counts[c.category] = (counts[c.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredCards = useMemo(() => {
    if (activeCategory === 'all') return GREETING_CARDS;
    return GREETING_CARDS.filter((c) => c.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706] dark:text-[#F0C665]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>تصاميم خطية فاخرة لمشاركة الخير والتهاني</span>
          </div>
          <h1 className="font-amiri text-3xl sm:text-4xl lg:text-5xl font-bold leading-snug text-[#064E3B] dark:text-[#F1EDE4]">
            بطاقات مشكاة الدعوية والتهنئة
          </h1>
          <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] max-w-2xl leading-relaxed">
            اختر تصميمك المفضل بزخارف إسلامية فاخرة، وخصّصه باسمك ونوع الخط وحجمه وثيم الألوان، ثم
            حمّله بجودة عالية أو شاركه مباشرة عبر واتساب ومنصات التواصل.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#064E3B] dark:text-[#F3CF7A] bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] px-4 py-2 rounded-full shrink-0 self-start md:self-auto shadow-sm">
          <span className="tabular-nums">{filteredCards.length} بطاقة جاهزة</span>
        </div>
      </div>

      {/* Pill-shaped Category Filter Tabs with counts */}
      <div
        role="tablist"
        aria-label="تصنيفات بطاقات التهنئة"
        className="flex items-center gap-2.5 flex-wrap"
      >
        {GREETING_CARD_CATEGORIES.map((cat) => {
          const active = activeCategory === cat.id;
          const count = categoryCounts[cat.id] ?? 0;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium border inline-flex items-center gap-2 transition-all duration-200 cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#064E3B] dark:bg-[#D97706] border-[#064E3B] dark:border-[#D97706] text-white shadow-[0_8px_20px_-6px_rgba(6,78,59,0.45)] dark:shadow-[0_8px_20px_-6px_rgba(217,119,6,0.45)]'
                  : 'bg-[#FFFFFF] dark:bg-[#131D27] border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4] hover:border-[#D97706]/80 hover:text-[#17201C] dark:hover:text-[#F1EDE4]'
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold inline-flex items-center justify-center tabular-nums ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-[#F2ECE0] dark:bg-[#1E2B38] text-[#064E3B] dark:text-[#F0C665]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Luxury Cards Grid with soft shadow, lift, and golden hover halo */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredCards.map((card) => {
          const catLabel =
            GREETING_CARD_CATEGORIES.find((c) => c.id === card.category)?.label ?? '';
          return (
            <article
              key={card.id}
              className="group flex flex-col bg-[#F8FAFC] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-2xl p-3.5 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.14)] transition-all duration-300 hover:-translate-y-2 hover:border-[#D97706] hover:shadow-[0_22px_48px_-14px_rgba(217,119,6,0.34)] dark:hover:shadow-[0_22px_48px_-14px_rgba(245,158,11,0.28)]"
            >
              <button
                type="button"
                onClick={() => setSelectedCard(card)}
                className="block w-full text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:focus-visible:ring-[#D97706] rounded-xl"
                aria-label={`فتح تخصيص بطاقة ${card.title}`}
              >
                <GreetingCardPreview card={card} />
              </button>

              <div className="pt-4 px-1 flex-1 flex flex-col justify-between gap-3.5">
                <div>
                  <div className="text-[11px] font-semibold text-[#D97706] dark:text-[#F0C665]">
                    {catLabel}
                  </div>
                  <h2 className="font-amiri text-xl font-bold text-[#17201C] dark:text-[#F1EDE4] leading-snug mt-0.5">
                    {card.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedCard(card)}
                  className="w-full h-10 px-4 rounded-xl bg-[#064E3B] hover:bg-[#053D2F] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Palette className="w-4 h-4 shrink-0" />
                  <span>تخصيص وتحميل</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>

      <CardCustomizerModal card={selectedCard} onClose={() => setSelectedCard(null)} />
    </div>
  );
}
