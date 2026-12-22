import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { SectionId } from '../types';
import { MishkatLogo } from './MishkatLogo';

interface NavbarProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
  onOpenSearch: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const PRIMARY_NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'quran', label: 'المصحف' },
  { id: 'adhkar', label: 'الأذكار' },
  { id: 'duas', label: 'الأدعية' },
  { id: 'radio', label: 'الإذاعة' },
  { id: 'khatmah', label: 'حفظي' },
  { id: 'oasis', label: 'الواحة' },
];

const MORE_NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'cards', label: 'البطاقات والتهنئة' },
  { id: 'media', label: 'المرئيات والدروس' },
  { id: 'stories', label: 'القصص الدينية' },
  { id: 'library', label: 'المكتبة الإسلامية' },
];

const ALL_MOBILE_ITEMS: { id: SectionId; label: string }[] = [
  ...PRIMARY_NAV_ITEMS,
  { id: 'cards', label: 'البطاقات' },
  { id: 'media', label: 'المرئيات' },
  { id: 'stories', label: 'القصص' },
  { id: 'library', label: 'المكتبة' },
];

export function Navbar({
  activeSection,
  onNavigate,
  onOpenSearch,
  theme,
  onToggleTheme,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleSelect = (id: SectionId) => {
    onNavigate(id);
    setMobileOpen(false);
    setMoreOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isMoreActive = MORE_NAV_ITEMS.some((i) => i.id === activeSection);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2D8C5] dark:border-[#233242] bg-[#FAF7F0]/95 dark:bg-[#0B1219]/95 backdrop-blur-md">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Brand mark + wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D4A3A] dark:focus-visible:ring-[#D4AF5A] rounded-md"
          aria-label="العودة إلى الرئيسية — مشكاة"
        >
          <MishkatLogo className="w-8 h-8 shrink-0" />
          <span className="font-amiri text-2xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A]">
            مشكاة
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="التنقل الرئيسي" className="hidden lg:flex items-center gap-5 xl:gap-6">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D4A3A] dark:focus-visible:ring-[#D4AF5A] rounded ${
                  active
                    ? 'text-[#0D4A3A] dark:text-[#D4AF5A]'
                    : 'text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4]'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#0D4A3A] dark:bg-[#D4AF5A]" />
                )}
              </button>
            );
          })}

          {/* Compact More dropdown */}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              onClick={() => setMoreOpen((p) => !p)}
              aria-expanded={moreOpen}
              className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D4A3A] dark:focus-visible:ring-[#D4AF5A] ${
                isMoreActive
                  ? 'text-[#0D4A3A] dark:text-[#D4AF5A]'
                  : 'text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4]'
              }`}
            >
              <span>المزيد</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
              {isMoreActive && (
                <span className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#0D4A3A] dark:bg-[#D4AF5A]" />
              )}
            </button>

            {moreOpen && (
              <div
                role="menu"
                className="absolute left-0 mt-3 w-48 rounded-xl border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] shadow-lg py-1.5 z-50"
              >
                {MORE_NAV_ITEMS.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelect(item.id)}
                      className={`w-full text-right px-4 py-2.5 text-sm transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E8F0EC] dark:bg-[#122923] text-[#0D4A3A] dark:text-[#3AA37E] font-medium'
                          : 'text-[#17201C] dark:text-[#F1EDE4] hover:bg-[#FAF7F0] dark:hover:bg-[#1A2734]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Essential actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="h-10 w-10 inline-flex items-center justify-center rounded-md border border-[#E2D8C5] dark:border-[#233242] text-[#17201C] dark:text-[#F1EDE4] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D4A3A] dark:focus-visible:ring-[#D4AF5A]"
            aria-label="بحث شامل في المنصة"
            title="بحث شامل"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="h-10 w-10 inline-flex items-center justify-center rounded-md border border-[#E2D8C5] dark:border-[#233242] text-[#17201C] dark:text-[#F1EDE4] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D4A3A] dark:focus-visible:ring-[#D4AF5A]"
            aria-label={theme === 'dark' ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
            title={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-[#D4AF5A]" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-md border border-[#E2D8C5] dark:border-[#233242] text-[#17201C] dark:text-[#F1EDE4] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] cursor-pointer"
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <nav
          aria-label="قائمة الجوال"
          className="lg:hidden border-t border-[#E2D8C5] dark:border-[#233242] bg-[#FAF7F0] dark:bg-[#0B1219] px-4 py-3 grid grid-cols-2 gap-1.5"
        >
          {ALL_MOBILE_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`text-right px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E8F0EC] dark:bg-[#122923] text-[#0D4A3A] dark:text-[#3AA37E]'
                    : 'text-[#17201C] dark:text-[#F1EDE4] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
