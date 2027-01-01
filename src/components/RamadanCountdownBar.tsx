import { useEffect, useState } from 'react';
import { MoonStar } from 'lucide-react';
import { getRamadanCountdown } from '../utils/ramadan';

export function RamadanCountdownBar() {
  const [state, setState] = useState(() => getRamadanCountdown(new Date()));

  useEffect(() => {
    const id = setInterval(() => {
      setState(getRamadanCountdown(new Date()));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const units = [
    { label: 'يوم', value: state.days },
    { label: 'ساعة', value: state.hours },
    { label: 'دقيقة', value: state.minutes },
    { label: 'ثانية', value: state.seconds },
  ];

  return (
    <section
      aria-label="العداد التنازلي لشهر رمضان المبارك"
      className="w-full bg-[#0D4A3A] dark:bg-[#0D2620] text-[#FAF7F0] border-b border-[#0A3B2E] dark:border-[#1B3A32]"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-8 w-8 rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A]/40 flex items-center justify-center shrink-0">
            <MoonStar className="w-4 h-4 text-[#E5C57B]" strokeWidth={1.7} />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="font-serif text-sm sm:text-base font-bold text-[#FAF7F0] truncate">
              {state.title}
            </div>
            <div className="text-[11px] text-[#CFE0D8] truncate mt-0.5">{state.subtitle}</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 self-end sm:self-center" dir="ltr">
          {units.map((u) => (
            <div
              key={u.label}
              className="rounded-md bg-[#083529] dark:bg-[#091A16] border border-[#D4AF5A]/25 px-2.5 py-1 text-center min-w-[46px]"
            >
              <div className="text-sm font-bold text-[#E5C57B] tabular-nums leading-none">
                {String(u.value).padStart(2, '0')}
              </div>
              <div className="text-[10px] text-[#CFE0D8] mt-0.5 leading-none">{u.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
