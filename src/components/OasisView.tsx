import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { ALLAH_NAMES, QUIZ_QUESTIONS, TASBEEH_PRESETS } from '../data/oasisData';
import { normalizeArabic } from '../utils/search';

interface OasisViewProps {
  tasbeehStats: { total: number; daily: number; dailyDate: string };
  onIncrementTasbeeh: (delta?: number) => void;
  quizBestScore: number;
  onRecordQuizScore: (score: number) => void;
}

const QUIZ_CATEGORIES = ['الكل', 'قرآن', 'أنبياء', 'سيرة', 'أذكار وفقه'] as const;

export function OasisView({
  tasbeehStats,
  onIncrementTasbeeh,
  quizBestScore,
  onRecordQuizScore,
}: OasisViewProps) {
  const [tab, setTab] = useState<'tasbeeh' | 'quiz' | 'names'>('tasbeeh');

  // Tasbeeh State
  const [selectedPresetId, setSelectedPresetId] = useState(TASBEEH_PRESETS[0].id);
  const [customPhrase, setCustomPhrase] = useState('');
  const [sessionCount, setSessionCount] = useState(0);
  const [target, setTarget] = useState(TASBEEH_PRESETS[0].target);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Quiz State
  const [quizCategory, setQuizCategory] = useState<(typeof QUIZ_CATEGORIES)[number]>('الكل');
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // 99 Names State
  const [namesSearch, setNamesSearch] = useState('');
  const [spotlightIndex, setSpotlightIndex] = useState(() => {
    const day = new Date().getDate();
    return day % ALLAH_NAMES.length;
  });

  const currentPreset = TASBEEH_PRESETS.find((p) => p.id === selectedPresetId) ?? TASBEEH_PRESETS[0];
  const activePhrase = customPhrase.trim() || currentPreset.label;
  const ringRadius = 92;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringPct = target > 0 ? Math.min(1, sessionCount / target) : 0;
  const ringOffset = ringCirc - ringPct * ringCirc;

  const playGentleChime = (isGoal: boolean) => {
    if (!soundEnabled) return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isGoal ? 528 : 396, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (isGoal ? 0.45 : 0.12));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (isGoal ? 0.48 : 0.15));
    } catch {
      // AudioContext may be restricted
    }
  };

  const sessionCountRef = useRef(0);
  sessionCountRef.current = sessionCount;

  const handleTapTasbeeh = () => {
    const next = sessionCountRef.current + 1;
    sessionCountRef.current = next;
    setSessionCount(next);
    onIncrementTasbeeh(1);
    playGentleChime(next === target);
  };

  const filteredQuestions = useMemo(() => {
    if (quizCategory === 'الكل') return QUIZ_QUESTIONS;
    return QUIZ_QUESTIONS.filter((q) => q.category === quizCategory);
  }, [quizCategory]);

  const currentQuestion = filteredQuestions[qIndex] ?? filteredQuestions[0];

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(idx);
    if (idx === currentQuestion.correctIndex) {
      const nextScore = score + 1;
      setScore(nextScore);
      setStreak((s) => s + 1);
      onRecordQuizScore(nextScore);
    } else {
      setStreak(0);
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 >= filteredQuestions.length) {
      setQuizFinished(true);
    } else {
      setQIndex((i) => i + 1);
      setSelectedOption(null);
    }
  };

  const resetQuiz = (cat?: (typeof QUIZ_CATEGORIES)[number]) => {
    if (cat) setQuizCategory(cat);
    setQIndex(0);
    setSelectedOption(null);
    setScore(0);
    setStreak(0);
    setQuizFinished(false);
  };

  const filteredNames = useMemo(() => {
    const q = normalizeArabic(namesSearch);
    if (!q) return ALLAH_NAMES;
    return ALLAH_NAMES.filter(
      (n) => normalizeArabic(n.name).includes(q) || normalizeArabic(n.meaning).includes(q) || String(n.number) === q
    );
  }, [namesSearch]);

  const spotlight = ALLAH_NAMES[spotlightIndex] ?? ALLAH_NAMES[0];

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-6">
        <div>
          <div className="text-xs font-medium text-[#A67C32] dark:text-[#D4AF5A] mb-1">
            تفاعل يومي نافع وممتع
          </div>
          <h1 className="font-amiri text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            واحة الإيمان التفاعلية
          </h1>
          <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-1">
            سبّح بالمسبحة الإلكترونية، واختبر معلوماتك الإسلامية، وتدبّر في أسماء الله الحسنى
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F2ECE0] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-lg w-fit">
          {[
            { id: 'tasbeeh', label: 'المسبحة' },
            { id: 'quiz', label: 'مسابقة المعرفة' },
            { id: 'names', label: 'أسماء الله الحسنى' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-[#FFFFFF] dark:bg-[#1D2B38] text-[#0D4A3A] dark:text-[#D4AF5A] shadow-sm'
                  : 'text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Free Electronic Tasbeeh */}
      {tab === 'tasbeeh' && (
        <section className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-2xl p-6 sm:p-10 flex flex-col items-center text-center space-y-6">
            <div className="space-y-1">
              <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A]">الذكر الحالي</div>
              <h2 className="font-amiri text-3xl sm:text-4xl font-bold text-[#0D4A3A] dark:text-[#F1EDE4] leading-snug">
                {activePhrase}
              </h2>
            </div>

            {/* Large Tactile Counter Pad */}
            <button
              type="button"
              onClick={handleTapTasbeeh}
              aria-label={`تسبيح: ${activePhrase}، العدد الحالي ${sessionCount}`}
              className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full bg-[#FAF7F0] dark:bg-[#0B1219] border border-[#E2D8C5] dark:border-[#233242] flex items-center justify-center active:scale-[0.97] transition-transform cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D4A3A] dark:focus-visible:ring-[#D4AF5A]"
            >
              <svg viewBox="0 0 216 216" className="absolute inset-0 w-full h-full -rotate-90" aria-hidden="true">
                <circle
                  cx="108"
                  cy="108"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="8"
                  className="stroke-[#E9E2D4] dark:stroke-[#1E2B38]"
                />
                <circle
                  cx="108"
                  cy="108"
                  r={ringRadius}
                  fill="none"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  className="stroke-[#0D4A3A] dark:stroke-[#D4AF5A] transition-all duration-200"
                />
              </svg>
              <div className="relative flex flex-col items-center">
                <span className="text-5xl sm:text-6xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A] tabular-nums">
                  {sessionCount}
                </span>
                <span className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-1 tabular-nums">
                  الهدف: {target} · اضغط للتسبيح
                </span>
              </div>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setSessionCount(0)}
                className="h-10 px-4 rounded-md border border-[#E2D8C5] dark:border-[#233242] text-xs font-medium text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>تصفير الجلسة</span>
              </button>
              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                className="h-10 px-4 rounded-md border border-[#E2D8C5] dark:border-[#233242] text-xs font-medium text-[#17201C] dark:text-[#F1EDE4] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {soundEnabled ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#0D4A3A] dark:text-[#D4AF5A]" />
                    <span>نغمة هادئة مفعّلة</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-[#57635C] dark:text-[#9AA7B4]" />
                    <span>تفعيل صوت لطيف</span>
                  </>
                )}
              </button>
            </div>

            <div className="w-full pt-5 border-t border-[#E2D8C5] dark:border-[#233242] grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-[#57635C] dark:text-[#9AA7B4]">تسبيح اليوم</div>
                <div className="text-2xl font-bold text-[#17201C] dark:text-[#F1EDE4] tabular-nums mt-0.5">
                  {tasbeehStats.daily}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#57635C] dark:text-[#9AA7B4]">إجمالي التسبيحات</div>
                <div className="text-2xl font-bold text-[#A67C32] dark:text-[#D4AF5A] tabular-nums mt-0.5">
                  {tasbeehStats.total}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-2xl p-6 space-y-5">
            <h3 className="font-amiri text-2xl font-bold text-[#17201C] dark:text-[#F1EDE4] border-b border-[#E2D8C5] dark:border-[#233242] pb-3">
              اختر الذكر أو اكتب ذكرك
            </h3>

            <div className="space-y-2">
              {TASBEEH_PRESETS.map((p) => {
                const active = !customPhrase.trim() && selectedPresetId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedPresetId(p.id);
                      setCustomPhrase('');
                      setTarget(p.target);
                      setSessionCount(0);
                    }}
                    className={`w-full text-right px-4 py-3 rounded-lg border flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E8F0EC] dark:bg-[#122923] border-[#0D4A3A] dark:border-[#3AA37E] text-[#0D4A3A] dark:text-[#FAF7F0]'
                        : 'bg-[#FAF7F0] dark:bg-[#0B1219] border-[#E2D8C5] dark:border-[#233242] text-[#17201C] dark:text-[#F1EDE4] hover:border-[#0D4A3A]'
                    }`}
                  >
                    <span className="font-amiri text-lg">{p.label}</span>
                    <span className="text-xs text-[#A67C32] dark:text-[#D4AF5A] tabular-nums shrink-0">
                      {p.target}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#E2D8C5] dark:border-[#233242] space-y-3">
              <label htmlFor="custom-dhikr" className="block text-xs text-[#57635C] dark:text-[#9AA7B4]">
                أو اكتب ذكرًا مخصصًا:
              </label>
              <input
                id="custom-dhikr"
                type="text"
                value={customPhrase}
                onChange={(e) => setCustomPhrase(e.target.value)}
                placeholder="مثال: رب اغفر لي وتب علي..."
                className="w-full h-10 px-3.5 rounded-lg border border-[#E2D8C5] dark:border-[#233242] bg-[#FAF7F0] dark:bg-[#0B1219] text-sm text-[#17201C] dark:text-[#F1EDE4] focus:outline-none focus:border-[#0D4A3A]"
              />
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#57635C] dark:text-[#9AA7B4]">الهدف:</span>
                {[33, 50, 100, 1000].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setTarget(num)}
                    className={`px-3 py-1 rounded-md text-xs tabular-nums border cursor-pointer ${
                      target === num
                        ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] border-[#0D4A3A] dark:border-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
                        : 'border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tab 2: Islamic Knowledge Quiz */}
      {tab === 'quiz' && (
        <section className="max-w-3xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {QUIZ_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => resetQuiz(cat)}
                  className={`px-3.5 py-2 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    quizCategory === cat
                      ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] border-[#0D4A3A] dark:border-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
                      : 'bg-[#FFFFFF] dark:bg-[#131D27] border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 text-xs text-[#57635C] dark:text-[#9AA7B4] tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#A67C32] dark:text-[#D4AF5A]">
                <Trophy className="w-4 h-4" />
                أفضل نتيجة: {quizBestScore}
              </span>
              <span>·</span>
              <span>السلسلة: {streak}</span>
            </div>
          </div>

          {quizFinished ? (
            <div className="bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-2xl p-8 sm:p-12 text-center space-y-5">
              <Trophy className="w-12 h-12 mx-auto text-[#A67C32] dark:text-[#D4AF5A]" strokeWidth={1.5} />
              <h2 className="font-amiri text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
                أتممت الجولة بنجاح
              </h2>
              <p className="text-lg text-[#0D4A3A] dark:text-[#D4AF5A] font-bold tabular-nums">
                نتيجتك: {score} من {filteredQuestions.length}
              </p>
              <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] max-w-md mx-auto">
                كل معلومة دينية تتعلمها وتتدبرها نور يزداد به قلبك ويزداد به عملك.
              </p>
              <button
                type="button"
                onClick={() => resetQuiz()}
                className="px-6 py-3 rounded-lg bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>إعادة الجولة</span>
              </button>
            </div>
          ) : (
            currentQuestion && (
              <div className="bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between text-xs text-[#A67C32] dark:text-[#D4AF5A] tabular-nums">
                  <span>{currentQuestion.category}</span>
                  <span>
                    سؤال {qIndex + 1} من {filteredQuestions.length} · النقاط: {score}
                  </span>
                </div>

                <h2 className="font-amiri text-2xl sm:text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4] leading-[1.6]">
                  {currentQuestion.question}
                </h2>

                <div className="grid sm:grid-cols-2 gap-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const isPicked = selectedOption === idx;
                    const isCorrect = idx === currentQuestion.correctIndex;
                    const revealed = selectedOption !== null;
                    let cls =
                      'bg-[#FAF7F0] dark:bg-[#0B1219] border-[#E2D8C5] dark:border-[#233242] text-[#17201C] dark:text-[#F1EDE4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A]';
                    if (revealed && isCorrect) {
                      cls = 'bg-[#E8F0EC] dark:bg-[#122923] border-[#0D4A3A] dark:border-[#3AA37E] text-[#0D4A3A] dark:text-[#FAF7F0]';
                    } else if (revealed && isPicked && !isCorrect) {
                      cls = 'bg-[#FDECEC] dark:bg-[#2E1616] border-[#9A3412] dark:border-[#F87171] text-[#9A3412] dark:text-[#FCA5A5]';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={revealed}
                        onClick={() => handleSelectOption(idx)}
                        className={`text-right p-4 rounded-xl border text-sm font-medium flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>{opt}</span>
                        {revealed && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                        {revealed && isPicked && !isCorrect && <XCircle className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div className="pt-4 border-t border-[#E2D8C5] dark:border-[#233242] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-sm text-[#57635C] dark:text-[#D7DCE2] leading-relaxed">
                      <strong className="text-[#0D4A3A] dark:text-[#D4AF5A]">الفائدة: </strong>
                      {currentQuestion.explanation}
                    </p>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="px-5 py-2.5 rounded-lg bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219] text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {qIndex + 1 >= filteredQuestions.length ? 'عرض النتيجة' : 'السؤال التالي'}
                    </button>
                  </div>
                )}
              </div>
            )
          )}
        </section>
      )}

      {/* Tab 3: 99 Names of Allah */}
      {tab === 'names' && (
        <section className="space-y-6">
          {/* Spotlight Card */}
          <div className="bg-[#0D4A3A] dark:bg-[#102620] text-[#FAF7F0] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-[#0A3B2E] dark:border-[#21453A]">
            <div className="space-y-2">
              <div className="text-xs text-[#E5D7B8] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF5A]" />
                <span>اسم للتأمل والتدبر · {spotlight.number} من 99</span>
              </div>
              <div className="font-amiri text-5xl font-bold text-[#D4AF5A]">{spotlight.name}</div>
              <p className="text-sm sm:text-base text-[#DCE7E2] max-w-xl leading-relaxed">
                {spotlight.meaning}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSpotlightIndex((i) => (i + 1) % ALLAH_NAMES.length)}
              className="px-5 py-2.5 rounded-lg bg-[#FAF7F0]/10 border border-[#D4AF5A]/50 text-sm text-[#FAF7F0] hover:bg-[#D4AF5A]/20 whitespace-nowrap shrink-0 cursor-pointer"
            >
              اسم آخر للتأمل
            </button>
          </div>

          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-[#57635C] dark:text-[#9AA7B4] absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={namesSearch}
              onChange={(e) => setNamesSearch(e.target.value)}
              placeholder="ابحث في أسماء الله الحسنى أو معانيها..."
              className="w-full h-11 pr-10 pl-4 rounded-lg bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] text-sm text-[#17201C] dark:text-[#F1EDE4] focus:outline-none focus:border-[#0D4A3A] dark:focus:border-[#D4AF5A]"
              aria-label="بحث في أسماء الله الحسنى"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredNames.map((n) => (
              <button
                key={n.number}
                type="button"
                onClick={() => {
                  setSpotlightIndex(n.number - 1);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-right p-5 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] rounded-xl space-y-2 transition-colors cursor-pointer"
              >
                <div className="text-[11px] text-[#A67C32] dark:text-[#D4AF5A] tabular-nums">
                  {n.number}
                </div>
                <div className="font-amiri text-2xl sm:text-3xl font-bold text-[#0D4A3A] dark:text-[#F1EDE4]">
                  {n.name}
                </div>
                <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] leading-relaxed">
                  {n.meaning}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
