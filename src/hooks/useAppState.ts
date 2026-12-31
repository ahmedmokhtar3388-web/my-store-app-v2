import { useCallback, useEffect, useState } from 'react';
import {
  AppDatabase,
  Bookmark,
  KhatmahReminderConfig,
  SalawatReminderConfig,
  SalawatStats,
  WatchHistoryEntry,
} from '../types';
import { SEED_DATABASE } from '../data/seedData';
import { computeStreak, getTodayKey } from '../utils/khatmah';
import {
  DEFAULT_SALAWAT_REMINDER,
  createEmptySalawatStats,
  incrementSalawatStats,
  normalizeSalawatInterval,
  normalizeSalawatStats,
  resetSalawatStats,
} from '../utils/salawat';

const BOOKMARKS_KEY = 'mishkat_bookmarks_v1';
const FAV_DUAS_KEY = 'mishkat_fav_duas_v1';
const HISTORY_KEY = 'mishkat_watch_history_v1';
const THEME_KEY = 'mishkat_theme';
const MEMORIZED_KEY = 'mishkat_memorized_v2';
const REMINDER_KEY = 'mishkat_khatmah_reminder_v1';
const FAV_RADIO_KEY = 'mishkat_fav_radio_v1';
const TASBEEH_KEY = 'mishkat_tasbeeh_v1';
const QUIZ_BEST_KEY = 'mishkat_quiz_best_v1';
const SALAWAT_STATS_KEY = 'mishkat_salawat_stats_v1';
const SALAWAT_REMINDER_KEY = 'mishkat_salawat_reminder_v1';

