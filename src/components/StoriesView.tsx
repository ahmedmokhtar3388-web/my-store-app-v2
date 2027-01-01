import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Minus, Plus, Search } from 'lucide-react';
import { Story } from '../types';
import { STORY_CATEGORIES } from '../data/realStories';
import { filterStories } from '../utils/library';
import { SafeImage } from './SafeImage';

interface StoriesViewProps {
  stories: Story[];
  initialStoryId: string | null;
}

const COVER_TONES = ['#0D4A3A', '#1E3A5F', '#6B2424', '#115E59', '#5C4018', '#2E294E'];

export function StoriesView({ stories, initialStoryId }: StoriesViewProps) {
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [activeStoryId, setActiveStoryId] = useState<string | null>(initialStoryId);
  const [fontSize, setFontSize] = useState(21);

  useEffect(() => {
    if (initialStoryId) setActiveStoryId(initialStoryId);
  }, [initialStoryId]);

  const activeStory = stories.find((s) => s.id === activeStoryId) ?? null;

  const filtered = useMemo(
    () => filterStories(stories, category, query),
    [stories, category, query]
  );

  if (activeStory) {
    return (
      <div className="max-w-[820px] mx-auto px-4 sm:px-6 py-8">
        <button
          type="button"
          onClick={() => setActiveStoryId(null)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D4A3A] dark:text-[#D4AF5A] mb-6 cursor-pointer hover:underline"
        >
          <ChevronRight className="w-4 h-4" />
          <span>العودة إلى قائمة القصص</span>
        </button>

        <article className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFEFA] dark:bg-[#131D27] overflow-hidden">
          <SafeImage
            src={activeStory.coverImage}
            alt={activeStory.title}
            fallbackTitle={activeStory.title}
            fallbackTone="#0D4A3A"
            aspectClassName="aspect-[16/9]"
          />

          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="text-xs font-semibold text-[#A67C32] dark:text-[#D4AF5A]">
                {activeStory.category} · {activeStory.readMinutes} دقائق قراءة
                {activeStory.source ? ` · ${activeStory.source}` : ''}
              </div>
              <div className="inline-flex items-center border border-[#DDD2BE] dark:border-[#263646] rounded-md overflow-hidden">
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.max(17, s - 2))}
                  aria-label="تصغير خط القراءة"
                  className="p-1.5 hover:bg-[#FAF7F0] dark:hover:bg-[#192633] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-xs tabular-nums">{fontSize}</span>
                <button
                  type="button"
                  onClick={() => setFontSize((s) => Math.min(28, s + 2))}
                  aria-label="تكبير خط القراءة"
                  className="p-1.5 hover:bg-[#FAF7F0] dark:hover:bg-[#192633] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4] leading-snug mb-6">
              {activeStory.title}
            </h1>

            <div
              style={{ fontSize: `${fontSize}px` }}
              className="font-serif leading-[2] text-[#242F2A] dark:text-[#EBE6DB] space-y-5"
            >
              {activeStory.content.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="mt-8 p-5 rounded-lg bg-[#EFF5F2] dark:bg-[#122923] border border-[#C9DDD4] dark:border-[#24473E]">
              <div className="text-xs font-bold text-[#0D4A3A] dark:text-[#3AA37E] mb-1">
                العبرة المستفادة
              </div>
              <p className="text-sm leading-relaxed text-[#17201C] dark:text-[#F1EDE4]">
                {activeStory.lesson}
              </p>
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            القصص والعبر الإسلامية
          </h1>
          <p className="text-sm text-[#57635C] dark:text-[#9CA3AF] mt-1">
            {stories.length} قصة موثّقة بصورها من قصص الأنبياء والصحابة والقرآن الكريم وأخبار الصالحين
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#868E89] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في القصص والعبر..."
            className="w-full pr-9 pl-3 py-2 rounded-md border border-[#DDD2BE] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#131D27] text-sm"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-7">
        {STORY_CATEGORIES.map((c) => (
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((story, idx) => (
          <button
            key={story.id}
            type="button"
            onClick={() => {
              setActiveStoryId(story.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="group text-right rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] overflow-hidden hover:border-[#A67C32] dark:hover:border-[#D4AF5A] transition-colors cursor-pointer flex flex-col"
          >
            <SafeImage
              src={story.coverImage}
              alt={story.title}
              fallbackTitle={story.title}
              fallbackTone={COVER_TONES[idx % COVER_TONES.length]}
              aspectClassName="aspect-[4/3]"
              className="group-hover:scale-[1.03] transition-transform duration-300"
            />
            <div className="p-5 flex-1 flex flex-col">
              <div className="text-xs font-medium text-[#A67C32] dark:text-[#D4AF5A]">
                {story.category} · {story.readMinutes} دقائق قراءة
              </div>
              <h2 className="font-serif text-xl font-bold text-[#17201C] dark:text-[#F1EDE4] mt-1.5 leading-snug">
                {story.title}
              </h2>
              <p className="text-sm text-[#57635C] dark:text-[#9CA3AF] mt-2 line-clamp-2 leading-relaxed flex-1">
                {story.excerpt}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
