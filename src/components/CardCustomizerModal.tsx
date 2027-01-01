import { useState } from 'react';
import { Download, Loader2, Share2, X } from 'lucide-react';
import {
  GreetingCard,
  GreetingCardNameColor,
  GreetingCardNameFont,
  GreetingCardSize,
  GreetingCardThemeId,
} from '../types';
import {
  GREETING_CARD_THEMES,
  GREETING_NAME_COLORS,
  GREETING_NAME_FONTS,
  buildShareMessage,
  buildWhatsAppShareUrl,
  renderGreetingCardToBlob,
} from '../utils/greetingCardCanvas';
import { GreetingCardPreview } from './GreetingCardPreview';

interface CardCustomizerModalProps {
  card: GreetingCard;
  onClose: () => void;
}

export function CardCustomizerModal({ card, onClose }: CardCustomizerModalProps) {
  const [senderName, setSenderName] = useState('');
  const [size, setSize] = useState<GreetingCardSize>('square');
  const [themeId, setThemeId] = useState<GreetingCardThemeId>('original');
  const [nameFont, setNameFont] = useState<GreetingCardNameFont>('amiri-bold');
  const [nameColor, setNameColor] = useState<GreetingCardNameColor>(card.defaultNameColor);
  const [nameSizeScale, setNameSizeScale] = useState<number>(1);
  const [busy, setBusy] = useState(false);

  const handleDownload = async () => {
    setBusy(true);
    try {
      const blob = await renderGreetingCardToBlob({
        card,
        senderName,
        size,
        nameColor,
        nameFont,
        themeId,
        nameSizeScale,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mishkat-${card.id}-${size}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };

  const handleNativeShare = async () => {
    if (!navigator.share) {
      return;
    }
    setBusy(true);
    try {
      const blob = await renderGreetingCardToBlob({
        card,
        senderName,
        size,
        nameColor,
        nameFont,
        themeId,
        nameSizeScale,
      });
      const file = new File([blob], `mishkat-${card.id}.png`, { type: 'image/png' });
      const data: ShareData = {
        title: card.title,
        text: buildShareMessage(card, senderName),
      };
      if (navigator.canShare?.({ files: [file] })) {
        data.files = [file];
      }
      await navigator.share(data);
    } catch {
      // user cancelled or share unsupported
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`تخصيص بطاقة ${card.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1219]/70 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl border border-[#E2D8C5] dark:border-[#233242] bg-[#FAF7F0] dark:bg-[#131D27] shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5DCCB] dark:border-[#233242]">
          <h2 className="font-serif text-xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            تخصيص بطاقة: {card.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة التخصيص"
            className="p-1.5 rounded-md hover:bg-[#EFE9DB] dark:hover:bg-[#1E2C3B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-5 sm:p-6">
          {/* Live Preview */}
          <div className="md:col-span-6 flex items-center justify-center bg-[#EFE9DB] dark:bg-[#0B1219] rounded-xl p-4">
            <div className={size === 'story' ? 'w-56' : 'w-full max-w-xs'}>
              <GreetingCardPreview
                card={card}
                senderName={senderName}
                size={size}
                themeId={themeId}
                nameFont={nameFont}
                nameColor={nameColor}
                nameSizePx={Math.round(20 * nameSizeScale)}
                className="rounded-xl shadow-xl"
              />
            </div>
          </div>

          {/* Controls */}
          <div className="md:col-span-6 space-y-4">
            <label className="block text-sm font-semibold text-[#17201C] dark:text-[#F1EDE4]">
              اسم المهدي (يظهر أسفل البطاقة)
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="مثال: أحمد محمد"
                maxLength={40}
                className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#0F1720] px-3.5 py-2.5 text-sm font-normal focus:outline-none focus:border-[#0D4A3A]"
              />
            </label>

            <label className="block text-xs font-semibold text-[#57635C] dark:text-[#9AA7B4]">
              حجم خط الاسم ({Math.round(nameSizeScale * 100)}%)
              <input
                type="range"
                min={0.75}
                max={1.4}
                step={0.05}
                value={nameSizeScale}
                onChange={(e) => setNameSizeScale(Number(e.target.value))}
                className="mt-2 w-full accent-[#0D4A3A] dark:accent-[#D4AF5A] cursor-pointer"
              />
            </label>

            <div>
              <div className="text-xs font-semibold text-[#57635C] dark:text-[#9AA7B4] mb-1.5">
                مقاس التصدير
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'square' as const, label: 'مربع (1080×1080)' },
                  { id: 'story' as const, label: 'ستوري (1080×1920)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSize(opt.id)}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      size === opt.id
                        ? 'bg-[#0D4A3A] text-[#FAF7F0] border-[#0D4A3A] dark:bg-[#D4AF5A] dark:text-[#0B1219]'
                        : 'border-[#DDD2BE] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#0F1720]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[#57635C] dark:text-[#9AA7B4] mb-1.5">
                تغيير لون/ثيم البطاقة
              </div>
              <div className="grid grid-cols-2 gap-2">
                {GREETING_CARD_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    className={`py-2 px-3 rounded-lg text-xs font-medium border cursor-pointer ${
                      themeId === t.id
                        ? 'border-[#0D4A3A] bg-[#0D4A3A]/10 text-[#0D4A3A] dark:border-[#D4AF5A] dark:text-[#D4AF5A] font-semibold'
                        : 'border-[#DDD2BE] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#0F1720]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-[#57635C] dark:text-[#9AA7B4]">
                نوع خط الاسم
                <select
                  value={nameFont}
                  onChange={(e) => setNameFont(e.target.value as GreetingCardNameFont)}
                  className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#0F1720] px-2.5 py-2 text-xs text-[#17201C] dark:text-[#F1EDE4]"
                >
                  {GREETING_NAME_FONTS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>

              <div>
                <div className="text-xs font-semibold text-[#57635C] dark:text-[#9AA7B4] mb-1.5">
                  لون الاسم
                </div>
                <div className="flex gap-1.5">
                  {GREETING_NAME_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setNameColor(c.id)}
                      className={`flex-1 py-2 rounded-lg border text-[11px] font-medium cursor-pointer ${
                        nameColor === c.id
                          ? 'border-[#0D4A3A] dark:border-[#D4AF5A] font-bold'
                          : 'border-[#DDD2BE] dark:border-[#263646]'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={handleDownload}
                className="flex-1 h-11 rounded-lg bg-[#0D4A3A] hover:bg-[#0A3B2E] dark:bg-[#D4AF5A] dark:hover:bg-[#E0BF6E] text-[#FAF7F0] dark:text-[#0B1219] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                <span>تحميل البطاقة</span>
              </button>

              {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleNativeShare}
                  className="h-11 px-4 rounded-lg border border-[#0D4A3A] dark:border-[#D4AF5A] text-[#0D4A3A] dark:text-[#D4AF5A] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>مشاركة الصورة</span>
                </button>
              )}

              <a
                href={buildWhatsAppShareUrl(card, senderName)}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-4 rounded-lg border border-[#0D4A3A]/50 dark:border-[#3AA37E] text-[#0D4A3A] dark:text-[#3AA37E] text-sm font-bold inline-flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                <span>واتساب</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
