import { useEffect, useMemo, useState } from 'react';
import { BookOpen, ChevronRight, Download, ExternalLink, FileText, Search, X } from 'lucide-react';
import { Book, BookCategory } from '../types';
import { BOOK_CATEGORIES } from '../data/seedData';
import { normalizeArabic } from '../utils/search';
import { SafeImage } from './SafeImage';

interface LibraryViewProps {
  books: Book[];
  initialBookId?: string | null;
}

const PAGE_BATCH = 24;

export function LibraryView({ books, initialBookId }: LibraryViewProps) {
  const [selectedCat, setSelectedCat] = useState<BookCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_BATCH);
  const [detailBookId, setDetailBookId] = useState<string | null>(initialBookId ?? null);
  const [readingBook, setReadingBook] = useState<Book | null>(null);
  const [readerMode, setReaderMode] = useState<'text' | 'pdf'>('pdf');

  useEffect(() => {
    if (initialBookId) setDetailBookId(initialBookId);
  }, [initialBookId]);

  const catCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of books) {
      counts[b.category] = (counts[b.category] ?? 0) + 1;
    }
    return counts;
  }, [books]);

  const filtered = useMemo(() => {
    const normQuery = normalizeArabic(query);
    return books.filter((b) => {
      if (selectedCat !== 'all' && b.category !== selectedCat) return false;
      if (!normQuery) return true;
      return (
        normalizeArabic(b.title).includes(normQuery) ||
        normalizeArabic(b.author).includes(normQuery) ||
        normalizeArabic(b.category).includes(normQuery) ||
        normalizeArabic(b.description).includes(normQuery)
      );
    });
  }, [books, selectedCat, query]);

  const detailBook = useMemo(
    () => books.find((b) => b.id === detailBookId) ?? null,
    [books, detailBookId]
  );

  const visibleBooks = filtered.slice(0, visibleCount);

  const handleOpenReader = (book: Book) => {
    setReadingBook(book);
    setReaderMode(book.pdfUrl ? 'pdf' : 'text');
  };

  const handleDownloadBook = (book: Book) => {
    if (book.externalUrl) {
      const a = document.createElement('a');
      a.href = book.externalUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.click();
      return;
    }
    if (book.pdfUrl) {
      const a = document.createElement('a');
      a.href = book.pdfUrl;
      a.download = `${book.title}.pdf`;
      a.rel = 'noopener noreferrer';
      a.click();
      return;
    }
    const textContent = [
      book.title,
      `المؤلف: ${book.author}`,
      `التصنيف: ${book.category}`,
      '',
      book.description,
      '',
      ...book.sampleChapters.flatMap((ch) => [`### ${ch.heading}`, '', ...ch.paragraphs, '']),
    ].join('\n');
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.title}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (detailBook) {
    return (
      <div className="max-w-[1060px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16 space-y-8">
        <button
          type="button"
          onClick={() => setDetailBookId(null)}
          className="h-9 px-3.5 rounded-md border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-sm text-[#17201C] dark:text-[#F1EDE4] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
          <span>العودة إلى المكتبة</span>
        </button>

        <div className="grid md:grid-cols-12 gap-8 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-6 sm:p-10">
          <div className="md:col-span-4">
            <div
              className={`aspect-[3/4] rounded-lg overflow-hidden border border-[#E2D8C5] dark:border-[#233242] shadow-md ${
                detailBook.coverImage ? 'bg-[#F4EFE4] dark:bg-[#0D1620] flex items-center justify-center' : ''
              }`}
            >
              <SafeImage
                src={detailBook.coverImage}
                alt={`غلاف كتاب ${detailBook.title}`}
                className={
                  detailBook.coverImage
                    ? 'w-full h-full object-contain'
                    : 'w-full h-full object-cover'
                }
                fallbackTone={detailBook.coverTone}
                fallbackLabel={detailBook.title}
                loading="eager"
              />
            </div>
          </div>

          <div className="md:col-span-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A] tabular-nums">
                {detailBook.category} · {detailBook.pages} صفحة
              </div>
              <h1 className="font-amiri text-3xl sm:text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4] leading-snug">
                {detailBook.title}
              </h1>
              <p className="text-sm font-medium text-[#0D4A3A] dark:text-[#3AA37E]">
                تأليف: {detailBook.author}
              </p>
              <p className="text-base text-[#57635C] dark:text-[#9AA7B4] leading-[1.9]">
                {detailBook.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-4 border-t border-[#E2D8C5] dark:border-[#233242]">
              <button
                type="button"
                onClick={() => handleOpenReader(detailBook)}
                className="px-6 py-3 rounded-md bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219] text-sm font-medium inline-flex items-center gap-2 hover:opacity-95 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>قراءة الكتاب</span>
              </button>
              {detailBook.externalUrl ? (
                <a
                  href={detailBook.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 rounded-md border border-[#E2D8C5] dark:border-[#233242] text-[#17201C] dark:text-[#F1EDE4] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734]"
                >
                  <Download className="w-4 h-4" />
                  <span>فتح وتحميل PDF</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => handleDownloadBook(detailBook)}
                  className="px-6 py-3 rounded-md border border-[#E2D8C5] dark:border-[#233242] text-[#17201C] dark:text-[#F1EDE4] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>تحميل الكتاب</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Embedded Reader Modal */}
        {readingBook && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1219]/80 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={`قراءة كتاب ${readingBook.title}`}
            onClick={() => setReadingBook(null)}
          >
            <div
              className="w-full max-w-4xl h-[86vh] bg-[#FAF7F0] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl overflow-hidden flex flex-col shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#0D1620]">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-[#0D4A3A] dark:text-[#D4AF5A] shrink-0" />
                  <h2 className="font-bold text-sm sm:text-base text-[#17201C] dark:text-[#F1EDE4] truncate">
                    {readingBook.title}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  {readingBook.pdfUrl && readingBook.sampleChapters.length > 0 && (
                    <div className="flex items-center gap-1 p-0.5 bg-[#F2ECE0] dark:bg-[#1A2734] rounded-md text-xs">
                      <button
                        type="button"
                        onClick={() => setReaderMode('pdf')}
                        className={`px-2.5 py-1 rounded cursor-pointer ${
                          readerMode === 'pdf'
                            ? 'bg-[#FFFFFF] dark:bg-[#0D1620] text-[#0D4A3A] dark:text-[#D4AF5A] font-medium'
                            : 'text-[#57635C] dark:text-[#9AA7B4]'
                        }`}
                      >
                        عارض الكتاب
                      </button>
                      <button
                        type="button"
                        onClick={() => setReaderMode('text')}
                        className={`px-2.5 py-1 rounded cursor-pointer ${
                          readerMode === 'text'
                            ? 'bg-[#FFFFFF] dark:bg-[#0D1620] text-[#0D4A3A] dark:text-[#D4AF5A] font-medium'
                            : 'text-[#57635C] dark:text-[#9AA7B4]'
                        }`}
                      >
                        مقتطف نصي
                      </button>
                    </div>
                  )}
                  {readingBook.externalUrl && (
                    <a
                      href={readingBook.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-2.5 rounded-md border border-[#E2D8C5] dark:border-[#233242] text-xs font-medium text-[#17201C] dark:text-[#F1EDE4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">فتح المصدر / PDF</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setReadingBook(null)}
                    className="h-8 w-8 rounded-md inline-flex items-center justify-center text-[#57635C] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] cursor-pointer"
                    aria-label="إغلاق قارئ الكتاب"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {readerMode === 'pdf' && readingBook.pdfUrl ? (
                  <iframe
                    src={readingBook.pdfUrl}
                    title={`عرض كتاب ${readingBook.title}`}
                    className="w-full h-full border-0 bg-white"
                    allowFullScreen
                  />
                ) : (
                  <div className="max-w-2xl mx-auto p-6 sm:p-10 space-y-8">
                    <div className="text-center border-b border-[#E2D8C5] dark:border-[#233242] pb-6">
                      <h3 className="font-amiri text-3xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A]">
                        {readingBook.title}
                      </h3>
                      <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-2">
                        {readingBook.author}
                      </p>
                    </div>
                    {readingBook.sampleChapters.length === 0 ? (
                      <div className="text-center space-y-4">
                        <p className="text-sm text-[#57635C] dark:text-[#9AA7B4]">
                          يمكنك قراءة وتحميل النسخة الكاملة مباشرة من الأرشيف الرقمي.
                        </p>
                        {readingBook.externalUrl && (
                          <a
                            href={readingBook.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219] text-sm font-medium"
                          >
                            <ExternalLink className="w-4 h-4" />
                            <span>الذهاب لصفحة الكتاب</span>
                          </a>
                        )}
                      </div>
                    ) : (
                      readingBook.sampleChapters.map((ch, idx) => (
                        <section key={idx} className="space-y-4">
                          <h4 className="font-amiri text-2xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
                            {ch.heading}
                          </h4>
                          {ch.paragraphs.map((p, pi) => (
                            <p
                              key={pi}
                              className="font-amiri text-xl leading-[2.05] text-[#17201C] dark:text-[#E8E2D5]"
                            >
                              {p}
                            </p>
                          ))}
                        </section>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-6">
        <div>
          <h1 className="font-amiri text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            المكتبة والكتب الدينية
          </h1>
          <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-1 tabular-nums">
            {books.length} كتابًا إسلاميًا حقيقيًا ومتنوعًا في 12 مجالًا تشمل القصص الدينية، التاريخ، علوم القرآن، الأدب واللغة، الأسرة والتربية، التفسير، الحديث، السيرة، الفقه، العقيدة، والرقائق
          </p>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-[#57635C] dark:text-[#9AA7B4] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(PAGE_BATCH);
            }}
            placeholder="ابحث بعنوان الكتاب أو المؤلف..."
            className="w-full h-10 pr-9 pl-3 rounded-lg border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-sm text-[#17201C] dark:text-[#F1EDE4] placeholder:text-[#57635C]/70 dark:placeholder:text-[#9AA7B4]/70 focus:outline-none focus:border-[#0D4A3A] dark:focus:border-[#D4AF5A]"
            aria-label="بحث في المكتبة الإسلامية"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setSelectedCat('all');
            setVisibleCount(PAGE_BATCH);
          }}
          className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium cursor-pointer tabular-nums ${
            selectedCat === 'all'
              ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
              : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4]'
          }`}
        >
          جميع المجالات ({books.length})
        </button>
        {BOOK_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setSelectedCat(cat);
              setVisibleCount(PAGE_BATCH);
            }}
            className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium cursor-pointer tabular-nums ${
              selectedCat === cat
                ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
                : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4]'
            }`}
          >
            {cat} ({catCounts[cat] ?? 0})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl">
          <p className="font-medium text-[#17201C] dark:text-[#F1EDE4]">
            لا توجد كتب مطابقة لبحثك
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCat('all');
            }}
            className="mt-3 text-sm text-[#0D4A3A] dark:text-[#D4AF5A] hover:underline cursor-pointer"
          >
            عرض جميع الكتب
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {visibleBooks.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => setDetailBookId(book.id)}
              className="group text-right bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] rounded-xl overflow-hidden flex flex-col transition-colors cursor-pointer"
            >
              <div
                className={`aspect-[3/4] overflow-hidden border-b border-[#E2D8C5]/60 dark:border-[#233242] ${
                  book.coverImage ? 'bg-[#F4EFE4] dark:bg-[#0D1620] flex items-center justify-center' : ''
                }`}
              >
                <SafeImage
                  src={book.coverImage}
                  alt={`غلاف كتاب ${book.title}`}
                  className={
                    book.coverImage
                      ? 'w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300'
                      : 'w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300'
                  }
                  fallbackTone={book.coverTone}
                  fallbackLabel={book.title}
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="text-[11px] text-[#A67C32] dark:text-[#D4AF5A] mb-1 tabular-nums">
                    {book.category} · {book.pages} ص
                  </div>
                  <h2 className="font-bold text-sm text-[#17201C] dark:text-[#F1EDE4] leading-snug line-clamp-2">
                    {book.title}
                  </h2>
                </div>
                <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] truncate">{book.author}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {visibleCount < filtered.length && (
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => Math.min(prev + PAGE_BATCH, filtered.length))}
            className="px-6 py-2.5 rounded-md border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-sm font-medium text-[#17201C] dark:text-[#F1EDE4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] cursor-pointer tabular-nums"
          >
            عرض المزيد من الكتب ({filtered.length - visibleCount})
          </button>
        </div>
      )}
    </div>
  );
}
