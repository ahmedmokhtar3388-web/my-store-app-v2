/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Check, Pause, Play, Radio, X } from 'lucide-react';
import { RadioStation, SearchResult, SectionId } from './types';
import { useAppState } from './hooks/useAppState';
import { getTodayKey } from './utils/khatmah';
import { shouldTriggerSalawatReminder } from './utils/salawat';
import {
  isNativeNotificationPlatform,
  subscribeSalawatNotificationTap,
  syncSalawatLocalNotifications,
} from './utils/salawatNotifications';
import {
  DEFAULT_SALAWAT_NOTIFICATION_BODY,
} from './data/salawatData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { HomeView } from './components/HomeView';
import { QuranView } from './components/QuranView';
import { AdhkarView } from './components/AdhkarView';
import { DuasView } from './components/DuasView';
import { RadioView } from './components/RadioView';
import { KhatmahView } from './components/KhatmahView';
import { OasisView } from './components/OasisView';
import { MediaView } from './components/MediaView';
import { StoriesView } from './components/StoriesView';
import { LibraryView } from './components/LibraryView';
import { GreetingCardsView } from './components/GreetingCardsView';

export default function App() {
  const {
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
  } = useAppState();

  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchSeed, setSearchSeed] = useState('');

  const [quranSurahTarget, setQuranSurahTarget] = useState<number | null>(null);
  const [adhkarCatTarget, setAdhkarCatTarget] = useState<string | null>(null);
  const [duaCatTarget, setDuaCatTarget] = useState<string | null>(null);
  const [mediaTarget, setMediaTarget] = useState<string | null>(null);
  const [storyTarget, setStoryTarget] = useState<string | null>(null);
  const [bookTarget, setBookTarget] = useState<string | null>(null);

  // Global persistent Radio state
  const radioAudioRef = useRef<HTMLAudioElement | null>(null);
  const [radioStation, setRadioStation] = useState<RadioStation | null>(null);
  const [radioPlaying, setRadioPlaying] = useState(false);
  const [radioLoading, setRadioLoading] = useState(false);
  const [radioError, setRadioError] = useState<string | null>(null);
  const [radioVolume, setRadioVolume] = useState(0.85);
  const [radioMuted, setRadioMuted] = useState(false);
  const [sleepSecondsLeft, setSleepSecondsLeft] = useState<number | null>(null);

  // Daily Khatmah in-app reminder banner
  const [reminderBannerOpen, setReminderBannerOpen] = useState(false);

  // Salawat in-app gentle reminder banner
  const [salawatBanner, setSalawatBanner] = useState<{ open: boolean; isFridaySpecial: boolean }>({
    open: false,
    isFridaySpecial: false,
  });

  useEffect(() => {
    if (radioAudioRef.current) {
      radioAudioRef.current.volume = radioMuted ? 0 : radioVolume;
    }
  }, [radioVolume, radioMuted]);

  useEffect(() => {
    if (sleepSecondsLeft === null) return;
    if (sleepSecondsLeft <= 0) {
      if (radioAudioRef.current) radioAudioRef.current.pause();
      setRadioPlaying(false);
      setSleepSecondsLeft(null);
      return;
    }
    const id = setInterval(() => {
      setSleepSecondsLeft((prev) => (prev === null ? null : Math.max(0, prev - 1)));
    }, 1000);
    return () => clearInterval(id);
  }, [sleepSecondsLeft]);

  // Local daily Khatmah reminder scheduler
  useEffect(() => {
    if (!khatmahReminder.enabled) return;

    const check = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const today = getTodayKey(now);

      if (
        currentHHMM === khatmahReminder.time &&
        khatmahReminder.lastNotifiedDate !== today &&
        !khatmahReminder.completedDays.includes(today)
      ) {
        updateKhatmahReminder({ lastNotifiedDate: today });
        setReminderBannerOpen(true);
      }
    };

    check();
    const id = setInterval(check, 20_000);
    return () => clearInterval(id);
  }, [
    khatmahReminder.enabled,
    khatmahReminder.time,
    khatmahReminder.lastNotifiedDate,
    khatmahReminder.completedDays,
    updateKhatmahReminder,
  ]);

  // Sync native Capacitor background schedule silently on startup & handle notification taps
  useEffect(() => {
    if (!isNativeNotificationPlatform()) return;
    syncSalawatLocalNotifications(salawatReminder, DEFAULT_SALAWAT_NOTIFICATION_BODY, {
      requestPermissionIfNeeded: false,
    }).catch(() => {});
  }, [salawatReminder.enabled, salawatReminder.intervalMinutes, salawatReminder.fridayReminderEnabled]);

  useEffect(() => {
    let cleanup: (() => void) | null = null;
    subscribeSalawatNotificationTap(() => {
      setAdhkarCatTarget('salawat');
      setActiveSection('adhkar');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }).then((fn) => {
      cleanup = fn;
    });
    return () => {
      cleanup?.();
    };
  }, []);

  // Local Salawat periodic & special Friday reminder scheduler (web/in-app fallback)
  useEffect(() => {
    const checkSalawat = () => {
      const nowMs = Date.now();
      const result = shouldTriggerSalawatReminder(salawatReminder, nowMs);
      if (!result.trigger) return;

      updateSalawatReminder({ lastNotifiedAt: nowMs });
      setSalawatBanner({ open: true, isFridaySpecial: result.isFridaySpecial });

      // Skip browser Notification popup when Capacitor native alarms handle background alerts
      if (isNativeNotificationPlatform()) return;

      // Respect browser notification permission strictly
      try {
        if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted') {
          const title = result.isFridaySpecial
            ? 'جمعة مباركة — أكثر من الصلاة على النبي ﷺ'
            : 'تذكير بالصلاة على النبي ﷺ';
          new window.Notification(title, {
            body: DEFAULT_SALAWAT_NOTIFICATION_BODY,
            tag: 'mishkat-salawat-reminder',
          });
        }
      } catch {
        // Fallback silently to in-app banner only
      }
    };

    const id = setInterval(checkSalawat, 30_000);
    return () => clearInterval(id);
  }, [salawatReminder, updateSalawatReminder]);

  const handlePlayStation = useCallback((station: RadioStation) => {
    const audio = radioAudioRef.current;
    if (!audio) return;
    setRadioError(null);
    setRadioLoading(true);
    setRadioStation(station);
    audio.src = station.streamUrl;
    audio.play().then(
      () => {
        setRadioLoading(false);
        setRadioPlaying(true);
      },
      () => {
        setRadioLoading(false);
        setRadioPlaying(false);
        setRadioError('تعذر الاتصال بالبث المباشر لهذه الإذاعة حاليًا، يرجى المحاولة مجددًا أو اختيار إذاعة أخرى.');
      }
    );
  }, []);

  const handleToggleRadioPlay = useCallback(() => {
    const audio = radioAudioRef.current;
    if (!audio || !radioStation) return;
    if (radioPlaying) {
      audio.pause();
      setRadioPlaying(false);
    } else {
      setRadioError(null);
      setRadioLoading(true);
      audio.play().then(
        () => {
          setRadioLoading(false);
          setRadioPlaying(true);
        },
        () => {
          setRadioLoading(false);
          setRadioPlaying(false);
          setRadioError('تعذر استئناف البث المباشر حاليًا.');
        }
      );
    }
  }, [radioPlaying, radioStation]);

  const handleCloseRadioMini = useCallback(() => {
    if (radioAudioRef.current) radioAudioRef.current.pause();
    setRadioPlaying(false);
    setRadioStation(null);
    setSleepSecondsLeft(null);
  }, []);

  const navigateClean = (section: SectionId) => {
    setActiveSection(section);
    if (section !== 'quran') setQuranSurahTarget(null);
    if (section !== 'adhkar') setAdhkarCatTarget(null);
    if (section !== 'duas') setDuaCatTarget(null);
    if (section !== 'media') setMediaTarget(null);
    if (section !== 'stories') setStoryTarget(null);
    if (section !== 'library') setBookTarget(null);
  };

  const handleOpenSearch = (initialQuery = '') => {
    setSearchSeed(initialQuery);
    setSearchOpen(true);
  };

  const handleSelectSearchResult = (res: SearchResult) => {
    if (res.section === 'quran') {
      setQuranSurahTarget(typeof res.targetId === 'number' ? res.targetId : null);
    } else if (res.section === 'adhkar') {
      setAdhkarCatTarget(typeof res.targetId === 'string' ? res.targetId : null);
    } else if (res.section === 'duas') {
      setDuaCatTarget(typeof res.targetId === 'string' ? res.targetId : null);
    } else if (res.section === 'media') {
      setMediaTarget(typeof res.targetId === 'string' ? res.targetId : null);
    } else if (res.section === 'stories') {
      setStoryTarget(typeof res.targetId === 'string' ? res.targetId : null);
    } else if (res.section === 'library') {
      setBookTarget(typeof res.targetId === 'string' ? res.targetId : null);
    }
    setActiveSection(res.section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showRadioMiniPlayer = Boolean(
    radioStation && activeSection !== 'radio' && activeSection !== 'quran'
  );

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-[#FAF7F0] dark:bg-[#0B1219] text-[#17201C] dark:text-[#F1EDE4] transition-colors duration-200 islamic-lattice text-right"
    >
      {/* Persistent background audio element for Islamic Radio */}
      <audio
        ref={radioAudioRef}
        preload="none"
        onPlaying={() => {
          setRadioLoading(false);
          setRadioPlaying(true);
        }}
        onWaiting={() => setRadioLoading(true)}
        onError={() => {
          setRadioLoading(false);
          setRadioPlaying(false);
          if (radioStation) {
            setRadioError('انقطع البث أو تعذر تحميل الإذاعة في الوقت الحالي.');
          }
        }}
      />

      <Navbar
        activeSection={activeSection}
        onNavigate={navigateClean}
        onOpenSearch={() => handleOpenSearch('')}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* In-app daily Khatmah reminder banner */}
      {reminderBannerOpen && (
        <div
          role="alert"
          className="border-b border-[#D4AF5A]/50 bg-[#0D4A3A] text-[#FAF7F0] px-4 py-3"
        >
          <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-[#D4AF5A] shrink-0" />
              <span>
                <strong>{khatmahReminder.dailyLabel}:</strong> حان وقت وردك اليومي من القرآن الكريم.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  toggleTodayWird();
                  setReminderBannerOpen(false);
                }}
                className="px-3 py-1.5 rounded-md bg-[#D4AF5A] text-[#0B1219] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>أتممت اليوم</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setReminderBannerOpen(false);
                  navigateClean('quran');
                }}
                className="px-3 py-1.5 rounded-md border border-[#FAF7F0]/30 text-xs cursor-pointer"
              >
                فتح المصحف
              </button>
              <button
                type="button"
                onClick={() => setReminderBannerOpen(false)}
                aria-label="إغلاق التذكير"
                className="p-1 text-[#E5D7B8] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-app Salawat gentle reminder banner */}
      {salawatBanner.open && (
        <div
          role="status"
          className="border-b border-[#D4AF5A]/50 bg-[#0B3E31] dark:bg-[#102620] text-[#FAF7F0] px-4 py-3"
        >
          <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-[#D4AF5A] shrink-0" />
              <span>
                <strong>
                  {salawatBanner.isFridaySpecial
                    ? 'يوم الجمعة المبارك:'
                    : 'تذكير لطيف:'}
                </strong>{' '}
                عطّر لسانك بالصلاة على النبي ﷺ — اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  incrementSalawat(1);
                  setSalawatBanner({ open: false, isFridaySpecial: false });
                }}
                className="px-3 py-1.5 rounded-md bg-[#D4AF5A] text-[#0B1219] text-xs font-bold cursor-pointer"
              >
                صلّيت (+1)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSalawatBanner({ open: false, isFridaySpecial: false });
                  setAdhkarCatTarget('salawat');
                  setActiveSection('adhkar');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3 py-1.5 rounded-md border border-[#FAF7F0]/30 text-xs cursor-pointer"
              >
                فتح العدّاد
              </button>
              <button
                type="button"
                onClick={() => setSalawatBanner({ open: false, isFridaySpecial: false })}
                aria-label="إغلاق تذكير الصلاة على النبي"
                className="p-1 text-[#E5D7B8] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main className={`flex-1 ${showRadioMiniPlayer ? 'pb-20' : ''}`}>
        {activeSection === 'home' && (
          <HomeView
            db={db}
            onNavigate={navigateClean}
            onOpenSearch={handleOpenSearch}
            onOpenSurah={(num) => {
              setQuranSurahTarget(num);
              setActiveSection('quran');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onPlayEpisode={(ep) => {
              setMediaTarget(ep.id);
              setActiveSection('media');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            salawatStats={salawatStats}
            salawatReminder={salawatReminder}
            onIncrementSalawat={incrementSalawat}
            onResetSalawat={resetSalawat}
            onUpdateSalawatReminder={updateSalawatReminder}
            onOpenSalawatFull={() => {
              setAdhkarCatTarget('salawat');
              setActiveSection('adhkar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeSection === 'quran' && (
          <QuranView
            initialSurah={quranSurahTarget}
            bookmarks={bookmarks}
            onToggleBookmark={toggleBookmark}
            memorizedMap={memorizedMap}
            onToggleMasteredAyah={toggleMasteredAyah}
          />
        )}

        {activeSection === 'adhkar' && (
          <AdhkarView
            adhkar={db.adhkar}
            initialCategoryId={adhkarCatTarget}
            salawatStats={salawatStats}
            salawatReminder={salawatReminder}
            onIncrementSalawat={incrementSalawat}
            onResetSalawat={resetSalawat}
            onUpdateSalawatReminder={updateSalawatReminder}
          />
        )}

        {activeSection === 'duas' && (
          <DuasView
            duas={db.duas}
            favoriteIds={favoriteDuaIds}
            onToggleFavorite={toggleFavoriteDua}
            initialCategoryId={duaCatTarget}
          />
        )}

        {activeSection === 'radio' && (
          <RadioView
            currentStation={radioStation}
            isPlaying={radioPlaying}
            isLoading={radioLoading}
            error={radioError}
            volume={radioVolume}
            isMuted={radioMuted}
            sleepSecondsLeft={sleepSecondsLeft}
            favoriteIds={favoriteRadioIds}
            onPlayStation={handlePlayStation}
            onTogglePlay={handleToggleRadioPlay}
            onVolumeChange={(v) => {
              setRadioMuted(v === 0);
              setRadioVolume(v);
            }}
            onToggleMute={() => setRadioMuted((m) => !m)}
            onSetSleepTimer={(mins) => setSleepSecondsLeft(mins === null ? null : mins * 60)}
            onToggleFavorite={toggleFavoriteRadio}
          />
        )}

        {activeSection === 'khatmah' && (
          <KhatmahView
            memorizedMap={memorizedMap}
            onToggleMasteredAyah={toggleMasteredAyah}
            onSetSurahMastery={setSurahMastery}
            khatmahReminder={khatmahReminder}
            onUpdateReminder={updateKhatmahReminder}
            onToggleTodayWird={toggleTodayWird}
            onOpenSurah={(num) => {
              setQuranSurahTarget(num);
              setActiveSection('quran');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeSection === 'oasis' && (
          <OasisView
            tasbeehStats={tasbeehStats}
            onIncrementTasbeeh={incrementTasbeeh}
            quizBestScore={quizBestScore}
            onRecordQuizScore={recordQuizScore}
          />
        )}

        {activeSection === 'media' && (
          <MediaView
            scholars={db.scholars}
            series={db.series}
            episodes={db.episodes}
            watchHistory={watchHistory}
            onWatchEpisode={recordWatchedEpisode}
            onClearHistory={clearWatchHistory}
            initialTarget={mediaTarget}
          />
        )}

        {activeSection === 'stories' && (
          <StoriesView stories={db.stories} initialStoryId={storyTarget} />
        )}

        {activeSection === 'library' && (
          <LibraryView books={db.books} initialBookId={bookTarget} />
        )}

        {activeSection === 'cards' && <GreetingCardsView />}
      </main>

      <Footer onNavigate={navigateClean} />

      {/* Persistent Global Radio Mini-Player */}
      {showRadioMiniPlayer && radioStation && (
        <div
          dir="rtl"
          className="fixed bottom-0 inset-x-0 z-30 border-t border-[#0A3B2E] dark:border-[#233242] bg-[#0D4A3A]/95 dark:bg-[#0D1A18]/95 text-[#FAF7F0] backdrop-blur-md"
        >
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigateClean('radio')}
              className="flex items-center gap-3 min-w-0 cursor-pointer text-right"
            >
              <Radio className="w-4 h-4 text-[#D4AF5A] shrink-0" />
              <div className="truncate">
                <div className="text-sm font-medium truncate">{radioStation.name}</div>
                <div className="text-[11px] text-[#DCE7E2] truncate">
                  {radioLoading ? 'جارٍ الاتصال…' : radioPlaying ? 'بث مباشر الآن' : 'متوقف مؤقتًا'}
                </div>
              </div>
            </button>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleToggleRadioPlay}
                aria-label={radioPlaying ? 'إيقاف الإذاعة مؤقتًا' : 'تشغيل الإذاعة'}
                className="h-9 px-3.5 rounded-md bg-[#D4AF5A] text-[#0B1219] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {radioPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{radioPlaying ? 'إيقاف' : 'تشغيل'}</span>
              </button>
              <button
                type="button"
                onClick={handleCloseRadioMini}
                aria-label="إغلاق مشغل الإذاعة"
                className="h-9 w-9 rounded-md border border-[#FAF7F0]/20 inline-flex items-center justify-center hover:bg-[#FAF7F0]/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        db={db}
        initialQuery={searchSeed}
        onSelectResult={handleSelectSearchResult}
      />
    </div>
  );
}
