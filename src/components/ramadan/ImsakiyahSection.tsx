import { useMemo } from 'react';
import { CalendarDays, LocateFixed, Loader2, MapPin } from 'lucide-react';
import { RAMADAN_CITIES } from '../../data/ramadanData';
import { ImsakiyahDayRow, RamadanCityOption } from '../../utils/ramadanHub';
import { formatTimeArabic12 } from '../../utils/prayerTimes';

interface ImsakiyahSectionProps {
  selectedCityId: string;
  customLocationLabel: string | null;
  onSelectCity: (cityId: string) => void;
  onDetectLocation: () => void;
  locating: boolean;
  locationError: string | null;
  rows: ImsakiyahDayRow[];
  loading: boolean;
  usingFallback: boolean;
}

export function ImsakiyahSection({
  selectedCityId,
  customLocationLabel,
  onSelectCity,
  onDetectLocation,
  locating,
  locationError,
  rows,
  loading,
  usingFallback,
}: ImsakiyahSectionProps) {
  const groupedCities = useMemo(() => {
    const map = new Map<string, RamadanCityOption[]>();
    for (const c of RAMADAN_CITIES) {
      const existing = map.get(c.country) ?? [];
      existing.push(c);
      map.set(c.country, existing);
    }
    return Array.from(map.entries());
  }, []);

  const todayRow = useMemo(() => rows.find((r) => r.isToday) ?? rows[0] ?? null, [rows]);

  return (
    <section aria-labelledby="imsakiyah-heading" className="space-y-5">
      {/* Location controls card */}
      <div className="rounded-2xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#111B24] p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="imsakiyah-heading"
              className="font-amiri text-2xl font-bold text-[#0D4A3A] dark:text-[#E5C57B] flex items-center gap-2"
            >
              <CalendarDays className="w-5 h-5 text-[#D4AF37]" />
              <span>إمساكية شهر رمضان المبارك (1448 هـ)</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#57635C] dark:text-[#9AA7B4]">
              اختر دولتك ومدينتك أو حدّد موقعك تلقائيًا لعرض مواقيت الإمساك والإفطار طوال الشهر.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <label className="relative flex-1 sm:w-60">
              <span className="sr-only">اختيار الدولة والمدينة</span>
              <MapPin className="w-4 h-4 text-[#0D4A3A] dark:text-[#D4AF37] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              <select
                value={customLocationLabel ? '__custom__' : selectedCityId}
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    onSelectCity(e.target.value);
                  }
                }}
                aria-label="اختيار الدولة والمدينة"
                className="w-full h-11 pr-9 pl-3 rounded-xl border border-[#DCD2BF] dark:border-[#2A3B4D] bg-[#FAF7F0] dark:bg-[#0B1219] text-sm font-medium text-[#17201C] dark:text-[#F1EDE4] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/60 cursor-pointer"
              >
                {customLocationLabel && (
                  <option value="__custom__">{customLocationLabel} (موقعي الحالي)</option>
                )}
                {groupedCities.map(([country, cities]) => (
                  <optgroup key={country} label={country}>
                    {cities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.country} — {c.city}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={onDetectLocation}
              disabled={locating}
              className="h-11 px-4 rounded-xl bg-[#0D4A3A] hover:bg-[#0A3B2E] dark:bg-[#D4AF37] dark:hover:bg-[#E0BE52] text-[#FAF7F0] dark:text-[#0B1219] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              {locating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LocateFixed className="w-4 h-4" />
              )}
              <span>{locating ? 'جارٍ التحديد…' : 'موقعي تلقائيًا'}</span>
            </button>
          </div>
        </div>

        {locationError && (
          <p className="mt-3 text-xs text-[#9B3B2B] dark:text-[#F2A69A] bg-[#FDF2F0] dark:bg-[#2A1715] border border-[#F0CFC9] dark:border-[#5C2B26] rounded-lg px-3 py-2">
            {locationError}
          </p>
        )}

        {usingFallback && (
          <p className="mt-3 text-xs text-[#705514] dark:text-[#E5C57B] bg-[#FAF4E4] dark:bg-[#1E1A0E] border border-[#E5D5AE] dark:border-[#4B3D1A] rounded-lg px-3 py-2">
            تعذر الاتصال بخادم المواقيت حاليًا؛ تُعرض أوقات محسوبة فلكيًا تقريبية حسب إحداثيات المدينة.
          </p>
        )}
      </div>

      {/* Today's highlight summary grid */}
      {todayRow && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
          {[
            { label: 'الإمساك', value: todayRow.imsak, highlight: false },
            { label: 'الفجر', value: todayRow.fajr, highlight: true },
            { label: 'الظهر', value: todayRow.dhuhr, highlight: false },
            { label: 'العصر', value: todayRow.asr, highlight: false },
            { label: 'المغرب (الإفطار)', value: todayRow.maghrib, highlight: true },
            { label: 'العشاء', value: todayRow.isha, highlight: false },
          ].map((item) => (
            <div
              key={item.label}
              className={`rounded-xl p-3 text-center border transition-colors ${
                item.highlight
                  ? 'border-[#D4AF37]/60 bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#142922]'
                  : 'border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#111B24] text-[#17201C] dark:text-[#F1EDE4]'
              }`}
            >
              <div
                className={`text-[11px] sm:text-xs font-medium mb-1 ${
                  item.highlight ? 'text-[#E5C57B]' : 'text-[#57635C] dark:text-[#9AA7B4]'
                }`}
              >
                {item.label}
              </div>
              <div className="text-sm sm:text-base font-bold tabular-nums">
                {formatTimeArabic12(item.value)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full 30-day scrollable table */}
      <div className="rounded-2xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#111B24] overflow-hidden shadow-xs">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-[#E5DCCB] dark:border-[#233242] bg-[#FAF7F0] dark:bg-[#0D151D]">
          <span className="text-sm font-bold text-[#0D4A3A] dark:text-[#E5C57B]">
            جدول إمساكية الشهر كاملًا ({rows.length} يومًا)
          </span>
          {loading && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#57635C] dark:text-[#9AA7B4]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D4AF37]" />
              <span>جارٍ التحديث…</span>
            </span>
          )}
        </div>

        <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
          <table className="w-full min-w-[680px] text-sm text-center border-collapse">
            <thead className="sticky top-0 z-10 bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#142520] text-xs font-semibold">
              <tr>
                <th className="py-3 px-3 whitespace-nowrap">رمضان</th>
                <th className="py-3 px-3 whitespace-nowrap">اليوم والتاريخ</th>
                <th className="py-3 px-2.5 whitespace-nowrap">الإمساك</th>
                <th className="py-3 px-2.5 whitespace-nowrap text-[#E5C57B]">الفجر</th>
                <th className="py-3 px-2.5 whitespace-nowrap">الشروق</th>
                <th className="py-3 px-2.5 whitespace-nowrap">الظهر</th>
                <th className="py-3 px-2.5 whitespace-nowrap">العصر</th>
                <th className="py-3 px-2.5 whitespace-nowrap text-[#E5C57B]">المغرب</th>
                <th className="py-3 px-2.5 whitespace-nowrap">العشاء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE6D6] dark:divide-[#1F2D3B]">
              {rows.map((row) => (
                <tr
                  key={row.ramadanDay}
                  className={
                    row.isToday
                      ? 'bg-[#D4AF37]/16 dark:bg-[#D4AF37]/18 font-bold text-[#0D4A3A] dark:text-[#F8E7B2]'
                      : 'hover:bg-[#FAF7F0] dark:hover:bg-[#16222E] text-[#1D2823] dark:text-[#E5E1D8]'
                  }
                >
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center justify-center min-w-[2.2rem] h-7 rounded-lg text-xs font-bold ${
                        row.isToday
                          ? 'bg-[#0D4A3A] text-[#E5C57B] dark:bg-[#D4AF37] dark:text-[#0B1219]'
                          : 'bg-[#F3EDE0] dark:bg-[#1A2633] text-[#0D4A3A] dark:text-[#D4AF37]'
                      }`}
                    >
                      {row.ramadanDay}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap text-right">
                    <span className="font-medium">{row.weekdayAr}</span>
                    <span className="mx-1.5 text-[#9AA09B] dark:text-[#667788]">·</span>
                    <span className="text-xs tabular-nums text-[#57635C] dark:text-[#9AA7B4]">
                      {row.gregorianDate}
                    </span>
                    {row.isToday && (
                      <span className="mr-2 inline-block px-1.5 py-0.5 rounded bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#D4AF37] dark:text-[#0B1219] text-[10px] font-bold">
                        اليوم
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-2.5 whitespace-nowrap tabular-nums">
                    {formatTimeArabic12(row.imsak)}
                  </td>
                  <td className="py-2.5 px-2.5 whitespace-nowrap tabular-nums font-semibold text-[#0D4A3A] dark:text-[#E5C57B]">
                    {formatTimeArabic12(row.fajr)}
                  </td>
                  <td className="py-2.5 px-2.5 whitespace-nowrap tabular-nums text-[#57635C] dark:text-[#9AA7B4]">
                    {formatTimeArabic12(row.sunrise)}
                  </td>
                  <td className="py-2.5 px-2.5 whitespace-nowrap tabular-nums">
                    {formatTimeArabic12(row.dhuhr)}
                  </td>
                  <td className="py-2.5 px-2.5 whitespace-nowrap tabular-nums">
                    {formatTimeArabic12(row.asr)}
                  </td>
                  <td className="py-2.5 px-2.5 whitespace-nowrap tabular-nums font-bold text-[#0D4A3A] dark:text-[#E5C57B]">
                    {formatTimeArabic12(row.maghrib)}
                  </td>
                  <td className="py-2.5 px-2.5 whitespace-nowrap tabular-nums">
                    {formatTimeArabic12(row.isha)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
