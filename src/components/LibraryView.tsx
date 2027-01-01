import { useEffect, useMemo, useState } from 'react';
import { BookOpen, ChevronRight, Download, Loader2, Search } from 'lucide-react';
import { Book } from '../types';
import { BOOK_CATEGORIES } from '../data/realBooks';
import {
  filterBooks,
  formatFileSize,
  getBookDownloadPath,
  sanitizeDownloadFilename,
} from '../utils/library';
import { SafeImage } from './SafeImage';
import { BookReaderModal } from './BookReaderModal';

interface LibraryViewProps {
  books: Book[];
  initialBookId: string | null;
}

export function LibraryView({ books, initialBookId }: LibraryViewProps) {
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [activeBookId, setActiveBookId] = useState<string | null>(initialBookId);
  const [readerBook, setReaderBook] = useState<Book | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialBookId) setActiveBookId(initialBookId);
  }, [initialBookId]);

  const activeBook = books.find((b) => b.id === activeBookId) ?? null;

  const filtered = useMemo(
    () => filterBooks(books, category, query),
    [books, category, query]
  );

  const handleDirectDownload = async (book: Book) => {
    setDownloadMsg(null);
    setDownloadingId(book.id);
    const url = `${getBookDownloadPath(book.id)}?title=${encodeURIComponent(book.title)}`;
    try {
      const res = await fetch(url);
      if (!res.ok) {
        let msg = 'تعذر تحميل ملف PDF الآن، يرجى فتح الكتاب واستخدام نسخة الأوفلاين أو المحاولة بعد قليل.';
        try {
          const data = (await res.json()) as { error?: string };
          if (data.error) msg = data.error;
        } catch {
          // keep default message
        }
        setDownloadMsg(msg);
        return;
      }
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = sanitizeDownloadFilename(book.title, 'pdf');
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objUrl), 1500);
    } catch {
      setDownloadMsg('تعذر الاتصال بالخادم أثناء التحميل، يرجى المحاولة مجددًا.');
    } finally {
      setDownloadingId(null);
    }
  };

  if (activeBook) {
    const sizeLabel = formatFileSize(activeBook.pdfSizeBytes);
    const isDownloading = downloadingId === activeBook.id;

    return (
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-8">
        <button
          type="button"
          onClick={() => {
            setActiveBookId(null);
            setDownloadMsg(null);
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D4A3A] dark:text-[#D4AF5A] mb-6 cursor-pointer hover:underline"
        >
          <ChevronRight className="w-4 h-4" />
          <span>العودة إلى المكتبة الإسلامية</span>
        </button>

        <div className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFEFA] dark:bg-[#131D27] p-6 sm:p-9">
          <div className="flex flex-col sm:flex-row gap-6 pb-6 border-b border-[#EFE8DA] dark:border-[#1E2B39]">
            <div className="w-full sm:w-48 shrink-0 rounded-lg overflow-hidden">
              <SafeImage
                src={activeBook.coverImage}
                alt={activeBook.title}
                fallbackTitle={activeBook.title}
                fallbackTone={activeBook.coverTone}
                aspectClassName="aspect-[3/4]"
                fit="contain"
                frameClassName="bg-[#F4EFE4] dark:bg-[#192633] p-2.5"
              />
            </div>
            <div className="flex-1">
              <div className="text-xs font-semibold text-[#A67C32] dark:text-[#D4AF5A]">
                {activeBook.category} · {activeBook.pages} صفحة تقريبية
                {sizeLabel ? ` · PDF ${sizeLabel}` : ''}
              </div>
              <h1 className="font-serif text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4] mt-1">
                {activeBook.title}
              </h1>
              <p className="text-sm font-medium text-[#0D4A3A] dark:text-[#3AA37E] mt-1">
                تأليف: {activeBook.author}
              </p>
              <p className="text-sm text-[#57635C] dark:text-[#9CA3AF] leading-relaxed mt-3">
                {activeBook.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setReaderBook(activeBook)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#0D4A3A] hover:bg-[#0A3B2E] text-[#FAF7F0] dark:bg-[#D4AF5A] dark:hover:bg-[#E0BE6F] dark:text-[#0B1219] text-xs sm:text-sm font-bold cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>فتح وقراءة الكتاب داخل مشكاة</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleDirectDownload(activeBook)}
                  disabled={isDownloading}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#0D4A3A]/35 dark:border-[#D4AF5A]/45 text-[#0D4A3A] dark:text-[#D4AF5A] hover:bg-[#0D4A3A]/5 dark:hover:bg-[#D4AF5A]/10 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-60"
                >
                  {isDownloading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>
                    {isDownloading ? 'جارٍ تحميل الكتاب…' : `تحميل PDF مباشر${sizeLabel ? ` (${sizeLabel})` : ''}`}
                  </span>
                </button>
              </div>

              {downloadMsg && (
                <p
                  role="alert"
                  className="mt-3 text-xs text-[#9B2C2C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#3B1818] border border-[#FECACA] dark:border-[#7F1D1D] rounded-md px-3 py-2"
                >
                  {downloadMsg}
                </p>
              )}
            </div>
          </div>

          <div className="mt-7 space-y-6">
            <h2 className="font-serif text-2xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A] inline-flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              <span>مقتطفات وفصول مختارة</span>
            </h2>
            {activeBook.sampleChapters.map((ch, idx) => (
              <section key={idx} className="space-y-3">
                <h3 className="font-serif text-xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
                  {ch.heading}
                </h3>
                {ch.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="font-serif text-lg leading-[1.95] text-[#2D3A34] dark:text-[#E5E1D8]">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </div>

        <BookReaderModal book={readerBook} onClose={() => setReaderBook(null)} />
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            المكتبة الإسلامية
          </h1>
          <p className="text-sm text-[#57635C] dark:text-[#9CA3AF] mt-1">
            {books.length} كتابًا بأغلفتها الأصلية — اقرأ الكتاب كاملًا وحمّله مباشرة من داخل مشكاة
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#868E89] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالعنوان أو المؤلف أو التصنيف..."
            className="w-full pr-9 pl-3 py-2 rounded-md border border-[#DDD2BE] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#131D27] text-sm"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-7">
        {BOOK_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium cursor-pointer ${
              category === c.id
                ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
                : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E5DCCB] dark:border-[#233242] text-[#2D3A34] dark:text-[#D6D2C9]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFEFA] dark:bg-[#131D27]">
          <p className="text-sm text-[#57635C] dark:text-[#9CA3AF]">
            لا توجد كتب تطابق بحثك حاليًا. جرّب كلمة أخرى أو اختر تصنيف «الكل».
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((book) => {
            const sizeLabel = formatFileSize(book.pdfSizeBytes);
            return (
              <article
                key={book.id}
                className="group rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] overflow-hidden hover:border-[#A67C32] dark:hover:border-[#D4AF5A] transition-colors flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveBookId(book.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-right flex-1 flex flex-col cursor-pointer"
                >
                  <SafeImage
                    src={book.coverImage}
                    alt={book.title}
                    fallbackTitle={book.title}
                    fallbackTone={book.coverTone}
                    aspectClassName="aspect-[3/4]"
                    fit="contain"
                    frameClassName="w-full bg-[#F4EFE4] dark:bg-[#192633] p-3.5 border-b border-[#EFE8DA] dark:border-[#1E2B39]"
                    className="group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="p-4 flex-1 flex flex-col w-full">
                    <div className="text-[11px] font-medium text-[#A67C32] dark:text-[#D4AF5A]">
                      {book.category} · {book.pages} ص{sizeLabel ? ` · ${sizeLabel}` : ''}
                    </div>
                    <h2 className="font-serif text-lg font-bold text-[#17201C] dark:text-[#F1EDE4] mt-1 leading-snug">
                      {book.title}
                    </h2>
                    <p className="text-xs text-[#57635C] dark:text-[#9CA3AF] mt-1">{book.author}</p>
                  </div>
                </button>

                <div className="px-4 pb-3.5 pt-2 border-t border-[#EFE8DA] dark:border-[#1E2B39] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setReaderBook(book)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0D4A3A] dark:text-[#3AA37E] hover:underline cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>اقرأ هنا</span>
                  </button>
                  <a
                    href={`${getBookDownloadPath(book.id)}?title=${encodeURIComponent(book.title)}`}
                    download={sanitizeDownloadFilename(book.title, 'pdf')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#A67C32] dark:text-[#D4AF5A] hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تحميل PDF</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <BookReaderModal book={readerBook} onClose={() => setReaderBook(null)} />
    </div>
  );
}
