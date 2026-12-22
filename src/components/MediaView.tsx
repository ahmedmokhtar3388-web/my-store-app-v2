import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Clock, ExternalLink, Play, Search, Trash2, X } from 'lucide-react';
import {
  MediaTopic,
  Scholar,
  VideoEpisode,
  VideoSeries,
  WatchHistoryEntry,
} from '../types';
import { MEDIA_TOPICS } from '../data/seedData';
import { normalizeArabic } from '../utils/search';
import { SafeImage } from './SafeImage';

interface MediaViewProps {
  scholars: Scholar[];
  series: VideoSeries[];
  episodes: VideoEpisode[];
  watchHistory: WatchHistoryEntry[];
  onWatchEpisode: (episodeId: string) => void;
  onClearHistory: () => void;
  initialTarget?: string | null;
}

const PAGE_BATCH = 12;

export function MediaView({
  scholars,
  series,
  episodes,
  watchHistory,
  onWatchEpisode,
  onClearHistory,
  initialTarget,
}: MediaViewProps) {
  const [tab, setTab] = useState<'topics' | 'scholars' | 'history'>('topics');
  const [selectedTopic, setSelectedTopic] = useState<MediaTopic | 'all'>('all');
  const [query, setQuery] = useState('');
  const [selectedScholarId, setSelectedScholarId] = useState<string | null>(null);
  const [selectedSeriesId, setSelectedSeriesId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_BATCH);
  const [activeEpisode, setActiveEpisode] = useState<VideoEpisode | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!initialTarget) return;
    if (initialTarget.startsWith('scholar:')) {
      setTab('scholars');
      setSelectedScholarId(initialTarget.replace('scholar:', ''));
      setSelectedSeriesId(null);
    } else {
      const found = episodes.find((e) => e.id === initialTarget);
      if (found) {
        setActiveEpisode(found);
        onWatchEpisode(found.id);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTarget]);

  const topicCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const ep of episodes) {
      counts[ep.topic] = (counts[ep.topic] ?? 0) + 1;
    }
    return counts;
  }, [episodes]);

  const filteredEpisodes = useMemo(() => {
    const normQuery = normalizeArabic(query);
    return episodes.filter((e) => {
      if (selectedTopic !== 'all' && e.topic !== selectedTopic) return false;
      if (!normQuery) return true;
      const scholar = scholars.find((s) => s.id === e.scholarId);
      const ser = series.find((sr) => sr.id === e.seriesId);
      return (
        normalizeArabic(e.title).includes(normQuery) ||
        normalizeArabic(e.description).includes(normQuery) ||
        normalizeArabic(e.topic).includes(normQuery) ||
        normalizeArabic(e.channelName ?? '').includes(normQuery) ||
        normalizeArabic(scholar?.name ?? '').includes(normQuery) ||
        normalizeArabic(ser?.title ?? '').includes(normQuery)
      );
    });
  }, [episodes, selectedTopic, query, scholars, series]);

  // Infinite scroll sentinel
  useEffect(() => {
    if (tab !== 'topics' || visibleCount >= filteredEpisodes.length) return;
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + PAGE_BATCH, filteredEpisodes.length));
        }
      },
      { rootMargin: '180px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [tab, visibleCount, filteredEpisodes.length]);

  const openEpisode = (ep: VideoEpisode) => {
    setActiveEpisode(ep);
    onWatchEpisode(ep.id);
  };

  const activeScholar = useMemo(
    () => scholars.find((s) => s.id === selectedScholarId) ?? null,
    [scholars, selectedScholarId]
  );

  const visibleEpisodes = filteredEpisodes.slice(0, visibleCount);
  const availableTopics = MEDIA_TOPICS.filter((t) => (topicCounts[t] ?? 0) > 0);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-6">
        <div>
          <h1 className="font-amiri text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            الحلقات والمرئيات الدينية
          </h1>
          <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-1 tabular-nums">
            {episodes.length} حلقة مرئية حقيقية من اليوتيوب تشمل قصص جميع الأنبياء وقصص القرآن والسيرة والصحابة والتفسير والتزكية
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F2ECE0] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-lg w-fit">
          {[
            { id: 'topics', label: 'السلاسل والمواضيع' },
            { id: 'scholars', label: 'العلماء والدعاة' },
            { id: 'history', label: `سجل المشاهدة (${watchHistory.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id as 'topics' | 'scholars' | 'history');
                setSelectedScholarId(null);
                setSelectedSeriesId(null);
              }}
              className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-[#FFFFFF] dark:bg-[#1D2B38] text-[#0D4A3A] dark:text-[#D4AF5A] shadow-sm'
                  : 'text-[#57635C] dark:text-[#9AA7B4] hover:text-[#17201C] dark:hover:text-[#F1EDE4]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Topics & Infinite Scroll Episodes */}
      {tab === 'topics' && (
        <div className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedTopic('all');
                  setVisibleCount(PAGE_BATCH);
                }}
                className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium cursor-pointer tabular-nums ${
                  selectedTopic === 'all'
                    ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
                    : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4]'
                }`}
              >
                جميع المواضيع ({episodes.length})
              </button>
              {availableTopics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => {
                    setSelectedTopic(topic);
                    setVisibleCount(PAGE_BATCH);
                  }}
                  className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium cursor-pointer tabular-nums ${
                    selectedTopic === topic
                      ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
                      : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4]'
                  }`}
                >
                  {topic} ({topicCounts[topic] ?? 0})
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="w-4 h-4 text-[#57635C] dark:text-[#9AA7B4] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(PAGE_BATCH);
                }}
                placeholder="ابحث باسم نبي أو شيخ أو قصة..."
                className="w-full h-10 pr-9 pl-3 rounded-lg border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-sm text-[#17201C] dark:text-[#F1EDE4] placeholder:text-[#57635C]/70 dark:placeholder:text-[#9AA7B4]/70 focus:outline-none focus:border-[#0D4A3A] dark:focus:border-[#D4AF5A]"
                aria-label="بحث في المرئيات الدينية"
              />
            </div>
          </div>

          {filteredEpisodes.length === 0 ? (
            <div className="py-16 text-center bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl">
              <p className="font-medium text-[#17201C] dark:text-[#F1EDE4]">
                لا توجد حلقات مطابقة لبحثك
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedTopic('all');
                }}
                className="mt-3 text-sm text-[#0D4A3A] dark:text-[#D4AF5A] hover:underline cursor-pointer"
              >
                عرض جميع الحلقات
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleEpisodes.map((ep) => {
                const scholar = scholars.find((s) => s.id === ep.scholarId);
                const ser = series.find((sr) => sr.id === ep.seriesId);
                const thumbUrl = `https://i.ytimg.com/vi/${ep.youtubeId}/hqdefault.jpg`;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => openEpisode(ep)}
                    className="group text-right bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] rounded-xl overflow-hidden flex flex-col transition-colors cursor-pointer"
                  >
                    <div className="relative aspect-video bg-[#0B151E] overflow-hidden">
                      <SafeImage
                        src={thumbUrl}
                        alt={ep.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        fallbackTone="#0D4A3A"
                      />
                      <div className="absolute inset-0 bg-[#0B1219]/25 group-hover:bg-[#0B1219]/15 transition-colors flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-[#0B1219]/65 border border-[#D4AF5A]/85 flex items-center justify-center text-[#FAF7F0] group-hover:scale-105 transition-transform backdrop-blur-[2px]">
                          <Play className="w-5 h-5 fill-current" />
                        </div>
                      </div>
                      <span className="absolute bottom-2.5 left-2.5 text-[11px] text-[#FAF7F0] bg-[#0B1219]/80 px-2 py-0.5 rounded tabular-nums">
                        {ep.duration}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A] mb-1.5 line-clamp-1">
                          {ep.topic}
                          {ser ? ` · ${ser.title}` : ''}
                        </div>
                        <h2 className="text-base font-bold text-[#17201C] dark:text-[#F1EDE4] leading-snug line-clamp-2">
                          {ep.title}
                        </h2>
                        <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-2 line-clamp-2 leading-relaxed">
                          {ep.description}
                        </p>
                      </div>
                      <div className="text-xs text-[#57635C] dark:text-[#9AA7B4] pt-3 border-t border-[#E2D8C5]/70 dark:border-[#233242] flex items-center justify-between gap-2">
                        <span className="truncate">{ep.channelName ?? scholar?.name ?? 'محاضر'}</span>
                        <span className="tabular-nums shrink-0">{ep.publishedAt}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {visibleCount < filteredEpisodes.length && (
            <div ref={sentinelRef} className="pt-4 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => Math.min(prev + PAGE_BATCH, filteredEpisodes.length))}
                className="px-6 py-2.5 rounded-md border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-sm font-medium text-[#17201C] dark:text-[#F1EDE4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] cursor-pointer tabular-nums"
              >
                عرض المزيد من الحلقات ({filteredEpisodes.length - visibleCount})
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Scholars Directory & Dedicated Scholar Detail Page */}
      {tab === 'scholars' && !activeScholar && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {scholars.map((sc) => {
            const scSeries = series.filter((sr) => sr.scholarId === sc.id);
            const scEpisodes = episodes.filter((ep) => ep.scholarId === sc.id);
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setSelectedScholarId(sc.id);
                  setSelectedSeriesId(null);
                }}
                className="group bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] rounded-xl p-5 flex flex-col items-center text-center transition-colors cursor-pointer"
              >
                <div className="w-24 h-24 rounded-full overflow-hidden border border-[#E2D8C5] dark:border-[#233242] mb-4 shrink-0">
                  {sc.avatarUrl ? (
                    <SafeImage
                      src={sc.avatarUrl}
                      alt={sc.name}
                      className="w-full h-full object-cover object-top"
                      fallbackTone={sc.accentColor}
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center font-amiri text-2xl font-bold text-[#FAF7F0]"
                      style={{ backgroundColor: sc.accentColor }}
                    >
                      {sc.initials}
                    </div>
                  )}
                </div>
                <h2 className="text-base font-bold text-[#17201C] dark:text-[#F1EDE4] group-hover:text-[#0D4A3A] dark:group-hover:text-[#D4AF5A] transition-colors">
                  {sc.name}
                </h2>
                <p className="text-xs text-[#A67C32] dark:text-[#D4AF5A] mt-1">{sc.title}</p>
                <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-3 tabular-nums">
                  {scSeries.length > 0 ? `${scSeries.length} سلاسل · ` : ''}{scEpisodes.length} حلقة
                </p>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'scholars' && activeScholar && (() => {
        const scEpisodesAll = episodes.filter((ep) => ep.scholarId === activeScholar.id);
        const scSeriesIds = new Set(scEpisodesAll.map((ep) => ep.seriesId));
        const scSeries = series.filter((sr) => scSeriesIds.has(sr.id));
        const scEpisodes = scEpisodesAll.filter(
          (ep) => !selectedSeriesId || ep.seriesId === selectedSeriesId
        );

        return (
          <div className="space-y-8">
            <button
              type="button"
              onClick={() => {
                setSelectedScholarId(null);
                setSelectedSeriesId(null);
              }}
              className="h-9 px-3.5 rounded-md border border-[#E2D8C5] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-sm text-[#17201C] dark:text-[#F1EDE4] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
              <span>جميع العلماء والدعاة</span>
            </button>

            <div className="bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border border-[#E2D8C5] dark:border-[#233242] shrink-0">
                {activeScholar.avatarUrl ? (
                  <SafeImage
                    src={activeScholar.avatarUrl}
                    alt={activeScholar.name}
                    className="w-full h-full object-cover object-top"
                    fallbackTone={activeScholar.accentColor}
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center font-amiri text-3xl font-bold text-[#FAF7F0]"
                    style={{ backgroundColor: activeScholar.accentColor }}
                  >
                    {activeScholar.initials}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <h2 className="font-amiri text-3xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
                  {activeScholar.name}
                </h2>
                <p className="text-sm text-[#A67C32] dark:text-[#D4AF5A]">{activeScholar.title}</p>
                <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] leading-[1.8] max-w-2xl">
                  {activeScholar.bio}
                </p>
              </div>
            </div>

            {scSeries.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-base font-bold text-[#17201C] dark:text-[#F1EDE4]">
                  السلاسل المتاحة
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSeriesId(null)}
                    className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium cursor-pointer tabular-nums ${
                      !selectedSeriesId
                        ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] text-white dark:text-[#0B1219]'
                        : 'border border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4]'
                    }`}
                  >
                    جميع الدروس ({scEpisodesAll.length})
                  </button>
                  {scSeries.map((sr) => (
                    <button
                      key={sr.id}
                      type="button"
                      onClick={() => setSelectedSeriesId(sr.id)}
                      className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium cursor-pointer ${
                        selectedSeriesId === sr.id
                          ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] text-white dark:text-[#0B1219]'
                          : 'border border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4]'
                      }`}
                    >
                      {sr.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {scEpisodes.map((ep) => {
                const thumbUrl = `https://i.ytimg.com/vi/${ep.youtubeId}/hqdefault.jpg`;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => openEpisode(ep)}
                    className="group text-right bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] rounded-xl overflow-hidden flex flex-col justify-between cursor-pointer"
                  >
                    <div className="relative aspect-video bg-[#0B151E] overflow-hidden">
                      <SafeImage
                        src={thumbUrl}
                        alt={ep.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        fallbackTone="#0D4A3A"
                      />
                      <div className="absolute inset-0 bg-[#0B1219]/25 flex items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-[#0B1219]/65 border border-[#D4AF5A]/80 flex items-center justify-center text-[#FAF7F0]">
                          <Play className="w-4 h-4 fill-current" />
                        </div>
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A] mb-1">
                          {ep.topic} · <span className="tabular-nums">{ep.duration}</span>
                        </div>
                        <h4 className="font-bold text-sm sm:text-base text-[#17201C] dark:text-[#F1EDE4] line-clamp-2">
                          {ep.title}
                        </h4>
                        <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-1.5 leading-relaxed line-clamp-2">
                          {ep.description}
                        </p>
                      </div>
                      <div className="text-xs font-medium text-[#0D4A3A] dark:text-[#D4AF5A] inline-flex items-center gap-1.5 pt-1">
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>مشاهدة الحلقة</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Tab 3: Watch History */}
      {tab === 'history' && (
        <div className="space-y-4">
          {watchHistory.length === 0 ? (
            <div className="py-16 text-center bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl">
              <Clock className="w-8 h-8 mx-auto text-[#A67C32]/70 dark:text-[#D4AF5A]/70 mb-3" />
              <p className="font-medium text-[#17201C] dark:text-[#F1EDE4]">سجل المشاهدة فارغ</p>
              <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] mt-1">
                ستظهر هنا الحلقات التي تشاهدها للعودة إليها بسهولة.
              </p>
            </div>
          ) : (
            <>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-xs text-[#9A3412] dark:text-[#F59E0B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>مسح سجل المشاهدة</span>
                </button>
              </div>
              <div className="divide-y divide-[#E2D8C5] dark:divide-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl overflow-hidden">
                {watchHistory.map((entry) => {
                  const ep = episodes.find((e) => e.id === entry.episodeId);
                  if (!ep) return null;
                  const scholar = scholars.find((s) => s.id === ep.scholarId);
                  return (
                    <button
                      key={entry.episodeId}
                      type="button"
                      onClick={() => openEpisode(ep)}
                      className="w-full p-4 sm:p-5 text-right flex items-center justify-between gap-4 hover:bg-[#FAF7F0] dark:hover:bg-[#1A2734] transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-sm sm:text-base text-[#17201C] dark:text-[#F1EDE4] truncate">
                          {ep.title}
                        </div>
                        <div className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-1">
                          {ep.channelName ?? scholar?.name} · {ep.topic} · {ep.duration}
                        </div>
                      </div>
                      <Play className="w-4 h-4 text-[#0D4A3A] dark:text-[#D4AF5A] shrink-0" />
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* YouTube Embed Modal */}
      {activeEpisode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1219]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activeEpisode.title}
          onClick={() => setActiveEpisode(null)}
        >
          <div
            className="w-full max-w-3xl bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E2D8C5] dark:border-[#233242]">
              <h3 className="font-bold text-sm sm:text-base text-[#17201C] dark:text-[#F1EDE4] truncate">
                {activeEpisode.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveEpisode(null)}
                className="h-8 w-8 rounded-md inline-flex items-center justify-center text-[#57635C] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] cursor-pointer shrink-0"
                aria-label="إغلاق المشغل"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-video bg-[#0B1219]">
              <iframe
                src={`https://www.youtube.com/embed/${activeEpisode.youtubeId}?rel=0`}
                title={activeEpisode.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A]">
                  {activeEpisode.topic} · {activeEpisode.channelName ?? scholars.find((s) => s.id === activeEpisode.scholarId)?.name} · {activeEpisode.duration}
                </div>
                <p className="text-sm text-[#57635C] dark:text-[#9AA7B4] leading-relaxed">
                  {activeEpisode.description}
                </p>
              </div>
              <a
                href={activeEpisode.externalUrl ?? `https://www.youtube.com/watch?v=${activeEpisode.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-md border border-[#E2D8C5] dark:border-[#233242] text-xs font-medium text-[#17201C] dark:text-[#F1EDE4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A] inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>مشاهدة على يوتيوب</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