const DEFAULT_REMINDER: KhatmahReminderConfig = {
  enabled: false,
  time: '06:30',
  targetDays: 30,
  dailyLabel: 'موعد ورد القرآن اليومي',
  lastCompletedDate: null,
  streak: 0,
  completedDays: [],
  lastNotifiedDate: null,
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useAppState() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const db: AppDatabase = SEED_DATABASE;

  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => loadJson(BOOKMARKS_KEY, []));
  const [favoriteDuaIds, setFavoriteDuaIds] = useState<string[]>(() => loadJson(FAV_DUAS_KEY, []));
  const [watchHistory, setWatchHistory] = useState<WatchHistoryEntry[]>(() => loadJson(HISTORY_KEY, []));
  const [memorizedMap, setMemorizedMap] = useState<Record<number, number[]>>(() =>
    loadJson(MEMORIZED_KEY, {})
  );
  const [khatmahReminder, setKhatmahReminder] = useState<KhatmahReminderConfig>(() => {
    const loaded = loadJson<Partial<KhatmahReminderConfig>>(REMINDER_KEY, {});
    const merged: KhatmahReminderConfig = { ...DEFAULT_REMINDER, ...loaded };
    merged.streak = computeStreak(merged.completedDays);
    return merged;
  });
  const [favoriteRadioIds, setFavoriteRadioIds] = useState<string[]>(() =>
    loadJson(FAV_RADIO_KEY, ['radio-cairo', 'radio-makkah'])
  );
  const [tasbeehStats, setTasbeehStats] = useState<{ total: number; daily: number; dailyDate: string }>(() => {
    const today = getTodayKey();
    const loaded = loadJson(TASBEEH_KEY, { total: 0, daily: 0, dailyDate: today });
    return loaded.dailyDate === today ? loaded : { total: loaded.total || 0, daily: 0, dailyDate: today };
  });
  const [quizBestScore, setQuizBestScore] = useState<number>(() => loadJson(QUIZ_BEST_KEY, 0));
  const [salawatStats, setSalawatStats] = useState<SalawatStats>(() => {
    const today = getTodayKey();
    const loaded = loadJson<Partial<SalawatStats> | null>(SALAWAT_STATS_KEY, null);
    return normalizeSalawatStats(loaded ?? createEmptySalawatStats(today), today);
  });
  const [salawatReminder, setSalawatReminder] = useState<SalawatReminderConfig>(() => {
    const loaded = loadJson<Partial<SalawatReminderConfig>>(SALAWAT_REMINDER_KEY, {});
    return {
      ...DEFAULT_SALAWAT_REMINDER,
      ...loaded,
      intervalMinutes: normalizeSalawatInterval(loaded.intervalMinutes),
    };
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(FAV_DUAS_KEY, JSON.stringify(favoriteDuaIds));
    } catch {
      // ignore
    }
  }, [favoriteDuaIds]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(watchHistory));
    } catch {
      // ignore
    }
  }, [watchHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(MEMORIZED_KEY, JSON.stringify(memorizedMap));
    } catch {
      // ignore
    }
  }, [memorizedMap]);

  useEffect(() => {
    try {
      localStorage.setItem(REMINDER_KEY, JSON.stringify(khatmahReminder));
    } catch {
      // ignore
    }
  }, [khatmahReminder]);

  useEffect(() => {
    try {
      localStorage.setItem(FAV_RADIO_KEY, JSON.stringify(favoriteRadioIds));
    } catch {
      // ignore
    }
  }, [favoriteRadioIds]);

  useEffect(() => {
    try {
      localStorage.setItem(TASBEEH_KEY, JSON.stringify(tasbeehStats));
    } catch {
      // ignore
    }
  }, [tasbeehStats]);

  useEffect(() => {
    try {
      localStorage.setItem(QUIZ_BEST_KEY, JSON.stringify(quizBestScore));
    } catch {
      // ignore
    }
  }, [quizBestScore]);

  useEffect(() => {
    try {
      localStorage.setItem(SALAWAT_STATS_KEY, JSON.stringify(salawatStats));
    } catch {
      // ignore
    }
  }, [salawatStats]);

  useEffect(() => {
    try {
      localStorage.setItem(SALAWAT_REMINDER_KEY, JSON.stringify(salawatReminder));
    } catch {
      // ignore
    }
  }, [salawatReminder]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleBookmark = useCallback((entry: Bookmark) => {
    setBookmarks((prev) => {
      const exists = prev.some(
        (b) => b.surahNumber === entry.surahNumber && b.ayahNumberInSurah === entry.ayahNumberInSurah
      );
      if (exists) {
        return prev.filter(
          (b) => !(b.surahNumber === entry.surahNumber && b.ayahNumberInSurah === entry.ayahNumberInSurah)
        );
      }
      return [entry, ...prev].slice(0, 40);
    });
  }, []);

  const toggleFavoriteDua = useCallback((duaId: string) => {
    setFavoriteDuaIds((prev) =>
      prev.includes(duaId) ? prev.filter((id) => id !== duaId) : [duaId, ...prev]
    );
  }, []);

  const recordWatchedEpisode = useCallback((episodeId: string) => {
    setWatchHistory((prev) => {
      const filtered = prev.filter((item) => item.episodeId !== episodeId);
      return [{ episodeId, watchedAt: new Date().toISOString() }, ...filtered].slice(0, 40);
    });
  }, []);

  const clearWatchHistory = useCallback(() => {
    setWatchHistory([]);
  }, []);

  const toggleMasteredAyah = useCallback((surahNumber: number, ayahNumberInSurah: number) => {
    setMemorizedMap((prev) => {
      const current = new Set(prev[surahNumber] ?? []);
      if (current.has(ayahNumberInSurah)) current.delete(ayahNumberInSurah);
      else current.add(ayahNumberInSurah);
      return {
        ...prev,
        [surahNumber]: Array.from(current).sort((a, b) => a - b),
      };
    });
  }, []);

  const setSurahMastery = useCallback((surahNumber: number, ayahCount: number, mastered: boolean) => {
    setMemorizedMap((prev) => ({
      ...prev,
      [surahNumber]: mastered ? Array.from({ length: ayahCount }, (_, i) => i + 1) : [],
    }));
  }, []);

  const updateKhatmahReminder = useCallback((patch: Partial<KhatmahReminderConfig>) => {
    setKhatmahReminder((prev) => {
      const next = { ...prev, ...patch };
      next.streak = computeStreak(next.completedDays);
      return next;
    });
  }, []);

  const toggleTodayWird = useCallback(() => {
    const today = getTodayKey();
    setKhatmahReminder((prev) => {
      const exists = prev.completedDays.includes(today);
      const completedDays = exists
        ? prev.completedDays.filter((d) => d !== today)
        : [today, ...prev.completedDays].slice(0, 365);
      return {
        ...prev,
        completedDays,
        lastCompletedDate: exists ? prev.lastCompletedDate : today,
        streak: computeStreak(completedDays),
      };
    });
  }, []);

  const toggleFavoriteRadio = useCallback((stationId: string) => {
    setFavoriteRadioIds((prev) =>
      prev.includes(stationId) ? prev.filter((id) => id !== stationId) : [stationId, ...prev]
    );
  }, []);

  const incrementTasbeeh = useCallback((delta = 1) => {
    const today = getTodayKey();
    setTasbeehStats((prev) => {
      const baseDaily = prev.dailyDate === today ? prev.daily : 0;
      return {
        total: prev.total + delta,
        daily: baseDaily + delta,
        dailyDate: today,
      };
    });
  }, []);

  const recordQuizScore = useCallback((score: number) => {
    setQuizBestScore((prev) => (score > prev ? score : prev));
  }, []);

  const incrementSalawat = useCallback((delta = 1) => {
    const today = getTodayKey();
    setSalawatStats((prev) => incrementSalawatStats(prev, today, delta));
  }, []);

  const resetSalawat = useCallback((scope: 'daily' | 'all') => {
    const today = getTodayKey();
    setSalawatStats((prev) => resetSalawatStats(prev, scope, today));
  }, []);

  const updateSalawatReminder = useCallback((patch: Partial<SalawatReminderConfig>) => {
    setSalawatReminder((prev) => ({ ...prev, ...patch }));
  }, []);

  return {
    theme,
    toggleTheme,
    db,
    bookmarks,
    toggleBookmark,
    favoriteDuaIds,
    toggleFavoriteDua,
    watchHistory,
    recordWatchedEpisode,
    clearWatchHistory,
    memorizedMap,
    toggleMasteredAyah,
    setSurahMastery,
    khatmahReminder,
    updateKhatmahReminder,
    toggleTodayWird,
    favoriteRadioIds,
    toggleFavoriteRadio,
    tasbeehStats,
    incrementTasbeeh,
    quizBestScore,
    recordQuizScore,
    salawatStats,
    incrementSalawat,
    resetSalawat,
    salawatReminder,
    updateSalawatReminder,
  };
}
