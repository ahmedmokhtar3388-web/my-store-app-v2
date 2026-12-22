import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  MessageCircle,
  RectangleVertical,
  Share2,
  Square,
  X,
} from 'lucide-react';
import {
  GreetingCard,
  GreetingCardNameColor,
  GreetingCardNameFont,
  GreetingCardSize,
  GreetingCardThemeId,
} from '../types';
import {
  CARD_THEME_PRESETS,
  NAME_COLOR_OPTIONS,
  NAME_FONT_OPTIONS,
  NAME_PREFIX_OPTIONS,
  NamePrefixId,
} from '../data/greetingCards';
import {
  buildCardShareText,
  buildDownloadFilename,
  buildWhatsappShareUrl,
  ensureCardFontsLoaded,
  renderGreetingCardToCanvas,
} from '../utils/greetingCardCanvas';

interface CardCustomizerModalProps {
  card: GreetingCard | null;
  onClose: () => void;
}

export function CardCustomizerModal({ card, onClose }: CardCustomizerModalProps) {
  const [recipientName, setRecipientName] = useState('');
  const [size, setSize] = useState<GreetingCardSize>('square');
  const [nameColor, setNameColor] = useState<GreetingCardNameColor>('gold');
  const [nameFont, setNameFont] = useState<GreetingCardNameFont>('amiri-bold');
  const [nameFontSize, setNameFontSize] = useState<number>(48);
  const [themeId, setThemeId] = useState<GreetingCardThemeId>('original');
  const [namePrefixId, setNamePrefixId] = useState<NamePrefixId>('from');
  const [fontsReady, setFontsReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [sharingImage, setSharingImage] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Reset sensible defaults when opening a new card
  useEffect(() => {
    if (!card) return;
    setNameColor(card.defaultNameColor);
    setThemeId('original');
    setCopied(false);
    setShareNote(null);
  }, [card]);

  // Explicitly load all Arabic Google Fonts before drawing to HTML5 Canvas
  useEffect(() => {
    let active = true;
    ensureCardFontsLoaded().then(() => {
      if (active) setFontsReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Re-render live WYSIWYG Canvas preview on every change
  useEffect(() => {
    if (!card || !canvasRef.current) return;
    renderGreetingCardToCanvas(canvasRef.current, card, {
      size,
      recipientName,
      nameColor,
      nameFont,
      nameFontSize,
      namePrefixId,
      themeId,
    });
  }, [card, size, recipientName, nameColor, nameFont, nameFontSize, namePrefixId, themeId, fontsReady]);

  // Escape key closes modal
  useEffect(() => {
    if (!card) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [card, onClose]);

  const shareText = useMemo(() => {
    if (!card) return '';
    return buildCardShareText(card, recipientName, namePrefixId);
  }, [card, recipientName, namePrefixId]);

  const whatsappUrl = useMemo(() => buildWhatsappShareUrl(shareText), [shareText]);

  const handleSelectTheme = (nextThemeId: GreetingCardThemeId) => {
    setThemeId(nextThemeId);
    if (!card) return;
    if (nextThemeId === 'original') {
      setNameColor(card.defaultNameColor);
    } else {
      const preset = CARD_THEME_PRESETS.find((t) => t.id === nextThemeId);
      if (preset) setNameColor(preset.defaultNameColor);
    }
  };

  const renderExportCanvas = useCallback(async (): Promise<HTMLCanvasElement | null> => {
    if (!card) return null;
    await ensureCardFontsLoaded();
    const offscreen = document.createElement('canvas');
    renderGreetingCardToCanvas(offscreen, card, {
      size,
      recipientName,
      nameColor,
      nameFont,
      nameFontSize,
      namePrefixId,
      themeId,
    });
    return offscreen;
  }, [card, size, recipientName, nameColor, nameFont, nameFontSize, namePrefixId, themeId]);

  const handleDownloadPng = useCallback(async () => {
    if (!card) return;
    setDownloading(true);
    setShareNote(null);
    try {
      const offscreen = await renderExportCanvas();
      if (!offscreen) return;
      const filename = buildDownloadFilename(card, size);
      const dataUrl = offscreen.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = filename;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloading(false);
    }
  }, [card, size, renderExportCanvas]);

  const handleShareDirectImage = useCallback(async () => {
    if (!card) return;
    setSharingImage(true);
    setShareNote(null);
    try {
      const offscreen = await renderExportCanvas();
      if (!offscreen) return;
      const blob = await new Promise<Blob | null>((resolve) =>
        offscreen.toBlob((b) => resolve(b), 'image/png')
      );
      if (!blob) {
        setShareNote('تعذر تجهيز الصورة للمشاركة، يمكنك تحميلها مباشرة بصيغة PNG.');
        return;
      }

      const filename = buildDownloadFilename(card, size);
      const file = new File([blob], filename, { type: 'image/png' });

      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        (!navigator.canShare || navigator.canShare({ files: [file] }))
      ) {
        await navigator.share({
          title: card.title,
          text: shareText,
          files: [file],
        });
        setShareNote('تمت مشاركة البطاقة بنجاح.');
      } else {
        // Fallback: trigger PNG download so user can immediately attach it
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = filename;
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setShareNote(
          'متصفحك الحالي لا يدعم إرسال الصور مباشرة؛ تم تحميل الصورة لتشاركها فوراً عبر واتساب أو إنستغرام.'
        );
      }
    } catch (err) {
      if ((err as DOMException)?.name !== 'AbortError') {
        setShareNote('تعذرت المشاركة المباشرة، يمكنك استخدام زر التحميل بصيغة PNG.');
      }
    } finally {
      setSharingImage(false);
    }
  }, [card, size, shareText, renderExportCanvas]);

  const handleCopyText = useCallback(async () => {
    if (!shareText) return;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    }
  }, [shareText]);

  if (!card) return null;

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label={`تخصيص بطاقة: ${card.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#04120E]/75 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#E2D8C5] dark:border-[#233242] bg-[#F8FAFC] dark:bg-[#0F1821] shadow-2xl">
        {/* Modal Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-[#E2D8C5] dark:border-[#233242] bg-[#F8FAFC]/95 dark:bg-[#0F1821]/95 backdrop-blur-md">
          <div className="min-w-0 space-y-0.5">
            <div className="text-xs font-semibold text-[#D97706] dark:text-[#F0C665]">
              تخصيص البطاقة الفاخرة
            </div>
            <h2 className="font-amiri text-2xl sm:text-3xl font-bold leading-snug text-[#064E3B] dark:text-[#F1EDE4] truncate">
              {card.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة التخصيص"
            className="h-10 w-10 shrink-0 rounded-xl border border-[#E2D8C5] dark:border-[#233242] inline-flex items-center justify-center text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4] hover:bg-[#FFFFFF] dark:hover:bg-[#1A2734] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Two-column RTL body: Right = Live Canvas Preview, Left = Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-7 items-start">
          {/* Right side (first in RTL): Live WYSIWYG Canvas Preview */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-2xl border border-[#E2D8C5] dark:border-[#233242] bg-[#EFECE3]/70 dark:bg-[#0A1118] p-4 sm:p-6">
            <div
              className={`w-full overflow-hidden rounded-xl shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] transition-all duration-300 ${
                size === 'story' ? 'max-w-[300px] sm:max-w-[330px] aspect-[9/16]' : 'max-w-[490px] aspect-square'
              }`}
            >
              <canvas
                ref={canvasRef}
                className="w-full h-full block"
                aria-label="معاينة حية للبطاقة المخصصة"
              />
            </div>
            <div className="mt-3 text-[11px] text-[#57635C] dark:text-[#9AA7B4] tabular-nums">
              {size === 'story'
                ? 'معاينة طولية (1080×1920 بكسل) — حالات واتساب والستوري'
                : 'معاينة مربعة (1080×1080 بكسل) — إنستغرام وفيسبوك'}
            </div>
          </div>

          {/* Left side (second in RTL): Customization Controls */}
          <div className="lg:col-span-5 space-y-5">
            {/* Recipient/Sender Name */}
            <div className="space-y-2">
              <label
                htmlFor="card-recipient-name"
                className="block text-sm font-bold text-[#17201C] dark:text-[#F1EDE4]"
              >
                اكتب اسمك أو اسم من تهديه البطاقة
              </label>
              <input
                id="card-recipient-name"
                type="text"
                maxLength={42}
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="مثال: أحمد مختار / عائلة آل سعيد"
                className="w-full h-11 px-4 rounded-xl border border-[#D8CFC0] dark:border-[#2B3B4D] bg-[#FFFFFF] dark:bg-[#131D27] text-sm text-[#17201C] dark:text-[#F1EDE4] placeholder:text-[#57635C]/70 dark:placeholder:text-[#9AA7B4]/60 focus:outline-none focus:border-[#064E3B] dark:focus:border-[#D97706] transition-colors"
              />
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {NAME_PREFIX_OPTIONS.map((opt) => {
                    const active = namePrefixId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setNamePrefixId(opt.id)}
                        className={`px-2.5 py-1 rounded-full text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#064E3B] dark:bg-[#D97706] border-[#064E3B] dark:border-[#D97706] text-white'
                            : 'bg-[#FFFFFF] dark:bg-[#131D27] border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4] hover:border-[#064E3B]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] text-[#57635C] dark:text-[#9AA7B4] tabular-nums">
                  {recipientName.length}/42
                </span>
              </div>
            </div>

            {/* Name Font Family & Size Slider */}
            <div className="space-y-3 pt-3 border-t border-[#E2D8C5]/80 dark:border-[#233242]">
              <div className="space-y-2">
                <div className="text-sm font-bold text-[#17201C] dark:text-[#F1EDE4]">
                  نوع خط الاسم
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {NAME_FONT_OPTIONS.map((font) => {
                    const active = nameFont === font.id;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => setNameFont(font.id)}
                        aria-pressed={active}
                        className={`py-2 px-2 rounded-xl border text-center transition-colors cursor-pointer ${
                          active
                            ? 'border-[#064E3B] dark:border-[#D97706] bg-[#E8F2EE] dark:bg-[#1A2622] text-[#064E3B] dark:text-[#F3CF7A]'
                            : 'border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-[#57635C] dark:text-[#9AA7B4] hover:border-[#064E3B]/50'
                        }`}
                      >
                        <div className={`text-base leading-snug ${font.previewClass}`}>
                          {font.sample}
                        </div>
                        <div className="text-[10px] mt-0.5">{font.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Font Size Slider */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="card-name-font-size"
                    className="font-bold text-[#17201C] dark:text-[#F1EDE4]"
                  >
                    حجم خط الاسم
                  </label>
                  <span className="font-semibold text-[#064E3B] dark:text-[#F0C665] tabular-nums">
                    {nameFontSize} px
                  </span>
                </div>
                <input
                  id="card-name-font-size"
                  type="range"
                  min={28}
                  max={76}
                  step={2}
                  value={nameFontSize}
                  onChange={(e) => setNameFontSize(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none bg-[#E2D8C5] dark:bg-[#233242] accent-[#064E3B] dark:accent-[#D97706] cursor-pointer"
                />
              </div>
            </div>

            {/* Card Theme Switcher */}
            <div className="space-y-2 pt-3 border-t border-[#E2D8C5]/80 dark:border-[#233242]">
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold text-[#17201C] dark:text-[#F1EDE4]">
                  لون وثيم البطاقة
                </div>
                {themeId !== 'original' && (
                  <button
                    type="button"
                    onClick={() => handleSelectTheme('original')}
                    className="text-[11px] font-medium text-[#D97706] dark:text-[#F0C665] hover:underline cursor-pointer"
                  >
                    العودة للأصلي
                  </button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {CARD_THEME_PRESETS.map((preset) => {
                  const active = themeId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectTheme(preset.id)}
                      aria-pressed={active}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                        active
                          ? 'border-[#064E3B] dark:border-[#D97706] bg-[#E8F2EE] dark:bg-[#1A2622]'
                          : 'border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] hover:border-[#064E3B]/60'
                      }`}
                    >
                      <span
                        className="w-full h-6 rounded-md border border-black/10"
                        style={{ background: preset.swatchGradient }}
                        aria-hidden="true"
                      />
                      <span className="text-[11px] font-bold text-[#17201C] dark:text-[#F1EDE4] whitespace-nowrap">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Card Size & Name Font Color row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#E2D8C5]/80 dark:border-[#233242]">
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#17201C] dark:text-[#F1EDE4]">
                  مقاس البطاقة
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSize('square')}
                    aria-pressed={size === 'square'}
                    className={`h-10 px-2 rounded-lg border inline-flex items-center justify-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
                      size === 'square'
                        ? 'border-[#064E3B] dark:border-[#D97706] bg-[#E8F2EE] dark:bg-[#1A2622] text-[#064E3B] dark:text-[#F3CF7A]'
                        : 'border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-[#57635C] dark:text-[#9AA7B4]'
                    }`}
                  >
                    <Square className="w-3.5 h-3.5 shrink-0" />
                    <span>مربع</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSize('story')}
                    aria-pressed={size === 'story'}
                    className={`h-10 px-2 rounded-lg border inline-flex items-center justify-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
                      size === 'story'
                        ? 'border-[#064E3B] dark:border-[#D97706] bg-[#E8F2EE] dark:bg-[#1A2622] text-[#064E3B] dark:text-[#F3CF7A]'
                        : 'border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-[#57635C] dark:text-[#9AA7B4]'
                    }`}
                  >
                    <RectangleVertical className="w-3.5 h-3.5 shrink-0" />
                    <span>ستوري</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-[#17201C] dark:text-[#F1EDE4]">
                  لون خط الاسم
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {NAME_COLOR_OPTIONS.map((opt) => {
                    const active = nameColor === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setNameColor(opt.id)}
                        aria-pressed={active}
                        className={`h-10 px-1.5 rounded-lg border inline-flex items-center justify-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
                          active
                            ? 'border-[#064E3B] dark:border-[#D97706] bg-[#E8F2EE] dark:bg-[#1A2622] text-[#064E3B] dark:text-[#F3CF7A]'
                            : 'border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-[#57635C] dark:text-[#9AA7B4]'
                        }`}
                      >
                        <span
                          className={`w-3 h-3 rounded-full border shrink-0 ${opt.swatchClass}`}
                          aria-hidden="true"
                        />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-4 border-t border-[#E2D8C5]/80 dark:border-[#233242]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={downloading}
                  className="h-12 px-4 rounded-xl bg-[#064E3B] hover:bg-[#053D2F] dark:bg-[#D97706] dark:hover:bg-[#B45309] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>{downloading ? 'جارٍ التجهيز…' : 'تحميل البطاقة (PNG)'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareDirectImage}
                  disabled={sharingImage}
                  className="h-12 px-4 rounded-xl bg-[#A67C32] hover:bg-[#8E6826] dark:bg-[#1E3A8A] dark:hover:bg-[#172554] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
                >
                  <Share2 className="w-4 h-4 shrink-0" />
                  <span>{sharingImage ? 'جارٍ المشاركة…' : 'مشاركة الصورة مباشرة'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-medium text-xs inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>مشاركة النص عبر واتساب</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyText}
                  className="h-10 px-4 rounded-xl border border-[#D8CFC0] dark:border-[#2B3B4D] bg-[#FFFFFF] dark:bg-[#131D27] text-[#17201C] dark:text-[#F1EDE4] hover:border-[#064E3B] dark:hover:border-[#D97706] font-medium text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#064E3B] dark:text-[#3AA37E] shrink-0" />
                      <span className="text-[#064E3B] dark:text-[#3AA37E] font-bold">
                        تم النسخ بنجاح
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 shrink-0" />
                      <span>نسخ نص البطاقة</span>
                    </>
                  )}
                </button>
              </div>

              {shareNote && (
                <p className="text-[11px] text-[#064E3B] dark:text-[#F3CF7A] bg-[#E8F2EE] dark:bg-[#1A2622] px-3.5 py-2 rounded-lg leading-relaxed">
                  {shareNote}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
