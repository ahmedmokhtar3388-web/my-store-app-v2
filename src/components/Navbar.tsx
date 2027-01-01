import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Lock, Menu, Moon, MoonStar, Search, Sun, X } from 'lucide-react';
import { SectionId } from '../types';
import { MishkatLogo } from './MishkatLogo';

interface NavbarProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
  onOpenSearch: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  isRamadanLocked?: boolean;
}

const PRIMARY_NAV: { id: SectionId; label: string }[] = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'ramadan', label: 'رمضانيات مشكاة' },
  { id: 'quran', label: 'المصحف' },
  { id: 'adhkar', label: 'الأذكار' },
  { id: 'duas', label: 'الأدعية' },
  { id: 'radio', label: 'الإذاعة' },
  { id: 'khatmah', label: 'حفظي' },
  { id: 'oasis', label: 'الواحة' },
];

const MORE_NAV: { id: SectionId; label: string }[] = [
  { id: 'cards', label: 'البطاقات والتهنئة' },
  { id: 'media', label: 'المرئيات والدروس' },
  { id: 'stories', label: 'القصص الدينية' },
  { id: 'library', label: 'المكتبة الإسلامية' },
];

const ALL_NAV = [...PRIMARY_NAV, ...MORE_NAV];

export function Navbar({
  activeSection,
  onNavigate,
  onOpenSearch,
  theme,
  onToggleTheme,
  isRamadanLocked = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  const isMoreActive = MORE_NAV.some((item) => item.id === activeSection);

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
    if (!(id === 'ramadan' && isRamadanLocked)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DCCB] dark:border-[#233242] bg-[#FAF7F0]/95 dark:bg-[#0B1219]/95 backdrop-blur-md">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          aria-label="العودة إلى الرئيسية — مشكاة"
          className="flex items-center gap-2.5 shrink-0 cursor-pointer whitespace-nowrap"
        >
          <MishkatLogo size={32} />
          <span className="font-amiri text-2xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A]">
            مشكاة
          </span>
        </button>

        {/* Desktop Nav */}
        <nav aria-label="التنقل الرئيسي" className="hidden lg:flex items-center gap-3 xl:gap-4.5 min-w-0">
          {PRIMARY_NAV.map((item) => {
            const active = activeSection === item.id;
            const isRamadan = item.id === 'ramadan';
            if (isRamadan) {
              if (isRamadanLocked) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-label="رمضانيات مشكاة — قريباً (مغلق مؤقتاً)"
                    className="inline-flex items-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-lg text-[12px] xl:text-[13px] whitespace-nowrap shrink-0 transition-all cursor-pointer border border-dashed border-[#D4AF37]/55 bg-[#FAF4E4]/70 dark:bg-[#D4AF37]/8 text-[#6E5822] dark:text-[#D9C48A] opacity-80 hover:opacity-100 font-semibold"
                  >
                    <Lock className="w-3 h-3 shrink-0 text-[#B8922E] dark:text-[#D4AF37]" />
                    <span>{item.label}</span>
                    <span className="mr-0.5 px-1.5 py-0.5 rounded bg-[#D4AF37]/20 dark:bg-[#D4AF37]/22 text-[10px] leading-none font-bold text-[#7A5D14] dark:text-[#E8CE82]">
                      قريباً
                    </span>
                  </button>
                );
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-lg text-[13px] xl:text-sm whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                    active
                      ? 'bg-[#0D4A3A] text-[#FAF7F0] border-[#D4AF37] font-bold shadow-xs dark:bg-[#D4AF37] dark:text-[#0B1219]'
                      : 'bg-[#0D4A3A]/8 dark:bg-[#D4AF37]/12 text-[#0D4A3A] dark:text-[#E5C57B] border-[#D4AF37]/50 hover:bg-[#0D4A3A]/14 dark:hover:bg-[#D4AF37]/20 font-semibold'
                  }`}
                >
                  <MoonStar
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active ? 'text-[#E5C57B] dark:text-[#0B1219]' : 'text-[#D4AF37]'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 text-[13px] xl:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0D4A3A] dark:text-[#D4AF5A] font-bold'
                    : 'text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4] font-medium'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#0D4A3A] dark:bg-[#D4AF5A]"
                  />
                )}
              </button>
            );
          })}

          {/* More dropdown */}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              className={`relative py-1 text-sm inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isMoreActive
                  ? 'text-[#0D4A3A] dark:text-[#D4AF5A] font-bold'
                  : 'text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4] font-medium'
              }`}
            >
              <span>المزيد</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
              {isMoreActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#0D4A3A] dark:bg-[#D4AF5A]"
                />
              )}
            </button>
            {moreOpen && (
              <div
                role="menu"
                className="absolute left-0 top-full mt-3 w-48 rounded-xl border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] shadow-xl py-1.5 z-50 overflow-hidden"
              >
                {MORE_NAV.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelect(item.id)}
                      className={`w-full text-right px-4 py-2.5 text-sm transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0D4A3A]/8 dark:bg-[#D4AF5A]/12 text-[#0D4A3A] dark:text-[#D4AF5A] font-semibold'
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

        {/* Actions (exact compact icon buttons matching reference) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="بحث شامل في المنصة"
            className="h-9 w-9 rounded-lg border border-[#E2D8C5] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#131D27] text-[#17201C] dark:text-[#F1EDE4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
            className="h-9 w-9 rounded-lg border border-[#E2D8C5] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#131D27] text-[#17201C] dark:text-[#D4AF5A] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileOpen}
            className="lg:hidden h-9 w-9 rounded-lg border border-[#E2D8C5] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#131D27] text-[#17201C] dark:text-[#F1EDE4] inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5DCCB] dark:border-[#233242] bg-[#FAF7F0] dark:bg-[#0B1219] px-4 py-4">
          <div className="grid grid-cols-2 gap-2">
            {[
              ...ALL_NAV.filter((i) => i.id === 'ramadan'),
              ...ALL_NAV.filter((i) => i.id !== 'ramadan'),
            ].map((item) => {
              const active = activeSection === item.id;
              const isRamadan = item.id === 'ramadan';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer flex items-center gap-2 ${
                    isRamadan
                      ? isRamadanLocked
                        ? 'col-span-2 justify-center border border-dashed border-[#D4AF37]/60 bg-[#FAF4E4]/80 dark:bg-[#D4AF37]/10 text-[#6E5822] dark:text-[#D9C48A] opacity-85 hover:opacity-100 font-bold'
                        : active
                        ? 'col-span-2 justify-center bg-[#0D4A3A] text-[#FAF7F0] border border-[#D4AF37] font-bold dark:bg-[#D4AF37] dark:text-[#0B1219]'
                        : 'col-span-2 justify-center bg-[#0D4A3A]/10 dark:bg-[#D4AF37]/14 border border-[#D4AF37]/55 text-[#0D4A3A] dark:text-[#E5C57B] font-bold'
                      : active
                      ? 'text-right bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
                      : 'text-right bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E5DCCB] dark:border-[#233242] text-[#2D3A34] dark:text-[#E5E1D8]'
                  }`}
                >
                  {isRamadan &&
                    (isRamadanLocked ? (
                      <Lock className="w-3.5 h-3.5 shrink-0 text-[#B8922E] dark:text-[#D4AF37]" />
                    ) : (
                      <MoonStar
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-[#E5C57B] dark:text-[#0B1219]' : 'text-[#D4AF37]'
                        }`}
                      />
                    ))}
                  <span>{item.label}</span>
                  {isRamadan && isRamadanLocked && (
                    <span className="px-2 py-0.5 rounded bg-[#D4AF37]/20 dark:bg-[#D4AF37]/22 text-[10px] leading-none font-bold text-[#7A5D14] dark:text-[#E8CE82]">
                      قريباً
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
