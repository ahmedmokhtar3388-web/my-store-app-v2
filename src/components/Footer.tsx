import { SectionId } from '../types';
import { MishkatLogo } from './MishkatLogo';

interface FooterProps {
  onNavigate: (section: SectionId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const links: { id: SectionId; label: string }[] = [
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

  return (
    <footer className="mt-16 border-t border-[#E2D8C5] dark:border-[#233242] bg-[#F2ECE0]/60 dark:bg-[#0D1620]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2.5">
            <MishkatLogo className="w-7 h-7" />
            <span className="font-amiri text-2xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A]">
              مشكاة
            </span>
          </div>
          <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] max-w-md leading-relaxed">
            منصة إسلامية موسوعية هادئة للقراءة والتدبر والذكر ومتابعة الحفظ والعلم النافع.
          </p>
        </div>

        <nav aria-label="روابط التذييل" className="flex flex-wrap gap-x-6 gap-y-2.5 max-w-xl">
          {links.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                onNavigate(l.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-sm text-[#57635C] dark:text-[#9AA7B4] hover:text-[#0D4A3A] dark:hover:text-[#D4AF5A] transition-colors whitespace-nowrap cursor-pointer"
            >
              {l.label}
            </button>
          ))}
        </nav>
      </div>
      <div className="border-t border-[#E2D8C5]/70 dark:border-[#233242] py-4 px-4 text-center text-xs text-[#57635C] dark:text-[#9AA7B4]">
        جميع الحقوق محفوظة · مشكاة للمعرفة الإسلامية
      </div>
    </footer>
  );
}
