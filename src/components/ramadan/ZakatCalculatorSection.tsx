import { useMemo, useState } from 'react';
import { Calculator, Clock, HandCoins, Minus, Plus, Users } from 'lucide-react';
import { ZAKAT_CURRENCIES } from '../../data/ramadanData';
import { calculateZakatAlFitr } from '../../utils/ramadanHub';

export function ZakatCalculatorSection() {
  const [currencyId, setCurrencyId] = useState(ZAKAT_CURRENCIES[0].id);
  const [perPerson, setPerPerson] = useState<string>(String(ZAKAT_CURRENCIES[0].defaultAmount));
  const [members, setMembers] = useState<number>(4);

  const selectedCurrency = useMemo(
    () => ZAKAT_CURRENCIES.find((c) => c.id === currencyId) ?? ZAKAT_CURRENCIES[0],
    [currencyId]
  );

  const numericPerPerson = Number(perPerson);
  const total = useMemo(
    () => calculateZakatAlFitr(numericPerPerson, members),
    [numericPerPerson, members]
  );

  const handleCurrencyChange = (nextId: string) => {
    setCurrencyId(nextId);
    const nextCurr = ZAKAT_CURRENCIES.find((c) => c.id === nextId);
    if (nextCurr) {
      setPerPerson(String(nextCurr.defaultAmount));
    }
  };

  return (
    <section aria-labelledby="zakat-heading" className="grid grid-cols-1 lg:grid-cols-5 gap-5">
      {/* Calculator Form */}
      <div className="lg:col-span-3 rounded-2xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#111B24] p-5 sm:p-6 shadow-xs space-y-5">
        <div className="space-y-1">
          <h2
            id="zakat-heading"
            className="font-amiri text-2xl font-bold text-[#0D4A3A] dark:text-[#E5C57B] flex items-center gap-2"
          >
            <Calculator className="w-5 h-5 text-[#D4AF37]" />
            <span>حاسبة زكاة الفطر المبسطة</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#57635C] dark:text-[#9AA7B4]">
            أدخل قيمة زكاة الفطر المعتمدة في بلدك وعدد أفراد الأسرة لمعرفة الإجمالي فورًا.
          </p>
        </div>

        <div className="space-y-4">
          {/* Currency */}
          <div>
            <label
              htmlFor="zakat-currency"
              className="block text-xs sm:text-sm font-semibold text-[#17201C] dark:text-[#E5E1D8] mb-1.5"
            >
              العملة (بقيمة استرشادية قابلة للتعديل)
            </label>
            <select
              id="zakat-currency"
              value={currencyId}
              onChange={(e) => handleCurrencyChange(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCD2BF] dark:border-[#2A3B4D] bg-[#FAF7F0] dark:bg-[#0B1219] text-sm font-medium text-[#17201C] dark:text-[#F1EDE4] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/60 cursor-pointer"
            >
              {ZAKAT_CURRENCIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label} — استرشادي: {c.defaultAmount}
                </option>
              ))}
            </select>
          </div>

          {/* Per-person amount */}
          <div>
            <label
              htmlFor="zakat-per-person"
              className="block text-xs sm:text-sm font-semibold text-[#17201C] dark:text-[#E5E1D8] mb-1.5"
            >
              قيمة زكاة الفطر للفرد الواحد
            </label>
            <input
              id="zakat-per-person"
              type="number"
              min="0"
              step="0.5"
              inputMode="decimal"
              value={perPerson}
              onChange={(e) => setPerPerson(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCD2BF] dark:border-[#2A3B4D] bg-[#FAF7F0] dark:bg-[#0B1219] text-base font-bold tabular-nums text-[#17201C] dark:text-[#F1EDE4] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/60"
            />
            <p className="mt-1 text-[11px] text-[#6B726D] dark:text-[#8E9AA6]">
              القيمة الافتراضية استرشادية؛ يُرجى التحقق من القيمة المعلنة من دار الإفتاء في بلدك.
            </p>
          </div>

          {/* Family members stepper */}
          <div>
            <label
              htmlFor="zakat-members"
              className="block text-xs sm:text-sm font-semibold text-[#17201C] dark:text-[#E5E1D8] mb-1.5"
            >
              عدد أفراد الأسرة (شاملًا الصغير والكبير)
            </label>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="إنقاص عدد الأفراد"
                onClick={() => setMembers((m) => Math.max(1, m - 1))}
                className="h-11 w-11 rounded-xl border border-[#DCD2BF] dark:border-[#2A3B4D] bg-[#FAF7F0] dark:bg-[#0B1219] text-[#0D4A3A] dark:text-[#D4AF37] inline-flex items-center justify-center hover:border-[#D4AF37] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <div className="relative flex-1">
                <Users className="w-4 h-4 text-[#0D4A3A] dark:text-[#D4AF37] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  id="zakat-members"
                  type="number"
                  min="1"
                  max="100"
                  inputMode="numeric"
                  value={members}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setMembers(Number.isNaN(val) ? 0 : Math.max(0, Math.min(200, val)));
                  }}
                  className="w-full h-11 pr-9 pl-3 rounded-xl border border-[#DCD2BF] dark:border-[#2A3B4D] bg-[#FAF7F0] dark:bg-[#0B1219] text-center text-base font-bold tabular-nums text-[#17201C] dark:text-[#F1EDE4] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/60"
                />
              </div>
              <button
                type="button"
                aria-label="زيادة عدد الأفراد"
                onClick={() => setMembers((m) => Math.min(200, m + 1))}
                className="h-11 w-11 rounded-xl border border-[#DCD2BF] dark:border-[#2A3B4D] bg-[#FAF7F0] dark:bg-[#0B1219] text-[#0D4A3A] dark:text-[#D4AF37] inline-flex items-center justify-center hover:border-[#D4AF37] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Result Box */}
        <div className="rounded-2xl bg-gradient-to-l from-[#0D4A3A] to-[#0A362B] dark:from-[#122620] dark:to-[#0C1814] border border-[#D4AF37]/45 p-5 text-[#FAF7F0]">
          <div className="text-xs sm:text-sm text-[#E5C57B] font-medium mb-1">
            إجمالي زكاة الفطر الواجبة
          </div>
          <div className="flex flex-wrap items-baseline gap-2">
            <span
              data-testid="zakat-total"
              className="text-3xl sm:text-4xl font-bold tabular-nums text-[#FFFFFF]"
            >
              {total.toLocaleString('ar-EG', { maximumFractionDigits: 2 })}
            </span>
            <span className="text-sm sm:text-base font-semibold text-[#E5C57B]">
              {selectedCurrency.label}
            </span>
          </div>
          <p className="mt-2 text-xs text-[#DCE7E2]">
            ({Number.isFinite(numericPerPerson) && numericPerPerson > 0 ? numericPerPerson : 0} ×{' '}
            {members} {members === 1 ? 'فرد' : 'أفراد'})
          </p>
        </div>
      </div>

      {/* Timing & Recipients concise guide */}
      <div className="lg:col-span-2 space-y-4">
        <div className="rounded-2xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#111B24] p-5 shadow-xs space-y-2.5">
          <h3 className="text-base font-bold text-[#0D4A3A] dark:text-[#E5C57B] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#D4AF37]" />
            <span>وقت إخراج زكاة الفطر</span>
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm text-[#3E4B45] dark:text-[#C8D0D8] leading-relaxed list-disc pr-5">
            <li>أفضل وقت لإخراجها يوم عيد الفطر قبل الخروج إلى صلاة العيد.</li>
            <li>يجوز تعجيلها قبل العيد بيوم أو يومين، وأجاز بعض الفقهاء إخراجها من أول رمضان لمصلحة المحتاجين.</li>
            <li>لا يجوز تأخيرها إلى ما بعد صلاة العيد من غير عذر.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#111B24] p-5 shadow-xs space-y-2.5">
          <h3 className="text-base font-bold text-[#0D4A3A] dark:text-[#E5C57B] flex items-center gap-2">
            <HandCoins className="w-4 h-4 text-[#D4AF37]" />
            <span>مصارفها وحكمتها</span>
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm text-[#3E4B45] dark:text-[#C8D0D8] leading-relaxed list-disc pr-5">
            <li>تُصرف للفقراء والمساكين لإغنائهم عن السؤال يوم العيد وإدخال السرور على بيوتهم.</li>
            <li>تجب على كل مسلم يملك قوت يومه وليلته، ويُخرجها ولي الأسرة عن نفسه وعمن يعول.</li>
            <li>قال ابن عباس رضي الله عنهما: فرضها رسول الله ﷺ طُهرةً للصائم من اللغو والرفث وطُعمةً للمساكين.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
