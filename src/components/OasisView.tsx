import { useMemo, useState } from 'react';
import { Award, CheckCircle2, RotateCcw, Search, Sparkles, XCircle } from 'lucide-react';
import { ALLAH_NAMES, QUIZ_QUESTIONS, TASBEEH_PHRASES } from '../data/oasisData';
import { normalizeArabic } from '../utils/search';

interface OasisViewProps {
  tasbeehStats: { total: number; daily: number; dailyDate: string };
  onIncrementTasbeeh: (delta?: number) => void;
  quizBestScore: number;
  onRecordQuizScore: (score: number) => void;
}

export function OasisView({
  tasbeehStats,
  onIncrementTasbeeh,
  quizBestScore,
  onRecordQuizScore,
}: OasisViewProps) {
  const [tab, setTab] = useState<'tasbeeh' | 'quiz' | 'names'>('tasbeeh');

  // Tasbeeh state
  const [phraseId, setPhraseId] = useState(TASBEEH_PHRASES[0].id);
  const [sessionCount, setSessionCount] = useState(0);
  const phrase = TASBEEH_PHRASES.find((p) => p.id === phraseId) ?? TASBEEH_PHRASES[0];

  // Quiz state
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Names search
  const [nameQuery, setNameQuery] = useState('');
  const filteredNames = useMemo(() => {
    const norm = normalizeArabic(nameQuery);
    if (!norm) return ALLAH_NAMES;
    return ALLAH_NAMES.filter(
      (n) => normalizeArabic(n.name).includes(norm) || normalizeArabic(n.meaning).includes(norm)
    );
  }, [nameQuery]);

  const handleTapTasbeeh = () => {
    setSessionCount((c) => c + 1);
    onIncrementTasbeeh(1);
    if (navigator.vibrate) {
      try {
        navigator.vibrate(14);
      } catch {
        // ignore
      }
    }
  };

  const currentQ = QUIZ_QUESTIONS[qIndex];
  const handleSelectOption = (idx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(idx);
    if (idx === currentQ.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 >= QUIZ_QUESTIONS.length) {
      setFinished(true);
      onRecordQuizScore(score);
    } else {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const restartQuiz = () => {
    setQIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
          الواحة الإيمانية
        </h1>
        <p className="text-sm text-[#57635C] dark:text-[#9CA3AF] mt-1">
          المسبحة الرقمية، مسابقة المعرفة الإسلامية، وأسماء الله الحسنى التسعة والتسعون
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-7">
        {[
          { id: 'tasbeeh' as const, label: 'المسبحة الرقمية' },
          { id: 'quiz' as const, label: 'اختبر معلوماتك' },
          { id: 'names' as const, label: 'أسماء الله الحسنى (99)' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
              tab === t.id
                ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
                : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E5DCCB] dark:border-[#233242] text-[#2D3A34] dark:text-[#D6D2C9]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tasbeeh Tab */}
      {tab === 'tasbeeh' && (
        <div className="max-w-2xl mx-auto rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-6 sm:p-8 text-center">
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {TASBEEH_PHRASES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPhraseId(p.id);
                  setSessionCount(0);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                  phraseId === p.id
                    ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#D4AF5A] dark:text-[#0B1219]'
                    : 'border border-[#E5DCCB] dark:border-[#263646] text-[#2D3A34] dark:text-[#D6D2C9]'
                }`}
              >
                {p.text}
              </button>
            ))}
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A] mb-6">
            {phrase.text}
          </h2>

          <button
            type="button"
            onClick={handleTapTasbeeh}
            className="mx-auto w-48 h-48 rounded-full border-4 border-[#D4AF5A]/60 bg-[#0D4A3A] dark:bg-[#14352C] text-[#FAF7F0] shadow-lg active:scale-95 transition-transform flex flex-col items-center justify-center cursor-pointer"
          >
            <span className="text-5xl font-bold tabular-nums">{sessionCount}</span>
            <span className="text-xs text-[#E5C57B] mt-2 tabular-nums">
              الهدف: {phrase.target}
            </span>
          </button>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-6 text-sm text-[#57635C] dark:text-[#9CA3AF]">
            <span>
              تسبيح اليوم: <strong className="text-[#17201C] dark:text-[#F1EDE4] tabular-nums">{tasbeehStats.daily}</strong>
            </span>
            <span>·</span>
            <span>
              المجموع الكلي: <strong className="text-[#17201C] dark:text-[#F1EDE4] tabular-nums">{tasbeehStats.total}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSessionCount(0)}
            className="mt-5 px-4 py-2 rounded-md border border-[#DDD2BE] dark:border-[#263646] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>تصفير العداد الحالي</span>
          </button>
        </div>
      )}

      {/* Quiz Tab */}
      {tab === 'quiz' && (
        <div className="max-w-2xl mx-auto rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-6 sm:p-8">
          <div className="flex items-center justify-between text-xs text-[#57635C] dark:text-[#9CA3AF] mb-5">
            <span className="inline-flex items-center gap-1">
              <Award className="w-4 h-4 text-[#A67C32] dark:text-[#D4AF5A]" />
              <span>أعلى نتيجة: {quizBestScore} / {QUIZ_QUESTIONS.length}</span>
            </span>
            {!finished && (
              <span className="tabular-nums">
                السؤال {qIndex + 1} من {QUIZ_QUESTIONS.length}
              </span>
            )}
          </div>

          {finished ? (
            <div className="text-center py-8">
              <Sparkles className="w-10 h-10 mx-auto text-[#D4AF5A] mb-3" />
              <h2 className="font-serif text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
                نتيجتك: {score} من {QUIZ_QUESTIONS.length}
              </h2>
              <p className="text-sm text-[#57635C] dark:text-[#9CA3AF] mt-2">
                أحسنت! بارك الله في علمك وزادك فهمًا ونفعًا.
              </p>
              <button
                type="button"
                onClick={restartQuiz}
                className="mt-6 px-5 py-2.5 rounded-md bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219] text-sm font-bold cursor-pointer"
              >
                إعادة المسابقة
              </button>
            </div>
          ) : (
            <div>
              <div className="text-xs font-semibold text-[#A67C32] dark:text-[#D4AF5A] mb-2">
                {currentQ.category}
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#17201C] dark:text-[#F1EDE4] mb-5">
                {currentQ.question}
              </h2>

              <div className="space-y-2.5">
                {currentQ.options.map((opt, idx) => {
                  const chosen = selectedOpt === idx;
                  const isCorrect = idx === currentQ.correctIndex;
                  let cls =
                    'border-[#E5DCCB] dark:border-[#263646] bg-[#FAF7F0] dark:bg-[#0F1720] text-[#17201C] dark:text-[#F1EDE4] hover:border-[#0D4A3A]';
                  if (selectedOpt !== null) {
                    if (isCorrect) cls = 'border-[#0D4A3A] bg-[#E8F3EE] dark:bg-[#133329] text-[#0D4A3A] dark:text-[#7CE0BA] font-semibold';
                    else if (chosen) cls = 'border-[#B91C1C] bg-[#FEE2E2] dark:bg-[#3B1818] text-[#991B1B] dark:text-[#FCA5A5]';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full px-4 py-3 rounded-lg border text-right text-sm flex items-center justify-between gap-2 cursor-pointer transition-colors ${cls}`}
                    >
                      <span>{opt}</span>
                      {selectedOpt !== null && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                      {selectedOpt !== null && chosen && !isCorrect && <XCircle className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="mt-5 pt-4 border-t border-[#EFE8DA] dark:border-[#1E2B39]">
                  <p className="text-sm text-[#4A5550] dark:text-[#B5C0CA] leading-relaxed">
                    {currentQ.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="mt-4 px-5 py-2.5 rounded-md bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#D4AF5A] dark:text-[#0B1219] text-sm font-bold cursor-pointer"
                  >
                    {qIndex + 1 >= QUIZ_QUESTIONS.length ? 'عرض النتيجة' : 'السؤال التالي'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 99 Names Tab */}
      {tab === 'names' && (
        <div>
          <div className="relative max-w-md mb-6">
            <Search className="w-4 h-4 text-[#868E89] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={nameQuery}
              onChange={(e) => setNameQuery(e.target.value)}
              placeholder="ابحث في أسماء الله الحسنى ومعانيها..."
              className="w-full pr-9 pl-3 py-2.5 rounded-md border border-[#DDD2BE] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#131D27] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {filteredNames.map((item) => (
              <div
                key={item.number}
                className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] p-4"
              >
                <div className="text-xs font-bold text-[#A67C32] dark:text-[#D4AF5A] tabular-nums">
                  {item.number}
                </div>
                <div className="font-serif text-2xl font-bold text-[#0D4A3A] dark:text-[#F1EDE4] mt-0.5">
                  {item.name}
                </div>
                <p className="text-xs text-[#57635C] dark:text-[#9CA3AF] leading-relaxed mt-1.5">
                  {item.meaning}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
