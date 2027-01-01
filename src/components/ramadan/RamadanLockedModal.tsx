import { useEffect } from 'react';
import { Lock, MoonStar, X } from 'lucide-react';

interface RamadanLockedModalProps {
  open: boolean;
  onClose: () => void;
}

export function RamadanLockedModal({ open, onClose }: RamadanLockedModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ramadan-locked-title"
      aria-describedby="ramadan-locked-desc"
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07131A]/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl overflow-hidden border border-[#D4AF37]/50 bg-[#FFFFFF] dark:bg-[#101922] shadow-2xl text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top emerald & gold accent bar */}
        <div className="bg-gradient-to-br from-[#0D4A3A] via-[#0B3A2E] to-[#0B1219] px-6 pt-8 pb-7 text-[#FAF7F0] relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الرسالة"
            className="absolute top-3.5 left-3.5 h-8 w-8 rounded-full bg-[#FAF7F0]/10 hover:bg-[#FAF7F0]/20 text-[#FAF7F0] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Crescent + Lock emblem */}
          <div className="mx-auto mb-4 relative flex h-20 w-20 items-center justify-center rounded-2xl border border-[#D4AF37]/55 bg-[#D4AF37]/14">
            <MoonStar className="w-10 h-10 text-[#E5C57B]" strokeWidth={1.6} />
            <span className="absolute -bottom-2 -left-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#D4AF37] text-[#0B1219] border-2 border-[#0B3A2E] shadow-md">
              <Lock className="w-4 h-4" strokeWidth={2.4} />
            </span>
          </div>

          <span className="inline-block px-3 py-0.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/45 text-[11px] font-bold text-[#E5C57B] mb-2">
            قريباً
          </span>
          <h2
            id="ramadan-locked-title"
            className="font-amiri text-3xl font-bold text-[#FFFFFF]"
          >
            رمضانيات مشكاة
          </h2>
        </div>

        {/* Message body */}
        <div className="px-6 py-6 space-y-5">
          <p
            id="ramadan-locked-desc"
            className="text-sm sm:text-base leading-[1.9] text-[#2F3D36] dark:text-[#D7DFE7]"
          >
            قسم رمضانيات مشكاة يُفتح تلقائياً مع حلول الشهر المبارك.. ترقبوا إمساكية ذكية، متتبع الختمة، وزاداً يومياً متجدداً!
          </p>

          <button
            type="button"
            onClick={onClose}
            className="w-full h-12 rounded-xl bg-[#0D4A3A] hover:bg-[#0A3B2E] dark:bg-[#D4AF37] dark:hover:bg-[#E0BE52] text-[#FAF7F0] dark:text-[#0B1219] text-sm font-bold transition-colors cursor-pointer shadow-sm"
          >
            حسناً، بانتظاره
          </button>
        </div>
      </div>
    </div>
  );
}
