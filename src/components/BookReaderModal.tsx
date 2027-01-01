import { useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  FileDown,
  FileText,
  Loader2,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import { Book } from '../types';
import {
  buildOfflineBookHtml,
  formatFileSize,
  getBookDownloadPath,
  getBookEmbedUrl,
  getBookPdfStreamPath,
  sanitizeDownloadFilename,
} from '../utils/library';

type ReaderTab = 'full' | 'text';
type ReaderSurface = 'embed' | 'pdf';
type PaperTheme = 'light' | 'sepia' | 'dark';

interface BookReaderModalProps {
  book: Book | null;
  onClose: () => void;
}

export function BookReaderModal({ book, onClose }: BookReaderModalProps) {
  const [tab, setTab] = useState<ReaderTab>('full');
  const [surface, setSurface] = useState<ReaderSurface>('embed');
  const [expanded, setExpanded] = useState(false);
  const [paperTheme, setPaperTheme] = useState<PaperTheme>('sepia');
  const [fontSize, setFontSize] = useState(21);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [iframeLoading, setIframeLoading] = useState(true);

  useEffect(() => {
    if (!book) return;
    setTab(getBookEmbedUrl(book) ? 'full' : 'text');
    setSurface('embed');
    setIframeLoading(true);
    setDownloadError(null);
  }, [book]);

  useEffect(() => {
    if (!book) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [book, onClose]);

  if (!book) return null;

  const embedUrl = getBookEmbedUrl(book);
  const pdfStreamUrl = getBookPdfStreamPath(book.id);
  const sizeLabel = formatFileSize(book.pdfSizeBytes);

  const handleDownloadPdf = async () => {
    setDownloadError(null);
    setDownloading(true);
    const filename = sanitizeDownloadFilename(book.title, 'pdf');
    const url = `${getBookDownloadPath(book.id)}?title=${encodeURIComponent(book.title)}`;
    try {
      const checkRes = await fetch(url, { method: 'GET' });
      if (!checkRes.ok) {
        let msg = 'تعذر تجهيز ملف الكتاب للتحميل الآن. يمكنك حفظ النسخة المقروءة بدون إنترنت بالأسفل.';
        try {
          const payload = (await checkRes.json()) as { error?: string };
          if (payload.error) msg = payload.error;
        } catch {
          // keep default message
        }
        setDownloadError(msg);
        return;
      }
      const blob = await checkRes.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    } catch {
      setDownloadError('تعذر الاتصال بالخادم لتحميل PDF حاليًا. يمكنك حفظ نسخة للقراءة بدون إنترنت.');
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadOfflineCopy = () => {
    const html = buildOfflineBookHtml(book);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = sanitizeDownloadFilename(book.title, 'html');
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const paperClasses =
    paperTheme === 'dark'
      ? 'bg-[#101923] text-[#EAE5D8]'
      : paperTheme === 'sepia'
        ? 'bg-[#F5EEDD] text-[#221F1A]'
        : 'bg-[#FFFEFA] text-[#1C2320]';

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label={`قارئ كتاب ${book.title}`}
      className="fixed inset-0 z-50 bg-[#071016]/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex flex-col rounded-xl border border-[#2A3B4C] bg-[#0F1821] text-[#FAF7F0] shadow-2xl overflow-hidden transition-all ${
          expanded ? 'w-full h-full' : 'w-full max-w-[1160px] h-[92vh]'
        }`}
      >
        {/* Top Toolbar */}
        <header className="px-4 sm:px-5 py-3 border-b border-[#223242] bg-[#0D1A18] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-lg sm:text-xl font-bold text-[#FAF7F0] truncate">
              {book.title}
            </h2>
            <p className="text-xs text-[#C7B489] truncate">
              {book.author} · {book.category}
              {sizeLabel ? ` · ${sizeLabel}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="px-3.5 py-2 rounded-md bg-[#D4AF5A] hover:bg-[#E0BE6F] text-[#0B1219] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {downloading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{downloading ? 'جارٍ التجهيز…' : 'تحميل PDF'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadOfflineCopy}
              className="px-3 py-2 rounded-md border border-[#32485B] hover:bg-white/10 text-[#E5E1D8] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              title="حفظ نسخة مقروءة تعمل بدون إنترنت"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">نسخة أوفلاين</span>
            </button>

            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              aria-label={expanded ? 'تصغير القارئ' : 'توسيع القارئ لملء الشاشة'}
              className="p-2 rounded-md border border-[#32485B] hover:bg-white/10 cursor-pointer"
            >
              {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق قارئ الكتاب"
              className="p-2 rounded-md border border-[#32485B] hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Sub-Toolbar: Mode Switch */}
        <div className="px-4 sm:px-5 py-2 border-b border-[#223242] bg-[#121E29] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="inline-flex items-center gap-1.5">
            {embedUrl && (
              <button
                type="button"
                onClick={() => {
                  setTab('full');
                  setIframeLoading(true);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  tab === 'full'
                    ? 'bg-[#0D4A3A] text-[#FAF7F0] border border-[#3AA37E]/50'
                    : 'text-[#CBD5E1] hover:bg-white/5'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>الكتاب الكامل</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setTab('text')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                tab === 'text'
                  ? 'bg-[#0D4A3A] text-[#FAF7F0] border border-[#3AA37E]/50'
                  : 'text-[#CBD5E1] hover:bg-white/5'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>وضع القراءة النصية</span>
            </button>
          </div>

          {tab === 'full' && embedUrl && (
            <div className="inline-flex items-center gap-1 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setSurface('embed');
                  setIframeLoading(true);
                }}
                className={`px-2.5 py-1 rounded cursor-pointer ${
                  surface === 'embed'
                    ? 'bg-[#D4AF5A]/20 text-[#E6C574] font-semibold'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                متصفّح الصفحات
              </button>
              <button
                type="button"
                onClick={() => {
                  setSurface('pdf');
                  setIframeLoading(true);
                }}
                className={`px-2.5 py-1 rounded cursor-pointer ${
                  surface === 'pdf'
                    ? 'bg-[#D4AF5A]/20 text-[#E6C574] font-semibold'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                عارض PDF مباشر
              </button>
            </div>
          )}

          {tab === 'text' && (
            <div className="inline-flex items-center gap-2">
              <div className="inline-flex items-center border border-[#2F4152] rounded overflow-hidden">
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.max(16, s - 2))}
                  aria-label="تصغير الخط"
                  className="p-1.5 hover:bg-white/10 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-xs tabular-nums">{fontSize}</span>
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.min(30, s + 2))}
                  aria-label="تكبير الخط"
                  className="p-1.5 hover:bg-white/10 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="inline-flex items-center gap-1">
                {([
                  { id: 'light', label: 'أبيض', cls: 'bg-[#FFFEFA] text-[#17201C]' },
                  { id: 'sepia', label: 'دافئ', cls: 'bg-[#F5EEDD] text-[#221F1A]' },
                  { id: 'dark', label: 'ليلي', cls: 'bg-[#101923] text-[#FAF7F0] border border-[#32485B]' },
                ] as const).map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setPaperTheme(pt.id)}
                    className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${pt.cls} ${
                      paperTheme === pt.id ? 'ring-2 ring-[#D4AF5A]' : 'opacity-80'
                    }`}
                  >
                    {pt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Download feedback banner */}
        {downloadError && (
          <div
            role="alert"
            className="px-5 py-2.5 bg-[#4C1D1D] border-b border-[#7F1D1D] text-xs text-[#FEE2E2] flex items-center justify-between gap-3 shrink-0"
          >
            <span>{downloadError}</span>
            <button
              type="button"
              onClick={() => setDownloadError(null)}
              aria-label="إغلاق التنبيه"
              className="p-1 hover:bg-white/10 rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Reader Body */}
        <div className="relative flex-1 overflow-hidden bg-[#18232E]">
          {tab === 'full' && embedUrl ? (
            <>
              {iframeLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#121D27] text-[#E5E1D8] z-10 pointer-events-none">
                  <Loader2 className="w-7 h-7 animate-spin text-[#D4AF5A]" />
                  <p className="text-sm font-medium">جارٍ فتح صفحات الكتاب داخل مشكاة…</p>
                </div>
              )}
              <iframe
                key={`${book.id}-${surface}`}
                title={book.title}
                src={surface === 'embed' ? embedUrl : pdfStreamUrl}
                onLoad={() => setIframeLoading(false)}
                allowFullScreen
                className="w-full h-full border-0 bg-[#1B2632]"
              />
            </>
          ) : (
            <div className={`h-full overflow-y-auto px-5 sm:px-10 py-8 transition-colors ${paperClasses}`}>
              <div className="max-w-[760px] mx-auto space-y-6">
                <div className="border-b border-current/15 pb-5">
                  <div className="text-xs font-semibold text-[#A67C32] mb-1">
                    {book.category} · {book.pages} صفحة تقريبية
                  </div>
                  <h3 className="font-serif text-3xl font-bold leading-snug">{book.title}</h3>
                  <p className="text-sm opacity-80 mt-1">تأليف: {book.author}</p>
                  <p className="mt-3 text-sm leading-relaxed opacity-90">{book.description}</p>
                </div>

                {book.sampleChapters.map((ch, idx) => (
                  <section key={idx} className="space-y-3">
                    <h4
                      className={`font-serif text-2xl font-bold ${
                        paperTheme === 'dark' ? 'text-[#D4AF5A]' : 'text-[#0D4A3A]'
                      }`}
                    >
                      {ch.heading}
                    </h4>
                    <div
                      style={{ fontSize: `${fontSize}px` }}
                      className="font-serif leading-[2.05] space-y-4"
                    >
                      {ch.paragraphs.map((p, pIdx) => (
                        <p key={pIdx}>{p}</p>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
