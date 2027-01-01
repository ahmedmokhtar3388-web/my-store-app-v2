import { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Palette,
  Share2,
  Sparkles,
} from 'lucide-react';
import { DAILY_SPIRITUAL_CARDS } from '../../data/ramadanData';
import {
  formatWhatsAppShareUrl,
  getActiveRamadanDayNumber,
} from '../../utils/ramadanHub';

interface DailySpiritualCardProps {
  onOpenCards: () => void;
}

export function DailySpiritualCard({ onOpenCards }: DailySpiritualCardProps) {
  const defaultDay = useMemo(() => getActiveRamadanDayNumber(), []);
  const [day, setDay] = useState<number>(defaultDay);
  const [copied, setCopied] = useState(false);

  const card = useMemo(
    () =>
      DAILY_SPIRITUAL_CARDS.find((item) => item.day === day) ??
      DAILY_SPIRITUAL_CARDS[0],
    [day]
  );

  const shareText = useMemo(
    () =>
      `زاد اليوم ${card.day} من رمضان — ${card.title}\n\n` +
      `الآية: ${card.ayah} (${card.ayahRef})\n` +
      `${card.reflection}\n\n` +
      `الحديث: ${card.hadith} (${card.hadithRef})\n\n` +
      `الدعاء: ${card.dua}\n\n` +
      `— عبر منصة مشكاة`,
    [card]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section aria-labelledby="daily-card-heading" className="space-y-4">
      {/* Navigation strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#111B24] px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#D4AF37]" />
          <h2
            id="daily-card-heading"
            className="font-amiri text-2xl font-bold text-[#0D4A3A] dark:text-[#E5C57B]"
          >
            زاد اليوم ({card.day} رمضان)
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="اليوم السابق"
            onClick={() => setDay((d) => (d <= 1 ? 30 : d - 1))}
            className="h-9 w-9 rounded-lg border border-[#DCD2BF] dark:border-[#2A3B4D] bg-[#FAF7F0] dark:bg-[#0B1219] text-[#0D4A3A] dark:text-[#D4AF37] inline-flex items-center justify-center hover:border-[#D4AF37] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDay(defaultDay)}
            className="h-9 px-3 rounded-lg bg-[#0D4A3A]/10 dark:bg-[#D4AF37]/15 text-[#0D4A3A] dark:text-[#E5C57B] text-xs font-bold cursor-pointer hover:bg-[#0D4A3A]/15"
          >
            اليوم ({defaultDay})
          </button>
          <button
            type="button"
            aria-label="اليوم التالي"
            onClick={() => setDay((d) => (d >= 30 ? 1 : d + 1))}
            className="h-9 w-9 rounded-lg border border-[#DCD2BF] dark:border-[#2A3B4D] bg-[#FAF7F0] dark:bg-[#0B1219] text-[#0D4A3A] dark:text-[#D4AF37] inline-flex items-center justify-center hover:border-[#D4AF37] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Spiritual Card */}
      <article className="rounded-3xl overflow-hidden border border-[#D4AF37]/45 bg-gradient-to-br from-[#0D4A3A] via-[#0B3C30] to-[#081F1A] dark:from-[#0F241F] dark:via-[#0B171D] dark:to-[#081016] text-[#FAF7F0] shadow-md">
        <div className="p-5 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FAF7F0]/12 pb-4">
            <div>
              <span className="text-xs font-semibold text-[#E5C57B]">
                بطاقة اليوم {card.day} من 30
              </span>
              <h3 className="font-amiri text-2xl sm:text-3xl font-bold text-[#FFFFFF] mt-0.5">
                {card.title}
              </h3>
            </div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#D4AF37]/50 bg-[#D4AF37]/15 font-amiri text-xl font-bold text-[#E5C57B]">
              {card.day}
            </span>
          </div>

          {/* Ayah + Reflection */}
          <div className="space-y-2.5 rounded-2xl bg-[#FAF7F0]/6 border border-[#FAF7F0]/10 p-4 sm:p-5">
            <div className="text-xs font-semibold text-[#E5C57B]">آية وتدبّر</div>
            <p className="font-amiri text-xl sm:text-2xl leading-[2] text-[#FFFFFF]">
              {card.ayah}
            </p>
            <div className="text-xs text-[#DCE7E2]">{card.ayahRef}</div>
            <p className="pt-2 border-t border-[#FAF7F0]/10 text-sm leading-relaxed text-[#E7EFEA]">
              {card.reflection}
            </p>
          </div>

          {/* Hadith & Dua grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#FAF7F0]/6 border border-[#FAF7F0]/10 p-4 space-y-2">
              <div className="text-xs font-semibold text-[#E5C57B]">حديث نبوي صحيح</div>
              <p className="font-amiri text-lg sm:text-xl leading-loose text-[#FFFFFF]">
                {card.hadith}
              </p>
              <div className="text-xs text-[#DCE7E2]">{card.hadithRef}</div>
            </div>

            <div className="rounded-2xl bg-[#D4AF37]/12 border border-[#D4AF37]/35 p-4 space-y-2">
              <div className="text-xs font-semibold text-[#E5C57B]">دعاء مأثور</div>
              <p className="font-amiri text-lg sm:text-xl leading-loose text-[#FDF6E1]">
                {card.dua}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleCopy}
              className="h-11 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E0BE52] text-[#0B1219] text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'تم نسخ النص' : 'نسخ النص'}</span>
            </button>

            <a
              href={formatWhatsAppShareUrl(shareText)}
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 px-4 rounded-xl bg-[#1F8A56] hover:bg-[#249A61] text-[#FFFFFF] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>مشاركة عبر واتساب</span>
            </a>

            <button
              type="button"
              onClick={onOpenCards}
              className="h-11 px-4 rounded-xl border border-[#E5C57B]/60 bg-[#FAF7F0]/10 hover:bg-[#FAF7F0]/18 text-[#FAF7F0] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Palette className="w-4 h-4 text-[#E5C57B]" />
              <span>صمّم بطاقة باسمك</span>
            </button>
          </div>
        </div>
      </article>
    </section>
  );
}
