import { useEffect, useState } from 'react';
import { MoonStar } from 'lucide-react';
import { getRamadanCountdown } from '../utils/ramadan';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function RamadanCountdownBar() {
  const [countdown, setCountdown] = useState(() => getRamadanCountdown(new Date()));

  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(getRamadanCountdown(new Date()));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const units = [
    { key: 'days', value: String(countdown.days), label: 'يوم' },
    { key: 'hours', value: pad2(countdown.hours), label: 'ساعة' },
    { key: 'minutes', value: pad2(countdown.minutes), label: 'دقيقة' },
    { key: 'seconds', value: pad2(countdown.seconds), label: 'ثانية' },
  ];

  return (
    <section
      data-ramadan-countdown
      role="region"
      aria-label="العداد التنازلي لشهر رمضان المبارك"
      aria-live="off"
      className="sticky top-16 z-30 border-b border-[#D4AF5A]/45 bg-[#0D4A3A] dark:bg-[#0F241F] text-[#FAF7F0] shadow-sm"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
        {/* Title & Hijri / Gregorian target */}
        <div className="flex items-center justify-center sm:justify-start gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A]/45 flex items-center justify-center text-[#D4AF5A] shrink-0">
            <MoonStar className="w-4 h-4" strokeWidth={1.8} />
          </div>
          <div className="min-w-0 text-right">
            <div className="font-amiri text-base sm:text-lg font-bold leading-tight text-[#FAF7F0] truncate">
              {countdown.isRamadan
                ? `رمضان مبارك · اليوم ${countdown.ramadanDay} من رمضان ${countdown.hijriYearLabel} هـ`
                : `العدّ التنازلي لشهر رمضان ${countdown.hijriYearLabel} هـ`}
            </div>
            <div className="text-[11px] text-[#DCE7E2] leading-tight truncate">
              {countdown.isRamadan
                ? `متبقي على عيد الفطر المبارك · ${countdown.gregorianTargetLabel}`
                : `بداية الشهر الفضيل فلكيًا · ${countdown.gregorianTargetLabel}`}
            </div>
          </div>
        </div>

        {/* Live countdown digits */}
        <div className="grid grid-cols-4 gap-2 sm:flex sm:items-center sm:gap-2 shrink-0">
          {units.map((u) => (
            <div
              key={u.key}
              className="min-w-[54px] sm:min-w-[60px] px-2 py-1 rounded-md bg-[#083529]/80 dark:bg-[#0B1815]/90 border border-[#D4AF5A]/30 text-center"
            >
              <div className="text-sm sm:text-base font-bold text-[#F3D999] leading-none tabular-nums">
                {u.value}
              </div>
              <div className="text-[10px] text-[#DCE7E2] leading-none mt-1">
                {u.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
