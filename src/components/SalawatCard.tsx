import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  BellOff,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Vibrate,
  Volume2,
} from 'lucide-react';
import {
  SalawatIntervalMinutes,
  SalawatReminderConfig,
  SalawatStats,
} from '../types';
import {
  DEFAULT_SALAWAT_NOTIFICATION_BODY,
  SALAWAT_FORMULAS,
  SALAWAT_GOAL_OPTIONS,
  SALAWAT_INTERVAL_OPTIONS,
} from '../data/salawatData';
import {
  SalawatNotificationPermission,
  formatSalawatIntervalLabel,
  formatSalawatReminderStatus,
  getNotificationPermissionStatus,
  isFridayDate,
  triggerGentleHaptic,
} from '../utils/salawat';
import {
  cancelSalawatLocalNotifications,
  checkSalawatNotificationPermission,
  isNativeNotificationPlatform,
  requestSalawatNotificationPermission,
  syncSalawatLocalNotifications,
} from '../utils/salawatNotifications';

interface SalawatCardProps {
  variant: 'home' | 'full';
  stats: SalawatStats;
  reminder: SalawatReminderConfig;
  onIncrement: (delta?: number) => void;
  onReset: (scope: 'daily' | 'all') => void;
  onUpdateReminder: (patch: Partial<SalawatReminderConfig>) => void;
  onOpenFull?: () => void;
}

