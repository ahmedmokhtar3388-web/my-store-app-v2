import { useEffect, useMemo, useState } from 'react';
import { Clock, ExternalLink, Play, Search, Trash2, X } from 'lucide-react';
import {
  MediaTopic,
  Scholar,
  VideoEpisode,
  VideoSeries,
  WatchHistoryEntry,
} from '../types';
import { filterEpisodes } from '../utils/library';
import { SafeImage } from './SafeImage';

interface MediaViewProps {
  scholars: Scholar[];
  series: VideoSeries[];
  episodes: VideoEpisode[];
  watchHistory: WatchHistoryEntry[];
  onWatchEpisode: (episodeId: string) => void;
  onClearHistory: () => void;
  initialTarget: string | null;
}

const TOPICS: ('الكل' | MediaTopic)[] = [
  'الكل',
  'تفسير القرآن',
  'سيرة نبوية',
  'قصص الأنبياء',
  'تزكية ورقائق',
  'فقه وعقيدة',
];

export function MediaView({
  scholars,
  episodes,
  watchHistory,
  onWatchEpisode,
  onClearHistory,
  initialTarget,
}: MediaViewProps) {
  const [topic, setTopic] = useState<'الكل' | MediaTopic>('الكل');
  const [scholarFilter, setScholarFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [activeEpisode, setActiveEpisode] = useState<VideoEpisode | null>(null);

  useEffect(() => {
    if (initialTarget) {
      const found = episodes.find((e) => e.id === initialTarget);
      if (found) {
        setActiveEpisode(found);
        onWatchEpisode(found.id);
      }
    }
  }, [initialTarget, episodes, onWatchEpisode]);

  const filtered = useMemo(
    () => filterEpisodes(episodes, topic, scholarFilter, query),
    [episodes, topic, scholarFilter, query]
  );

  const historyEpisodes = useMemo(
    () =>
      watchHistory
        .map((h) => episodes.find((e) => e.id === h.episodeId))
        .filter((e): e is VideoEpisode => Boolean(e)),
    [watchHistory, episodes]
  );

  const openEpisode = (ep: VideoEpisode) => {
    setActiveEpisode(ep);
    onWatchEpisode(ep.id);
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            المرئيات والدروس الإسلامية
          </h1>
          <p className="text-sm text-[#57635C] dark:text-[#9CA3AF] mt-1">
            {episodes.length} حلقة ومحاضرة موثّقة في التفسير والسيرة وقصص الأنبياء وتزكية النفس
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#868E89] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في الفيديوهات والقصص..."
            className="w-full pr-9 pl-3 py-2 rounded-md border border-[#DDD2BE] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#131D27] text-sm"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTopic(t)}
              className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium cursor-pointer ${
                topic === t
                  ? 'bg-[#0D4A3A] text-[#FAF7F0] dark:bg-[#3AA37E] dark:text-[#0B1219]'
                  : 'bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E5DCCB] dark:border-[#233242] text-[#2D3A34] dark:text-[#D6D2C9]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <select
          value={scholarFilter}
          onChange={(e) => setScholarFilter(e.target.value)}
          aria-label="تصفية حسب الشيخ أو المحاضر"
          className="rounded-md border border-[#DDD2BE] dark:border-[#263646] bg-[#FFFFFF] dark:bg-[#131D27] px-3 py-2 text-sm text-[#17201C] dark:text-[#F1EDE4]"
        >
          <option value="all">جميع العلماء والدعاة</option>
          {scholars.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Episodes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((ep) => {
          const scholar = scholars.find((s) => s.id === ep.scholarId);
          return (
            <article
              key={ep.id}
              className="rounded-xl border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] overflow-hidden flex flex-col hover:border-[#A67C32] dark:hover:border-[#D4AF5A] transition-colors"
            >
              <button
                type="button"
                onClick={() => openEpisode(ep)}
                className="relative aspect-video w-full overflow-hidden bg-[#17201C] cursor-pointer group"
              >
                <SafeImage
                  src={`https://i.ytimg.com/vi/${ep.youtubeId}/hqdefault.jpg`}
                  alt={ep.title}
                  fallbackTitle={ep.title}
                  fallbackTone={scholar?.accentColor ?? '#0D4A3A'}
                  aspectClassName="aspect-video"
                  className="group-hover:scale-105 transition-transform duration-300"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-black/25 flex items-center justify-center"
                >
                  <span className="h-12 w-12 rounded-full bg-[#0D4A3A]/90 border border-[#D4AF5A]/60 text-[#FAF7F0] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 fill-current" />
                  </span>
                </span>
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-black/70 text-[11px] font-medium text-[#E5C57B]">
                  {ep.topic}
                </span>
                <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded bg-black/75 text-[11px] font-medium text-white inline-flex items-center gap-1 tabular-nums">
                  <Clock className="w-3 h-3" />
                  {ep.duration}
                </span>
              </button>

              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-serif text-lg font-bold text-[#17201C] dark:text-[#F1EDE4] leading-snug mb-1.5">
                  {ep.title}
                </h3>
                <p className="text-xs text-[#57635C] dark:text-[#9CA3AF] leading-relaxed flex-1">
                  {ep.description}
                </p>
                <div className="mt-4 pt-3 border-t border-[#EFE8DA] dark:border-[#1E2B39] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#17201C] dark:text-[#F1EDE4]">
                    {scholar?.name ?? ep.channelName}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEpisode(ep)}
                    className="text-[#0D4A3A] dark:text-[#3AA37E] font-semibold hover:underline cursor-pointer"
                  >
                    مشاهدة الآن
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Watch History */}
      {historyEpisodes.length > 0 && (
        <section className="mt-12 pt-8 border-t border-[#E5DCCB] dark:border-[#233242]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-2xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
              سجل المشاهدة الأخير
            </h2>
            <button
              type="button"
              onClick={onClearHistory}
              className="text-xs text-[#9B2C2C] dark:text-[#F87171] inline-flex items-center gap-1 cursor-pointer hover:underline"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>مسح السجل</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {historyEpisodes.slice(0, 6).map((ep) => (
              <button
                key={ep.id}
                type="button"
                onClick={() => openEpisode(ep)}
                className="px-3.5 py-2 rounded-md border border-[#E5DCCB] dark:border-[#233242] bg-[#FFFFFF] dark:bg-[#131D27] text-xs font-medium text-[#17201C] dark:text-[#F1EDE4] cursor-pointer hover:border-[#0D4A3A]"
              >
                {ep.title}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Episode Modal */}
      {activeEpisode && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1219]/75 backdrop-blur-sm"
          onClick={() => setActiveEpisode(null)}
        >
          <div
            className="w-full max-w-3xl rounded-xl border border-[#233242] bg-[#131D27] text-[#FAF7F0] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#233242]">
              <h3 className="font-serif text-lg font-bold truncate">{activeEpisode.title}</h3>
              <button
                type="button"
                onClick={() => setActiveEpisode(null)}
                aria-label="إغلاق المشغل"
                className="p-1.5 rounded-md hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                title={activeEpisode.title}
                src={`https://www.youtube.com/embed/${activeEpisode.youtubeId}?rel=0`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#D1D5DB] leading-relaxed">{activeEpisode.description}</p>
              <a
                href={activeEpisode.externalUrl ?? `https://www.youtube.com/results?search_query=${encodeURIComponent(activeEpisode.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-md bg-[#D4AF5A] text-[#0B1219] text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>بحث على يوتيوب</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
