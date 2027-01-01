import { Lock } from 'lucide-react';
import { SectionId } from '../types';
import { MishkatLogo } from './MishkatLogo';

interface FooterProps {
  onNavigate: (section: SectionId) => void;
  isRamadanLocked?: boolean;
}

const FOOTER_LINKS: { id: SectionId; label: string }[] = [
  { id: 'ramadan', label: 'رمضانيات مشكاة' },
  { id: 'quran', label: 'المصحف الشريف' },
  { id: 'adhkar', label: 'الأذكار' },
  { id: 'duas', label: 'الأدعية' },
  { id: 'radio', label: 'الإذاعة الإسلامية' },
  { id: 'khatmah', label: 'متابعة الحفظ والختمة' },
  { id: 'oasis', label: 'واحة الإيمان' },
  { id: 'cards', label: 'البطاقات والتهنئة' },
  { id: 'media', label: 'المرئيات' },
  { id: 'stories', label: 'القصص الدينية' },
  { id: 'library', label: 'المكتبة الإسلامية' },
];

export function Footer({ onNavigate, isRamadanLocked = false }: FooterProps) {
  const go = (id: SectionId) => {
    onNavigate(id);
    if (!(id === 'ramadan' && isRamadanLocked)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="border-t border-[#E5DCCB] dark:border-[#233242] bg-[#FAF7F0] dark:bg-[#0D151D] mt-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-md">
            <div className="flex items-center gap-2.5 mb-2">
              <MishkatLogo size={30} />
              <span className="font-amiri text-xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A]">
                مشكاة
              </span>
            </div>
            <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] leading-relaxed">
              منصة إسلامية موسوعية هادئة للقراءة والتدبر والذكر ومتابعة الحفظ والعلم النافع.
            </p>
          </div>

          <nav aria-label="روابط التذييل" className="flex flex-wrap gap-x-5 gap-y-2.5">
            {FOOTER_LINKS.map((link) => {
              const locked = link.id === 'ramadan' && isRamadanLocked;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => go(link.id)}
                  className={`text-sm inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                    locked
                      ? 'text-[#8C7A4D] dark:text-[#C5B078] opacity-85 hover:opacity-100'
                      : 'text-[#57635C] dark:text-[#9AA7B4] hover:text-[#0D4A3A] dark:hover:text-[#D4AF5A]'
                  }`}
                >
                  {locked && <Lock className="w-3 h-3 text-[#B8922E] dark:text-[#D4AF37]" />}
                  <span>{link.label}</span>
                  {locked && (
                    <span className="px-1.5 py-0.5 rounded bg-[#D4AF37]/18 text-[10px] leading-none font-bold text-[#7A5D14] dark:text-[#E5C57B]">
                      قريباً
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-8 pt-5 border-t border-[#E5DCCB] dark:border-[#1E2B39] text-center text-xs text-[#6B726D] dark:text-[#8E9AA6]">
          جميع الحقوق محفوظة · مشكاة للمعرفة الإسلامية
        </div>
      </div>
    </footer>
  );
}