export function SalawatCard({
  variant,
  stats,
  reminder,
  onIncrement,
  onReset,
  onUpdateReminder,
  onOpenFull,
}: SalawatCardProps) {
  const [dailyGoal, setDailyGoal] = useState<number>(33);
  const [pulseActive, setPulseActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [notifPermission, setNotifPermission] = useState<SalawatNotificationPermission>(() =>
    getNotificationPermissionStatus()
  );
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());

  // Optional audio player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioStatus, setAudioStatus] = useState<'idle' | 'loading' | 'playing' | 'paused' | 'error'>('idle');
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [loadedAudioUrl, setLoadedAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let active = true;
    checkSalawatNotificationPermission().then((perm) => {
      if (active) setNotifPermission(perm);
    });
    return () => {
      active = false;
    };
  }, []);

  // Stop audio when unmounting cleanly
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, []);

  const currentIndex = useMemo(() => {
    const idx = SALAWAT_FORMULAS.findIndex((f) => f.id === reminder.selectedFormulaId);
    return idx >= 0 ? idx : 0;
  }, [reminder.selectedFormulaId]);

  const formula = SALAWAT_FORMULAS[currentIndex];
  const isFridayToday = isFridayDate(new Date(nowTick));

  // If the user switches to a formula with a different audio track while playing/loading, stop cleanly
  useEffect(() => {
    if (loadedAudioUrl && formula.audioUrl !== loadedAudioUrl) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setLoadedAudioUrl(null);
      setAudioStatus('idle');
      setAudioProgress(0);
      setAudioDuration(0);
    }
  }, [formula.audioUrl, loadedAudioUrl]);

  const handleSelectFormulaByIndex = (nextIdx: number) => {
    const wrapped = (nextIdx + SALAWAT_FORMULAS.length) % SALAWAT_FORMULAS.length;
    onUpdateReminder({ selectedFormulaId: SALAWAT_FORMULAS[wrapped].id });
  };

  const handleTapCounter = () => {
    onIncrement(1);
    triggerGentleHaptic(reminder.hapticEnabled);
    setPulseActive(true);
    setTimeout(() => setPulseActive(false), 180);
  };

  const handleCopyFormula = async () => {
    try {
      await navigator.clipboard.writeText(formula.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard may be unavailable
    }
  };

  const handleToggleAudio = () => {
    const audio = audioRef.current;
    if (!audio || !formula.audioUrl) return;

    if (audioStatus === 'playing') {
      audio.pause();
      setAudioStatus('paused');
      return;
    }

    if (loadedAudioUrl !== formula.audioUrl || audioStatus === 'error') {
      audio.src = formula.audioUrl;
      audio.load();
      setLoadedAudioUrl(formula.audioUrl);
      setAudioProgress(0);
      setAudioDuration(0);
    }

    setAudioStatus('loading');
    audio.play().then(
      () => {
        setAudioStatus('playing');
      },
      () => {
        setAudioStatus('error');
      }
    );
  };

  const showTempFeedback = (message: string) => {
    setNotifFeedback(message);
    setTimeout(() => setNotifFeedback((prev) => (prev === message ? null : prev)), 5000);
  };

  const handleRequestNotifications = async () => {
    const { permission, mode } = await requestSalawatNotificationPermission();
    setNotifPermission(permission);
    if (permission === 'granted') {
      if (mode === 'native') {
        const res = await syncSalawatLocalNotifications(
          reminder,
          DEFAULT_SALAWAT_NOTIFICATION_BODY,
          { requestPermissionIfNeeded: false }
        );
        showTempFeedback(
          res.scheduledCount > 0
            ? 'تم منح صلاحية إشعارات أندرويد وجدولة التذكير في الخلفية بنجاح.'
            : 'تم منح صلاحية الإشعارات بنجاح. فعّل التذكير لبدء الجدولة.'
        );
      } else {
        showTempFeedback('تم منح صلاحية الإشعارات بنجاح. ستصلك التذكيرات وفق الإعدادات المحددة.');
      }
    } else if (permission === 'denied') {
      showTempFeedback(
        mode === 'native'
          ? 'تم رفض صلاحية الإشعارات من إعدادات الجهاز؛ سيعمل التذكير داخل التطبيق فقط.'
          : 'تم رفض صلاحية إشعارات المتصفح؛ يمكنك تفعيلها من إعدادات الموقع أو الاكتفاء بالتنبيه داخل التطبيق.'
      );
    } else {
      showTempFeedback('متصفحك لا يدعم إشعارات النظام؛ سيعمل التذكير داخل التطبيق بهدوء.');
    }
  };

  const handleToggleEnabled = async () => {
    const nextEnabled = !reminder.enabled;
    const nextConfig: SalawatReminderConfig = {
      ...reminder,
      enabled: nextEnabled,
      lastNotifiedAt: nextEnabled ? Date.now() : reminder.lastNotifiedAt,
    };
    const intervalLabel = formatSalawatIntervalLabel(reminder.intervalMinutes);

    if (!nextEnabled) {
      onUpdateReminder({ enabled: false });
      await cancelSalawatLocalNotifications();
      // Keep weekly Friday notification if enabled on native Android
      if (reminder.fridayReminderEnabled && isNativeNotificationPlatform()) {
        await syncSalawatLocalNotifications(nextConfig, DEFAULT_SALAWAT_NOTIFICATION_BODY, {
          requestPermissionIfNeeded: false,
        });
      }
      showTempFeedback('تم إيقاف التذكير الدوري وإلغاء الجدولة السابقة فورًا.');
      return;
    }

    onUpdateReminder({
      enabled: true,
      lastNotifiedAt: nextConfig.lastNotifiedAt,
    });

    const result = await syncSalawatLocalNotifications(
      nextConfig,
      DEFAULT_SALAWAT_NOTIFICATION_BODY,
      { requestPermissionIfNeeded: true }
    );
    setNotifPermission(result.permission);

    if (result.mode === 'native') {
      if (result.permission === 'granted' && result.scheduledCount > 0) {
        showTempFeedback(
          `تم تفعيل إشعارات الخلفية (${intervalLabel}) مع الصوت والاهتزاز حتى عند إغلاق التطبيق.`
        );
      } else if (result.permission === 'denied') {
        showTempFeedback(
          'تم حفظ اختيارك لكن إذن إشعارات أندرويد مرفوض؛ يرجى السماح بها من إعدادات التطبيق.'
        );
      } else {
        showTempFeedback(result.error || `تم حفظ تذكير ${intervalLabel} داخل التطبيق.`);
      }
    } else {
      showTempFeedback(
        result.permission === 'granted'
          ? `تم تفعيل التذكير (${intervalLabel}) داخل التطبيق وإشعارات المتصفح.`
          : `تم تفعيل التذكير (${intervalLabel}) داخل التطبيق. إشعارات الخلفية الكاملة تعمل عند التثبيت كتطبيق أندرويد.`
      );
    }
  };

  const handleSelectInterval = async (minutes: SalawatIntervalMinutes) => {
    const nextConfig: SalawatReminderConfig = {
      ...reminder,
      intervalMinutes: minutes,
      lastNotifiedAt: reminder.enabled ? Date.now() : null,
    };
    const label = formatSalawatIntervalLabel(minutes);
    onUpdateReminder({
      intervalMinutes: minutes,
      lastNotifiedAt: nextConfig.lastNotifiedAt,
    });

    if (reminder.enabled) {
      const result = await syncSalawatLocalNotifications(
        nextConfig,
        DEFAULT_SALAWAT_NOTIFICATION_BODY,
        { requestPermissionIfNeeded: false }
      );
      setNotifPermission(result.permission);
      if (result.mode === 'native' && result.permission === 'granted') {
        showTempFeedback(`تم إلغاء الجدولة السابقة وتحديث التذكير ليصل ${label}.`);
      } else {
        showTempFeedback(`تم تحديث مدة التذكير إلى ${label}.`);
      }
    }
  };

  const handleToggleFriday = async () => {
    const nextVal = !reminder.fridayReminderEnabled;
    const nextConfig: SalawatReminderConfig = {
      ...reminder,
      fridayReminderEnabled: nextVal,
    };
    onUpdateReminder({ fridayReminderEnabled: nextVal });

    if (isNativeNotificationPlatform()) {
      const result = await syncSalawatLocalNotifications(
        nextConfig,
        DEFAULT_SALAWAT_NOTIFICATION_BODY,
        { requestPermissionIfNeeded: nextVal }
      );
      setNotifPermission(result.permission);
    }

    showTempFeedback(
      nextVal
        ? 'تم تفعيل التذكير الخاص بيوم الجمعة (الإكثار من الصلاة على النبي ﷺ).'
        : 'تم إيقاف التذكير الخاص بيوم الجمعة وإلغاء تنبيهه الأسبوعي.'
    );
  };

  const handleConfirmReset = (scope: 'daily' | 'all') => {
    onReset(scope);
    setConfirmResetOpen(false);
    triggerGentleHaptic(reminder.hapticEnabled);
  };

  const ringRadius = 86;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const goalProgress = dailyGoal > 0 ? Math.min(1, stats.daily / dailyGoal) : 0;
  const ringOffset = ringCircumference * (1 - goalProgress);
  const reminderStatusText = formatSalawatReminderStatus(reminder, nowTick);

  const formatAudioTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const nativeMode = isNativeNotificationPlatform();
  const permissionLabel =
    notifPermission === 'granted'
      ? nativeMode
        ? 'إشعارات الخلفية مفعّلة مع الصوت والاهتزاز (Android)'
        : 'إشعارات المتصفح مسموح بها'
      : notifPermission === 'denied'
        ? nativeMode
          ? 'صلاحية الإشعارات مرفوضة في النظام — يعمل التنبيه داخل التطبيق'
          : 'إشعارات المتصفح مرفوضة — يعمل التنبيه داخل التطبيق'
        : notifPermission === 'unsupported'
          ? 'يعمل التنبيه داخل التطبيق (المتصفح لا يدعم إشعارات الخلفية)'
          : nativeMode
            ? 'سيُطلب إذن إشعارات أندرويد (POST_NOTIFICATIONS) عند التفعيل'
            : 'يمكنك السماح بإشعارات المتصفح أو الاكتفاء بالتنبيه الداخلي';

  const audioElement = (
    <audio
      ref={audioRef}
      preload="none"
      onLoadStart={() => {
        if (loadedAudioUrl) setAudioStatus('loading');
      }}
      onCanPlay={() => {
        setAudioStatus((prev) => (prev === 'loading' ? 'playing' : prev));
      }}
      onPlaying={() => setAudioStatus('playing')}
      onPause={() => {
        setAudioStatus((prev) => (prev === 'error' || prev === 'idle' ? prev : 'paused'));
      }}
      onEnded={() => {
        setAudioStatus('idle');
        setAudioProgress(0);
      }}
      onTimeUpdate={(e) => setAudioProgress(e.currentTarget.currentTime)}
      onDurationChange={(e) => setAudioDuration(e.currentTarget.duration || 0)}
      onError={() => setAudioStatus('error')}
    />
  );

  // Compact HomeView Card
  if (variant === 'home') {
    return (
      <section
        aria-label="الصلاة على النبي صلى الله عليه وسلم"
        className="relative overflow-hidden rounded-xl border border-[#D4AF5A]/45 dark:border-[#D4AF5A]/30 bg-gradient-to-l from-[#0D4A3A] via-[#0B3E31] to-[#082E25] dark:from-[#102923] dark:via-[#0E2023] dark:to-[#0B161D] text-[#FAF7F0] p-6 sm:p-7"
      >
        {audioElement}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -left-16 w-48 h-48 rounded-full border border-[#D4AF5A]/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -right-12 w-56 h-56 rounded-full border border-[#D4AF5A]/10"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Right: Title + Formula Switcher */}
          <div className="min-w-0 lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#E5D7B8]">
                <Sparkles className="w-4 h-4 text-[#D4AF5A] shrink-0" />
                <span className="font-medium">
                  الصلاة على النبي ﷺ
                  {isFridayToday ? ' · اليوم الجمعة، فأكثروا منها' : ''}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSelectFormulaByIndex(currentIndex - 1)}
                  aria-label="الصيغة السابقة"
                  className="h-8 w-8 rounded-md border border-[#FAF7F0]/20 hover:bg-[#FAF7F0]/10 inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="text-xs text-[#E5D7B8] tabular-nums px-1.5 whitespace-nowrap">
                  {currentIndex + 1} من {SALAWAT_FORMULAS.length}
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectFormulaByIndex(currentIndex + 1)}
                  aria-label="الصيغة التالية"
                  className="h-8 w-8 rounded-md border border-[#FAF7F0]/20 hover:bg-[#FAF7F0]/10 inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-amiri text-2xl sm:text-[27px] leading-[1.95] text-[#FAF7F0]">
                {formula.text}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#D4AF5A]">
                <span>{formula.title}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#DCE7E2]/90">{formula.reference}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {formula.audioUrl && (
                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className="h-9 px-3.5 rounded-md border border-[#D4AF5A]/55 bg-[#FAF7F0]/10 hover:bg-[#FAF7F0]/15 text-xs font-medium text-[#FAF7F0] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {audioStatus === 'loading' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D4AF5A]" />
                  ) : audioStatus === 'playing' ? (
                    <Pause className="w-3.5 h-3.5 fill-current text-[#D4AF5A]" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current text-[#D4AF5A]" />
                  )}
                  <span>
                    {audioStatus === 'loading'
                      ? 'جارٍ التحميل…'
                      : audioStatus === 'playing'
                        ? 'إيقاف الصوت'
                        : audioStatus === 'error'
                          ? 'إعادة المحاولة'
                          : 'استماع للصيغة'}
                  </span>
                </button>
              )}

              {onOpenFull && (
                <button
                  type="button"
                  onClick={onOpenFull}
                  className="h-9 px-3.5 rounded-md text-xs font-medium text-[#E5D7B8] hover:text-[#FAF7F0] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>العدّاد الكامل والتذكير</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Left: Compact Live Counter */}
          <div className="min-w-0 lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-center justify-center gap-4 lg:border-r lg:border-[#FAF7F0]/15 lg:pr-6 pt-4 lg:pt-0 border-t lg:border-t-0 border-[#FAF7F0]/15">
            <button
              type="button"
              onClick={handleTapCounter}
              aria-label={`صلِّ على النبي — عدّاد اليوم ${stats.daily}، الإجمالي ${stats.total}`}
              className={`w-full sm:w-auto lg:w-full h-14 px-6 rounded-xl bg-[#D4AF5A] hover:bg-[#E0BE6C] text-[#0B1219] font-bold text-sm inline-flex items-center justify-center gap-2.5 shadow-sm transition-transform cursor-pointer select-none ${
                pulseActive ? 'scale-[0.96]' : 'active:scale-[0.97]'
              }`}
            >
              <span className="font-amiri text-xl leading-none">ﷺ</span>
              <span>صلِّ على النبي (+1)</span>
            </button>

            <div className="grid grid-cols-2 gap-3 w-full text-center">
              <div className="rounded-lg bg-[#FAF7F0]/10 px-3 py-2">
                <div className="text-[11px] text-[#DCE7E2]">اليوم</div>
                <div className="text-xl font-bold text-[#FAF7F0] tabular-nums mt-0.5" data-testid="home-salawat-daily">
                  {stats.daily}
                </div>
              </div>
              <div className="rounded-lg bg-[#FAF7F0]/10 px-3 py-2">
                <div className="text-[11px] text-[#DCE7E2]">الإجمالي</div>
                <div className="text-xl font-bold text-[#D4AF5A] tabular-nums mt-0.5" data-testid="home-salawat-total">
                  {stats.total}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Full Tab Mode inside AdhkarView
  return (
    <div className="space-y-6">
      {audioElement}

      {/* Top Row: Counter + Formula Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Counter Pad */}
        <section
          aria-label="عدّاد الصلاة على النبي التفاعلي"
          className="min-w-0 w-full lg:col-span-6 bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-2xl p-5 sm:p-8 flex flex-col items-center text-center space-y-6"
        >
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#A67C32] dark:text-[#D4AF5A] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isFridayToday ? 'يوم الجمعة المبارك — أكثر من الصلاة على النبي ﷺ' : 'عدّاد مستقل محفوظ على جهازك'}</span>
            </div>
            <h2 className="font-amiri text-3xl font-bold text-[#0D4A3A] dark:text-[#F1EDE4]">
              {formula.title}
            </h2>
          </div>

          {/* Large Tactile Ring Counter */}
          <button
            type="button"
            onClick={handleTapCounter}
            aria-label={`اضغط لزيادة عدّاد الصلاة على النبي، عدّاد اليوم ${stats.daily} من الهدف ${dailyGoal}`}
            data-testid="salawat-counter-pad"
            className={`relative w-52 h-52 sm:w-60 sm:h-60 rounded-full bg-[#FAF7F0] dark:bg-[#0B1219] border border-[#E2D8C5] dark:border-[#233242] flex items-center justify-center transition-transform cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D4A3A] dark:focus-visible:ring-[#D4AF5A] ${
              pulseActive ? 'scale-[0.96]' : 'hover:scale-[1.02] active:scale-[0.97]'
            }`}
          >
            <svg viewBox="0 0 204 204" className="absolute inset-0 w-full h-full -rotate-90" aria-hidden="true">
              <circle
                cx="102"
                cy="102"
                r={ringRadius}
                fill="none"
                strokeWidth="8"
                className="stroke-[#E9E2D4] dark:stroke-[#1E2B38]"
              />
              <circle
                cx="102"
                cy="102"
                r={ringRadius}
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="stroke-[#0D4A3A] dark:stroke-[#D4AF5A] transition-all duration-200"
              />
            </svg>
            <div className="relative flex flex-col items-center px-4">
              <span className="font-amiri text-xl text-[#A67C32] dark:text-[#D4AF5A] leading-none mb-1">
                ﷺ
              </span>
              <span
                className="text-5xl sm:text-6xl font-bold text-[#0D4A3A] dark:text-[#D4AF5A] tabular-nums"
                data-testid="salawat-daily-count"
              >
                {stats.daily}
              </span>
              <span className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-1.5 tabular-nums">
                اليوم · الهدف {dailyGoal}
              </span>
            </div>
          </button>

          {/* Daily Goal Picker */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-[#57635C] dark:text-[#9AA7B4]">الهدف اليومي:</span>
            {SALAWAT_GOAL_OPTIONS.map((goal) => (
              <button
                key={goal}
                type="button"
                onClick={() => setDailyGoal(goal)}
                className={`px-3 py-1 rounded-md text-xs font-medium tabular-nums border transition-colors cursor-pointer ${
                  dailyGoal === goal
                    ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] border-[#0D4A3A] dark:border-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
                    : 'border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A]'
                }`}
              >
                {goal}
              </button>
            ))}
          </div>

          {/* Controls: Haptic + Reset */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => onUpdateReminder({ hapticEnabled: !reminder.hapticEnabled })}
              aria-pressed={reminder.hapticEnabled}
              className={`h-9 px-3.5 rounded-md border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                reminder.hapticEnabled
                  ? 'border-[#0D4A3A]/40 dark:border-[#3AA37E]/50 bg-[#E8F0EC] dark:bg-[#122923] text-[#0D4A3A] dark:text-[#3AA37E]'
                  : 'border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4]'
              }`}
            >
              <Vibrate className="w-3.5 h-3.5" />
              <span>{reminder.hapticEnabled ? 'الاهتزاز مفعّل' : 'الاهتزاز متوقف'}</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetOpen((prev) => !prev)}
              disabled={stats.daily === 0 && stats.total === 0}
              className="h-9 px-3.5 rounded-md border border-[#E2D8C5] dark:border-[#233242] text-xs font-medium text-[#57635C] dark:text-[#9AA7B4] hover:text-[#9A3412] dark:hover:text-[#F87171] hover:border-[#9A3412]/40 disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط</span>
            </button>
          </div>

          {/* Inline Reset Confirmation Box */}
          {confirmResetOpen && (
            <div
              role="alertdialog"
              aria-label="تأكيد إعادة ضبط عدّاد الصلاة على النبي"
              className="w-full rounded-xl border border-[#9A3412]/30 dark:border-[#F87171]/30 bg-[#FDF4F2] dark:bg-[#2A1717] p-4 space-y-3 text-right"
            >
              <p className="text-xs font-medium text-[#7C2D12] dark:text-[#FCA5A5]">
                اختر نطاق إعادة الضبط — لا يمكن التراجع عن هذا الإجراء:
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleConfirmReset('daily')}
                  className="px-3.5 py-2 rounded-md bg-[#A67C32] dark:bg-[#D4AF5A] text-[#FFFFFF] dark:text-[#0B1219] text-xs font-bold cursor-pointer"
                >
                  تصفير عدّاد اليوم فقط
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmReset('all')}
                  className="px-3.5 py-2 rounded-md bg-[#9A3412] dark:bg-[#DC2626] text-[#FFFFFF] text-xs font-bold cursor-pointer"
                >
                  تصفير العدّاد الكلي واليوم
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(false)}
                  className="px-3.5 py-2 rounded-md border border-[#E2D8C5] dark:border-[#3B2626] text-xs text-[#57635C] dark:text-[#E5D7B8] cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </div>
          )}

          {/* Totals Readout */}
          <div className="w-full pt-5 border-t border-[#E2D8C5] dark:border-[#233242] grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#0B1219] p-3.5">
              <div className="text-xs text-[#57635C] dark:text-[#9AA7B4]">عدّاد اليوم</div>
              <div className="text-2xl font-bold text-[#17201C] dark:text-[#F1EDE4] tabular-nums mt-1">
                {stats.daily}
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#0B1219] p-3.5">
              <div className="text-xs text-[#57635C] dark:text-[#9AA7B4]">العدّاد الكلي</div>
              <div
                className="text-2xl font-bold text-[#A67C32] dark:text-[#D4AF5A] tabular-nums mt-1"
                data-testid="salawat-total-count"
              >
                {stats.total}
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Active Formula + Optional Audio Player + Reminder Settings */}
        <div className="min-w-0 w-full lg:col-span-6 space-y-6">
          {/* Active Formula Card & Optional Audio Player */}
          <section className="min-w-0 w-full bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2D8C5] dark:border-[#233242] pb-3">
              <div className="min-w-0">
                <div className="text-xs text-[#A67C32] dark:text-[#D4AF5A]">الصيغة المختارة</div>
                <h3 className="text-base font-bold text-[#17201C] dark:text-[#F1EDE4]">
                  {formula.title}
                </h3>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSelectFormulaByIndex(currentIndex - 1)}
                  aria-label="الصيغة السابقة"
                  className="h-8 w-8 rounded-md border border-[#E2D8C5] dark:border-[#233242] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="text-xs text-[#57635C] dark:text-[#9AA7B4] tabular-nums px-1 whitespace-nowrap">
                  {currentIndex + 1} من {SALAWAT_FORMULAS.length}
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectFormulaByIndex(currentIndex + 1)}
                  aria-label="الصيغة التالية"
                  className="h-8 w-8 rounded-md border border-[#E2D8C5] dark:border-[#233242] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleCopyFormula}
                  aria-label="نسخ صيغة الصلاة على النبي"
                  className="h-8 w-8 rounded-md border border-[#E2D8C5] dark:border-[#233242] hover:bg-[#F2ECE0] dark:hover:bg-[#1A2734] inline-flex items-center justify-center text-[#57635C] dark:text-[#9AA7B4] cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[#0D4A3A] dark:text-[#3AA37E]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            <p className="font-amiri text-2xl sm:text-[26px] leading-[1.95] text-[#17201C] dark:text-[#F1EDE4]">
              {formula.text}
            </p>

            <div className="space-y-1 text-xs">
              <div className="text-[#A67C32] dark:text-[#D4AF5A]">{formula.reference}</div>
              <p className="text-[#57635C] dark:text-[#9AA7B4] leading-relaxed">{formula.virtue}</p>
            </div>

            {/* Optional Audio Player */}
            {formula.audioUrl && (
              <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#0B1219] border border-[#E2D8C5] dark:border-[#233242] p-4 space-y-3 overflow-hidden">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleAudio}
                    aria-label={audioStatus === 'playing' ? 'إيقاف التشغيل الصوتي' : 'تشغيل الصوت'}
                    className="w-10 h-10 rounded-full bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219] inline-flex items-center justify-center shrink-0 hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    {audioStatus === 'loading' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : audioStatus === 'playing' ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#17201C] dark:text-[#F1EDE4] min-w-0">
                      <Volume2 className="w-3.5 h-3.5 text-[#0D4A3A] dark:text-[#D4AF5A] shrink-0" />
                      <span className="truncate">{formula.audioLabel || 'تسجيل صوتي للصيغة'}</span>
                    </div>
                    <div className="text-[11px] text-[#57635C] dark:text-[#9AA7B4] mt-0.5 tabular-nums truncate">
                      {audioStatus === 'loading'
                        ? 'جارٍ تحميل المقطع الصوتي…'
                        : audioStatus === 'playing'
                          ? `قيد التشغيل الآن · ${formatAudioTime(audioProgress)}${audioDuration > 0 && Number.isFinite(audioDuration) ? ` / ${formatAudioTime(audioDuration)}` : ''}`
                          : audioStatus === 'paused'
                            ? `متوقف مؤقتًا · ${formatAudioTime(audioProgress)}`
                            : audioStatus === 'error'
                              ? 'تعذر تحميل الصوت حاليًا'
                              : `تشغيل اختياري · ${formula.audioDuration ?? 'صوت واضح'}`}
                    </div>
                  </div>
                </div>

                {audioStatus === 'error' && (
                  <div className="flex items-center gap-1.5 text-xs text-[#9A3412] dark:text-[#FCA5A5]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>تعذر تشغيل المقطع الصوتي حاليًا؛ يرجى التحقق من الاتصال أو المحاولة مجددًا.</span>
                  </div>
                )}

                {audioDuration > 0 && Number.isFinite(audioDuration) && (
                  <div className="h-1.5 w-full rounded-full bg-[#E2D8C5] dark:bg-[#233242] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0D4A3A] dark:bg-[#D4AF5A] transition-all duration-200"
                      style={{ width: `${Math.min(100, (audioProgress / audioDuration) * 100)}%` }}
                    />
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Reminder Settings Card */}
          <section
            aria-label="إعدادات تذكير الصلاة على النبي"
            className="min-w-0 w-full bg-[#FFFFFF] dark:bg-[#131D27] border border-[#E2D8C5] dark:border-[#233242] rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-4">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-[#17201C] dark:text-[#F1EDE4]">
                  إعدادات التذكير
                </h3>
                <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] mt-0.5 tabular-nums">
                  {reminderStatusText}
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleEnabled}
                aria-pressed={reminder.enabled}
                className={`h-9 px-3.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  reminder.enabled
                    ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A] text-[#FAF7F0] dark:text-[#0B1219]'
                    : 'border border-[#E2D8C5] dark:border-[#233242] text-[#17201C] dark:text-[#F1EDE4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A]'
                }`}
              >
                {reminder.enabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                <span>{reminder.enabled ? 'مفعّل' : 'تفعيل'}</span>
              </button>
            </div>

            {/* Interval Selector */}
            <div className="space-y-2.5">
              <div className="text-xs font-medium text-[#57635C] dark:text-[#9AA7B4]">
                تكرار التذكير الدوري:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SALAWAT_INTERVAL_OPTIONS.map((opt) => {
                  const active = reminder.intervalMinutes === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelectInterval(opt.value)}
                      aria-pressed={active}
                      className={`h-10 px-2 rounded-lg border text-xs font-medium tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#E8F0EC] dark:bg-[#122923] border-[#0D4A3A] dark:border-[#3AA37E] text-[#0D4A3A] dark:text-[#3AA37E]'
                          : 'bg-[#FAF7F0] dark:bg-[#0B1219] border-[#E2D8C5] dark:border-[#233242] text-[#57635C] dark:text-[#9AA7B4] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Special Friday Reminder Toggle */}
            <div className="flex items-start justify-between gap-4 rounded-xl bg-[#FAF7F0] dark:bg-[#0B1219] border border-[#E2D8C5] dark:border-[#233242] p-4">
              <div className="space-y-1">
                <div className="text-sm font-bold text-[#17201C] dark:text-[#F1EDE4]">
                  تذكير خاص بيوم الجمعة
                </div>
                <p className="text-xs text-[#57635C] dark:text-[#9AA7B4] leading-relaxed">
                  يُفعّل تنبيهًا لطيفًا كل يوم جمعة عملًا بقوله ﷺ: «فأكثروا عليّ من الصلاة فيه».
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={reminder.fridayReminderEnabled}
                aria-label="تفعيل التذكير الخاص بيوم الجمعة"
                onClick={handleToggleFriday}
                className={`relative w-11 h-6 rounded-full shrink-0 transition-colors cursor-pointer ${
                  reminder.fridayReminderEnabled
                    ? 'bg-[#0D4A3A] dark:bg-[#D4AF5A]'
                    : 'bg-[#D6CCB8] dark:bg-[#2A3948]'
                }`}
              >
                <span
                  className={`block w-4 h-4 rounded-full bg-[#FFFFFF] dark:bg-[#0B1219] transition-transform mt-1 ${
                    reminder.fridayReminderEnabled ? '-translate-x-6' : '-translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Notification Permission Status */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#57635C] dark:text-[#9AA7B4]">
                <ShieldCheck className="w-4 h-4 text-[#0D4A3A] dark:text-[#3AA37E] shrink-0" />
                <span>{permissionLabel}</span>
              </span>
              {notifPermission === 'default' && (
                <button
                  type="button"
                  onClick={handleRequestNotifications}
                  className="px-3 py-1.5 rounded-md border border-[#0D4A3A] dark:border-[#D4AF5A] text-[#0D4A3A] dark:text-[#D4AF5A] hover:bg-[#0D4A3A] hover:text-[#FAF7F0] dark:hover:bg-[#D4AF5A] dark:hover:text-[#0B1219] transition-colors cursor-pointer"
                >
                  طلب صلاحية الإشعارات
                </button>
              )}
            </div>

            {notifFeedback && (
              <p className="text-xs text-[#0D4A3A] dark:text-[#3AA37E] bg-[#E8F0EC] dark:bg-[#122923] px-3.5 py-2.5 rounded-lg">
                {notifFeedback}
              </p>
            )}
          </section>
        </div>
      </div>

      {/* All Formulas Switcher Grid */}
      <section aria-label="جميع صيغ الصلاة على النبي" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1.5 sm:gap-4 border-b border-[#E2D8C5] dark:border-[#233242] pb-3">
          <h3 className="font-amiri text-2xl font-bold text-[#17201C] dark:text-[#F1EDE4]">
            صيغ الصلاة على النبي ﷺ
          </h3>
          <span className="text-xs text-[#57635C] dark:text-[#9AA7B4]">
            اضغط على أي صيغة لاختيارها في العدّاد والصفحة الرئيسية
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SALAWAT_FORMULAS.map((item) => {
            const active = item.id === formula.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onUpdateReminder({ selectedFormulaId: item.id })}
                aria-pressed={active}
                className={`text-right rounded-xl border p-5 flex flex-col justify-between gap-3 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E8F0EC] dark:bg-[#122923] border-[#0D4A3A] dark:border-[#3AA37E]'
                    : 'bg-[#FFFFFF] dark:bg-[#131D27] border-[#E2D8C5] dark:border-[#233242] hover:border-[#0D4A3A] dark:hover:border-[#D4AF5A]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#0D4A3A] dark:text-[#D4AF5A]">{item.title}</span>
                    {active && <Check className="w-4 h-4 text-[#0D4A3A] dark:text-[#3AA37E] shrink-0" />}
                  </div>
                  <p className="font-amiri text-lg leading-[1.85] text-[#17201C] dark:text-[#F1EDE4] line-clamp-3">
                    {item.text}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2D8C5]/70 dark:border-[#233242] text-[11px] text-[#57635C] dark:text-[#9AA7B4]">
                  <span>{item.reference}</span>
                  <span className="text-[#A67C32] dark:text-[#D4AF5A] tabular-nums">
                    مقترح: {item.recommendedCount}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
