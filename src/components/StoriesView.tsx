import { useEffect, useMemo, useState } from 'react';
import { BookOpen, ChevronRight, Clock, Minus, Plus, Search } from 'lucide-react';
import { Story, StoryCategory } from '../types';
import { STORY_CATEGORIES } from '../data/seedData';
import { normalizeArabic } from '../utils/search';
import { SafeImage } from './SafeImage';

interface StoriesViewProps {
  stories: Story[];
  initialStoryId?: string | null;
}

export function StoriesView({ stories, initialStoryId }: StoriesViewProps) {
  const [selectedCat, setSelectedCat] = useState<StoryCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [activeStoryId, setActiveStoryId] = useState<string | null>(initialStoryId ?? null);
  const [fontSize, setFontSize] = useState<number>(21);
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    if (initialStoryId) setActiveStoryId(initialStoryId);
  }, [initialStoryId]);

  const activeStory = useMemo(
    () => stories.find((s) => s.id === activeStoryId) ?? null,
    [stories, activeStoryId]
  );

  const catCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of stories) counts[s.category] = (counts[s.category] ?? 0) + 1;
    return counts;
  }, [stories]);

  useEffect(() => {
    if (!activeStory) {
      setProgress(0);
      return;
    }
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(100);
      } else {
        setProgress(Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))));
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeStory]);

  const filtered = useMemo(() => {
    const normQuery = normalizeArabic(query);
    return stories.filter((s) => {
      if (selectedCat !== 'all' && s.category !== selectedCat) return false;
      if (!normQuery) return true;
      return (
        normalizeArabic(s.title).includes(normQuery) ||
        normalizeArabic(s.excerpt).includes(normQuery) ||
        normalizeArabic(s.category).includes(normQuery) ||
        normalizeArabic(s.source ?? '').includes(normQuery)
      );
    });
  }, [stories, selectedCat, query]);

  if (activeStory) {
    const hasChapters = Boolean(activeStory.chapters && activeStory.chapters.length > 0);
    const totalChapters = activeStory.chapters?.length ?? 0;

    return (
      <div className="relative">
        {/* Reading Progress Bar */}
        <div
          className="fixed top-16 inset-x-0 z-30 h-[3px] bg-[#E2D8C5]/50 dark:bg-[#233242]"
          aria-hidden="true"
        >
          <div
            className="h-full bg-[#0D4A3A] dark:bg-[#D4AF5A] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>

        <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-20 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveStoryId(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="h-9 px-3.5 rounded-md border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-sm text-[#17201C] dark:text-[#F1EDE4] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
              <span>جميع القصص</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[#57635C] dark:text-[#9AA7B4] tabular-nums ml-1">
                {progress}% مقروء
              </span>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(16, s - 2))}
                className="h-9 w-9 rounded-md border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] inline-flex items-center justify-center text-[#17201C] dark:text-[#F1EDE4] cursor-pointer"
                aria-label="تصغير الخط"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xs text-[#57635C] dark:text-[#9AA7B4] tabular-nums min-w-[38px] text-center">
                {fontSize}px
              </span>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(32, s + 2))}
                className="h-9 w-9 rounded-md border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] inline-flex items-center justify-center text-[#17201C] dark:text-[#F1EDE4] cursor-pointer"
                aria-label="تكبير الخط"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <header className="space-y-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A67C32] dark:text-[#D4AF5A]">
              <span>{activeStory.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                وقت القراءة المتوقع: {activeStory.readMinutes} دقيقة
              </span>
              {totalChapters > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <BookOpen className="w-3.5 h-3.5" />
                    {totalChapters} فصول
                  </span>
                </>
              )}
            </div>
            <h1 className="font-amiri text-3xl sm:text-5xl font-bold leading-[1.35] text-[#17201C] dark:text-[#F1EDE4]">
              {activeStory.title}
            </h1>
            <p className="text-base text-[#57635C] dark:text-[#9AA7B4] leading-[1.85]">
              {activeStory.excerpt}
            </p>
            {activeStory.source && (
              <p className="text-xs text-[#0D4A3A] dark:text-[#3AA37E] font-medium">
                المصدر: {activeStory.source}
              </p>
            )}
          </header>

          {activeStory.coverImage && (
            <div className="rounded-xl overflow-hidden border border-[#E2D8C5] dark:border-[#233242] aspect-[16/9]">
              <SafeImage
                src={activeStory.coverImage}
                alt={activeStory.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Chapter Navigation for Long Stories */}
          {hasChapters && activeStory.chapters && activeStory.chapters.length > 1 && (
            <nav
              aria-label="فهرس فصول القصة"
              className="bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-5 space-y-3"
            >
              <div className="text-xs font-bold text-[#A67C32] dark:text-[#D4AF5A]">
                فصول القصة
              </div>
              <ol className="grid sm:grid-cols-2 gap-2 text-sm">
                {activeStory.chapters.map((ch, idx) => (
                  <li key={idx}>
                    <a
                      href={`#story-chapter-${idx}`}
                      className="block px-3 py-2 rounded-md bg-[#FAF7F0] dark:bg-[#0B1219] text-[#17201C] dark:text-[#E8E2D5] hover:text-[#0D4A3A] dark:hover:text-[#D4AF5A] transition-colors leading-snug"
                    >
                      {ch.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {/* Story Body */}
          {hasChapters && activeStory.chapters ? (
            <div className="space-y-12">
              {activeStory.chapters.map((ch, cIdx) => (
                <section key={cIdx} id={`story-chapter-${cIdx}`} className="scroll-mt-24 space-y-5">
                  <h2 className="font-amiri text-2xl sm:text-3xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A] border-b border-[#E2D8C5]/70 dark:border-[#233242] pb-2">
                    {ch.heading}
                  </h2>
                  <div
                    className="font-amiri text-[#17201C] dark:text-[#EAE4D7] space-y-6"
                    style={{ fontSize: `${fontSize}px`, lineHeight: 2.1 }}
                  >
                    {ch.paragraphs.map((para, pIdx) => (
                      <p key={pIdx}>{para}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div
              className="font-amiri text-[#17201C] dark:text-[#EAE4D7] space-y-6"
              style={{ fontSize: `${fontSize}px`, lineHeight: 2.1 }}
            >
              {activeStory.content.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          )}

          <div className="bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-6 space-y-2">
            <div className="text-xs font-medium text-[#A67C32] dark:text-[#D4AF5A]">
              العبرة المستفادة
            </div>
            <p className="font-amiri text-xl leading-[1.9] text-[#0D4A3A] dark:text-[#F1EDE4]">
              {activeStory.lesson}
            </p>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-6">
        <div>
          <h1 className="font-amiri text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            القصص الدينية والعبر
          </h1>
          <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-1 tabular-nums">
            {stories.length} قصة دينية حقيقية ومفصلة بالفصول مع شريط تقدم القراءة وفهرس للتنقل والتحكم في حجم الخط
          </p>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-[#57635C] dark:text-[#9AA7B4] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث باسم نبي أو صحابي أو قصة..."
            className="w-full h-10 pr-9 pl-3 rounded-lg border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-sm text-[#17201C] dark:text-[#F1EDE4] placeholder:text-[#57635C]/70 dark:placeholder:text-[#9AA7B4]/70 focus:outline-none focus:border-[#0D4A3A] dark:focus:border-[#D4AF5A]"
            aria-label="بحث في القصص الدينية"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCat('all')}
          className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium cursor-pointer tabular-nums ${
            selectedCat === 'all'
              ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
              : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4]'
          }`}
        >
          جميع القصص ({stories.length})
        </button>
        {STORY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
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

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((story) => {
          const chCount = story.chapters?.length ?? 0;
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => {
                setActiveStoryId(story.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group text-right bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] rounded-xl overflow-hidden flex flex-col justify-between transition-colors cursor-pointer"
            >
              <div>
                {story.coverImage ? (
                  <div className="aspect-[16/10] overflow-hidden border-b border-[#E2D8C5]/60 dark:border-[#233242]">
                    <SafeImage
                      src={story.coverImage}
                      alt={story.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="aspect-[16/10] bg-gradient-to-br from-[#0D4A3A] to-[#112430] flex flex-col justify-between p-5 text-[#FAF7F0] border-b border-[#E2D8C5]/40 dark:border-[#233242]">
                    <div className="text-[11px] text-[#E5D7B8] tabular-nums">
                      {chCount > 0 ? `${chCount} فصول` : 'قصة كاملة'}
                    </div>
                    <span className="font-amiri text-2xl leading-snug">{story.category}</span>
                  </div>
                )}
                <div className="p-5 space-y-2">
                  <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A] tabular-nums">
                    {story.category} · {story.readMinutes} دقيقة قراءة
                  </div>
                  <h2 className="font-amiri text-2xl font-bold text-[#17201C] dark:text-[#F1EDE4] leading-snug group-hover:text-[#0D4A3A] dark:group-hover:text-[#D4AF5A] transition-colors">
                    {story.title}
                  </h2>
                  <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] leading-relaxed line-clamp-3">
                    {story.excerpt}
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5 text-xs font-medium text-[#0D4A3A] dark:text-[#D4AF5A]">
                اقرأ القصة كاملة ←
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
