export type SectionId =
  | 'home'
  | 'quran'
  | 'adhkar'
  | 'duas'
  | 'radio'
  | 'khatmah'
  | 'oasis'
  | 'media'
  | 'stories'
  | 'library'
  | 'cards';

export interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  revelationType: 'Meccan' | 'Medinan';
  ayahCount: number;
  juz: number;
  pageStart: number;
}

export interface JuzMeta {
  number: number;
  name: string;
  startSurah: number;
  startAyah: number;
}

export interface AyahItem {
  number: number; // global ayah number (1..6236)
  numberInSurah: number;
  text: string;
  tafsir?: string;
}

export interface Reciter {
  id: string;
  name: string;
  style: string;
  fullSurahBaseUrl: string;
  everyAyahFolder?: string;
  availableSurahs?: number[];
  surahUrlMap?: Record<number, string>;
  supportsAyahByAyah?: boolean;
}

export interface Bookmark {
  surahNumber: number;
  surahName: string;
  ayahNumberInSurah: number;
  ayahSnippet: string;
  savedAt: string;
}

export interface DhikrItem {
  id: string;
  categoryId: string;
  text: string;
  reference: string;
  count: number;
  virtue?: string;
}

export interface DhikrCategory {
  id: string;
  title: string;
  description: string;
}

export interface DuaItem {
  id: string;
  categoryId: string;
  title: string;
  text: string;
  source: string;
}

export interface DuaCategory {
  id: string;
  title: string;
}

export interface RadioStation {
  id: string;
  name: string;
  category: 'قرآن كريم' | 'قراء' | 'تفسير وسيرة' | 'رقائق وأدعية';
  description: string;
  streamUrl: string;
  country: string;
}

export interface KhatmahReminderConfig {
  enabled: boolean;
  time: string; // "HH:MM" 24-hour
  targetDays: number; // e.g., 30, 45, 60, 90
  dailyLabel: string;
  lastCompletedDate: string | null; // YYYY-MM-DD
  streak: number;
  completedDays: string[]; // list of YYYY-MM-DD
  lastNotifiedDate: string | null;
}

export interface Scholar {
  id: string;
  name: string;
  title: string;
  bio: string;
  avatarUrl?: string;
  accentColor: string;
  initials: string;
}

export interface VideoSeries {
  id: string;
  title: string;
  topic: MediaTopic;
  scholarId: string;
  description: string;
  playlistUrl?: string;
}

export type MediaTopic =
  | 'سيرة نبوية'
  | 'تفسير القرآن'
  | 'قصص الأنبياء'
  | 'تزكية ورقائق'
  | 'فقه وعقيدة';

export interface VideoEpisode {
  id: string;
  title: string;
  scholarId: string;
  seriesId: string;
  topic: MediaTopic;
  youtubeId: string;
  duration: string;
  publishedAt: string;
  description: string;
  channelName?: string;
  externalUrl?: string;
}

export interface WatchHistoryEntry {
  episodeId: string;
  watchedAt: string;
}

export type StoryCategory =
  | 'قصص الأنبياء'
  | 'قصص الصحابة'
  | 'قصص القرآن'
  | 'قصص التابعين'
  | 'مواقف وعبر';

export interface StoryChapter {
  heading: string;
  paragraphs: string[];
}

export interface Story {
  id: string;
  title: string;
  category: StoryCategory;
  excerpt: string;
  content: string[];
  chapters?: StoryChapter[];
  source?: string;
  lesson: string;
  readMinutes: number;
  coverImage?: string;
  createdAt: string;
}

export type BookCategory =
  | 'قصص دينية'
  | 'تفسير'
  | 'علوم القرآن'
  | 'حديث'
  | 'سيرة'
  | 'تاريخ إسلامي'
  | 'عقيدة'
  | 'فقه'
  | 'رقائق'
  | 'الأسرة والتربية'
  | 'الأدب واللغة'
  | 'كتب للناشئة';

export interface Book {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
  description: string;
  pages: number;
  pdfUrl?: string;
  externalUrl?: string;
  coverImage?: string;
  coverTone: string;
  sampleChapters: { heading: string; paragraphs: string[] }[];
}

export interface PrayerCity {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  tzOffset: number;
}

export interface PrayerSchedule {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  nextPrayer: {
    key: string;
    name: string;
    time: string;
    minutesRemaining: number;
  };
}

export interface AppDatabase {
  adhkar: DhikrItem[];
  duas: DuaItem[];
  scholars: Scholar[];
  series: VideoSeries[];
  episodes: VideoEpisode[];
  stories: Story[];
  books: Book[];
}

export interface SearchResult {
  id: string;
  section: SectionId;
  sectionLabel: string;
  title: string;
  subtitle: string;
  targetId?: string | number;
}

export interface QuizQuestion {
  id: string;
  category: 'قرآن' | 'أنبياء' | 'سيرة' | 'أذكار وفقه';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AllahName {
  number: number;
  name: string;
  meaning: string;
}

export type GreetingCardCategory = 'ramadan' | 'eid' | 'friday' | 'general';

export type GreetingCardSize = 'square' | 'story';

export type GreetingCardNameColor = 'gold' | 'white' | 'black';

export type GreetingCardNameFont = 'amiri-bold' | 'amiri-classic' | 'cairo';

export type GreetingCardThemeId = 'original' | 'royal-emerald' | 'midnight-navy' | 'warm-ivory';

export type GreetingCardMotif =
  | 'lantern'
  | 'arch'
  | 'filigree'
  | 'rosette'
  | 'mihrab'
  | 'sunburst'
  | 'lattice'
  | 'arabesque';

export interface GreetingCardPalette {
  bgTop: string;
  bgBottom: string;
  bgRadial: string;
  border: string;
  accent: string;
  text: string;
  muted: string;
  watermark: string;
}

export interface GreetingCard {
  id: string;
  title: string;
  kicker: string;
  category: GreetingCardCategory;
  text: string;
  reference: string;
  motif: GreetingCardMotif;
  palette: GreetingCardPalette;
  defaultNameColor: GreetingCardNameColor;
  isLight?: boolean;
}

export type SalawatIntervalMinutes = 15 | 30 | 60 | 180;

export interface SalawatFormula {
  id: string;
  title: string;
  text: string;
  reference: string;
  virtue: string;
  recommendedCount: number;
  audioUrl?: string;
  audioLabel?: string;
  audioDuration?: string;
}

export interface SalawatStats {
  total: number;
  daily: number;
  dailyDate: string; // YYYY-MM-DD
}

export interface SalawatReminderConfig {
  enabled: boolean;
  intervalMinutes: SalawatIntervalMinutes;
  fridayReminderEnabled: boolean;
  lastNotifiedAt: number | null; // epoch ms
  selectedFormulaId: string;
  hapticEnabled: boolean;
}

