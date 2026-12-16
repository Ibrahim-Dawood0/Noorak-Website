"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  BellRing,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  Lock,
  Monitor,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  MUEZZIN_PREVIEWS,
  POST_ADHAN_DUAA,
  SAMPLE_AZKAR,
} from "@/data/islamic-data";
import { HomeMessages, Locale } from "@/lib/i18n";
import {
  BreathingRosette,
  EqualizerBars,
  ManuscriptCorners,
  OctagramPatternOverlay,
  RubElHizbMark,
  SANCTUARY_PRIMARY_CTA,
  SectionSanctuaryHeader,
} from "./GeometricMotifs";
import {
  ParallaxWatermark,
  ScrollProgressSpine,
  ScrollReveal,
} from "./MotionSanctuary";
import { SanctuaryIslandInteractive } from "./SanctuaryIslandInteractive";

type SkyKey = "fajr" | "dhuhr" | "maghrib" | "isha";
type ShowcaseMode = "adhan" | "azkar" | "checkin" | "island";

const SKY_GRADIENTS: Record<SkyKey, string> = {
  fajr: "from-[#07141A] via-[#0D2530] to-[#1F5466]",
  dhuhr: "from-[#07201B] via-[#0E3830] to-[#1B6C5C]",
  maghrib: "from-[#1F1009] via-[#331B10] to-[#6B3822]",
  isha: "from-[#050B14] via-[#0B172A] to-[#193257]",
};

const LOCK_CLOCKS: Record<SkyKey, string> = {
  fajr: "05:04",
  dhuhr: "11:51",
  maghrib: "17:42",
  isha: "19:03",
};

const MODE_ICONS = {
  adhan: Volume2,
  azkar: Sun,
  checkin: BellRing,
  island: Monitor,
} as const;

type SpotlightChapter = HomeMessages["spotlight"]["chapters"][number];

function ChapterCardBody({
  chapter,
  showNumeralChip = false,
}: {
  chapter: SpotlightChapter;
  showNumeralChip?: boolean;
}) {
  const chId = chapter.id as ShowcaseMode;
  const ChapterIcon = MODE_ICONS[chId] ?? Volume2;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#E0B866]/30 bg-[#0A1A15]/90 px-2.5 py-1 text-[11px] font-bold text-[#E5C67E]">
          <ChapterIcon className="h-3.5 w-3.5 text-[#E0B866]" />
          <span>{chapter.platformBadge}</span>
        </span>
        {showNumeralChip && (
          <span className="font-latin rounded-sm border border-[#D8B467]/35 bg-[#07120E] px-2 py-0.5 text-[11px] font-extrabold text-[#D8B467]">
            {chapter.numeral}
          </span>
        )}
      </div>

      <h3 className="font-sacred mt-3.5 text-xl font-bold leading-snug text-[#FBF7EE] sm:text-2xl">
        {chapter.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-[#CBD5CE]">
        {chapter.subtitle}
      </p>

      <ul className="mt-4 space-y-2 border-t border-[#D8B467]/15 pt-3.5">
        {chapter.bullets.map((bullet) => (
          <li
            key={bullet}
            className="flex items-start gap-2 text-xs leading-relaxed text-[#DCE5E0]"
          >
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2A8772]" />
            <span>{bullet}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function InteractiveLockscreenShowcase({
  locale,
  messages: t,
  desktopMockup,
  mockup,
}: {
  locale: Locale;
  messages: HomeMessages["spotlight"];
  desktopMockup: HomeMessages["hero"]["desktopMockup"];
  mockup: HomeMessages["hero"]["mockup"];
}) {
  const isAr = locale === "ar";

  const [mode, setMode] = useState<ShowcaseMode>("adhan");
  const [sky, setSky] = useState<SkyKey>("fajr");
  const [selectedMuezzinId, setSelectedMuezzinId] = useState(
    MUEZZIN_PREVIEWS[0].id
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [copied, setCopied] = useState(false);

  const [azkarIndex, setAzkarIndex] = useState(0);
  const [remaining, setRemaining] = useState(SAMPLE_AZKAR[0].target);
  const [azkarFinished, setAzkarFinished] = useState(false);

  const [checkinStatus, setCheckinStatus] = useState<
    "pending" | "done" | "snoozed"
  >("pending");
  const [salawatCount, setSalawatCount] = useState(14);

  const sectionRef = useRef<HTMLElement | null>(null);
  const modeRef = useRef<ShowcaseMode>("adhan");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chapterRefs = useRef<Record<string, HTMLElement | null>>({});
  const manualJumpLockRef = useRef(false);
  const manualJumpTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeMuezzin =
    MUEZZIN_PREVIEWS.find((m) => m.id === selectedMuezzinId) ??
    MUEZZIN_PREVIEWS[0];

  const modeOrder: ReadonlyArray<ShowcaseMode> = [
    "adhan",
    "azkar",
    "checkin",
    "island",
  ];
  const activeStageIndex = Math.max(0, modeOrder.indexOf(mode));
  const activeChapter =
    t.chapters.find((c) => c.id === mode) ?? t.chapters[0];

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      if (manualJumpTimerRef.current) {
        clearTimeout(manualJumpTimerRef.current);
      }
    };
  }, []);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
  };

  useEffect(() => {
    let rafId = 0;

    const evaluateActiveChapter = () => {
      rafId = 0;
      if (manualJumpLockRef.current) return;

      const sec = sectionRef.current;
      if (sec) {
        const secRect = sec.getBoundingClientRect();
        if (secRect.bottom < 0 || secRect.top > window.innerHeight) {
          return;
        }
      }

      const items = t.chapters
        .map((ch) => {
          const el = chapterRefs.current[ch.id];
          if (!el) return null;
          const rect = el.getBoundingClientRect();
          if (rect.height <= 0) return null;
          return { id: ch.id as ShowcaseMode, rect };
        })
        .filter(
          (item): item is { id: ShowcaseMode; rect: DOMRect } => item !== null
        );

      if (items.length === 0) return;

      const focalY = window.innerHeight * 0.42;
      let nextId: ShowcaseMode = items[0].id;

      const first = items[0];
      const last = items[items.length - 1];

      if (first.rect.top > focalY) {
        nextId = first.id;
      } else if (
        last.rect.bottom < focalY ||
        last.rect.top <= window.innerHeight * 0.54
      ) {
        nextId = last.id;
      } else {
        const containing = items.find(
          ({ rect }) => rect.top <= focalY && rect.bottom >= focalY
        );
        if (containing) {
          nextId = containing.id;
        } else {
          let bestDist = Infinity;
          for (const { id, rect } of items) {
            const center = (rect.top + rect.bottom) / 2;
            const dist = Math.abs(center - focalY);
            if (dist < bestDist) {
              bestDist = dist;
              nextId = id;
            }
          }
        }
      }

      if (modeRef.current !== nextId) {
        modeRef.current = nextId;
        if (nextId !== "adhan" && audioRef.current) {
          audioRef.current.pause();
          setIsPlaying(false);
        }
        setMode(nextId);
      }
    };

    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(evaluateActiveChapter);
    };

    evaluateActiveChapter();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [t.chapters]);

  const handleSelectMode = (nextMode: ShowcaseMode, scrollToChapter = false) => {
    if (nextMode !== "adhan") {
      stopAudio();
    }
    modeRef.current = nextMode;
    setMode(nextMode);
    manualJumpLockRef.current = true;
    if (manualJumpTimerRef.current) {
      clearTimeout(manualJumpTimerRef.current);
    }
    manualJumpTimerRef.current = setTimeout(() => {
      manualJumpLockRef.current = false;
    }, 650);

    if (scrollToChapter && window.innerWidth >= 1024) {
      chapterRefs.current[nextMode]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  };

  const handleStepMode = (delta: -1 | 1) => {
    const nextIdx =
      (activeStageIndex + delta + modeOrder.length) % modeOrder.length;
    handleSelectMode(modeOrder[nextIdx], true);
  };

  const togglePlay = async (overrideSrc?: string) => {
    const src = overrideSrc ?? activeMuezzin.audioSrc;
    if (isPlaying && !overrideSrc) {
      stopAudio();
      return;
    }
    stopAudio();
    const audio = new Audio(src);
    audioRef.current = audio;
    audio.onended = () => setIsPlaying(false);
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const handleSelectMuezzin = (id: string, audioSrc: string) => {
    setSelectedMuezzinId(id);
    if (isPlaying) {
      void togglePlay(audioSrc);
    }
  };

  const handleCopyDuaa = async () => {
    try {
      await navigator.clipboard.writeText(POST_ADHAN_DUAA);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const currentDhikr = SAMPLE_AZKAR[azkarIndex];
  const progressRatio = azkarFinished
    ? 1
    : (currentDhikr.target - remaining) / currentDhikr.target;
  const strokeDashoffset = 276 * (1 - Math.max(progressRatio, 0.04));

  const handleAzkarTap = () => {
    if (azkarFinished) return;
    if (remaining > 1) {
      setRemaining((r) => r - 1);
      return;
    }
    if (azkarIndex + 1 < SAMPLE_AZKAR.length) {
      const next = azkarIndex + 1;
      setAzkarIndex(next);
      setRemaining(SAMPLE_AZKAR[next].target);
    } else {
      setRemaining(0);
      setAzkarFinished(true);
    }
  };

  const resetAzkarDemo = () => {
    setAzkarIndex(0);
    setRemaining(SAMPLE_AZKAR[0].target);
    setAzkarFinished(false);
  };

  const sectionBgClass =
    mode === "island"
      ? "from-[#060F0D] via-[#091914] to-[#0D211B]"
      : SKY_GRADIENTS[sky];

  const modePills: ReadonlyArray<{ id: ShowcaseMode; label: string }> = [
    { id: "adhan", label: t.modeAdhan },
    { id: "azkar", label: t.modeAzkar },
    { id: "checkin", label: t.modeCheckin },
    { id: "island", label: t.modeIsland },
  ];

  const PrevChevron = isAr ? ChevronRight : ChevronLeft;
  const NextChevron = isAr ? ChevronLeft : ChevronRight;

  return (
    <section
      ref={sectionRef}
      id="lockscreen"
      className={`sanctuary-section-y scroll-mt-24 relative overflow-clip bg-gradient-to-b ${sectionBgClass} text-white transition-colors duration-500`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <ParallaxWatermark speed={0.06} className="h-full w-full">
          <OctagramPatternOverlay />
        </ParallaxWatermark>
      </div>

      <div className="sanctuary-container relative">
        <ScrollReveal>
          <SectionSanctuaryHeader
            centered
            onSky
            eyebrow={t.eyebrow}
            title={t.title}
            subtitle={t.subtitle}
          />
        </ScrollReveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Sticky Ambient Hardware Stage (42% / 5 columns) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="sanctuary-lockscreen-fit">
              {/* Architectural Stage Mode Ribbon + 01 / 04 Stepper */}
              <div className="mx-auto mb-3 max-w-[440px] space-y-2">
                <div
                  role="tablist"
                  aria-label={t.eyebrow}
                  className="grid grid-cols-2 gap-1 rounded-xl border border-[#E0B866]/30 bg-[#06120E]/90 p-1 sm:grid-cols-4"
                >
                  {modePills.map((pill) => {
                    const isActive = mode === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSelectMode(pill.id, true)}
                        className={`inline-flex min-h-9 items-center justify-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                          isActive
                            ? "bg-gradient-to-b from-[#E5C67E] to-[#C8A151] text-[#07141A]"
                            : "text-white/80 hover:text-[#F5DFA4]"
                        }`}
                      >
                        {isActive && (
                          <RubElHizbMark className="h-2.5 w-2.5 shrink-0" />
                        )}
                        <span className="truncate">{pill.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Live Stage Indicator Bar */}
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#D8B467]/20 bg-[#06110E]/85 px-3 py-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full ${
                        isPlaying
                          ? "bg-[#10B981] shadow-[0_0_8px_#10B981]"
                          : "bg-[#D8B467]"
                      }`}
                    />
                    <span className="font-latin text-[11px] font-bold text-[#F5DFA4] tabular-nums">
                      0{activeStageIndex + 1} / 0{modeOrder.length}
                    </span>
                    <span className="hidden text-[11px] font-medium text-[#A3B5AC] sm:inline">
                      {activeChapter?.platformBadge}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleStepMode(-1)}
                      aria-label={isAr ? "السابق" : "Previous"}
                      className="flex h-7 w-7 items-center justify-center rounded-sm border border-[#D8B467]/25 bg-[#081511] text-[#E0B866] transition-colors hover:border-[#D8B467]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                    >
                      <PrevChevron className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepMode(1)}
                      aria-label={isAr ? "التالي" : "Next"}
                      className="flex h-7 w-7 items-center justify-center rounded-sm border border-[#D8B467]/25 bg-[#081511] text-[#E0B866] transition-colors hover:border-[#D8B467]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                    >
                      <NextChevron className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {mode === "island" ? (
                /* 04: Windows Desktop Ambient Environment + Floating Dynamic Island + System Tray */
                <div
                  key="stage-island"
                  className="animate-sanctuary-stage relative mx-auto w-full max-w-[490px] overflow-hidden rounded-2xl border border-[#D8B467]/45 bg-[#050C09]/95 shadow-[0_24px_60px_rgba(0,0,0,0.72)]"
                >
                  <ManuscriptCorners color="rgba(224, 184, 102, 0.45)" />

                  {/* Desktop Environment Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8B467]/15 bg-[#07110E] px-4 py-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#F5DFA4]">
                      <Monitor className="h-3.5 w-3.5 text-[#E0B866]" />
                      <span>{t.islandStageTitle}</span>
                    </div>
                    <span className="font-latin rounded-sm border border-[#2A8772]/45 bg-[#0D211B] px-2 py-0.5 text-[10px] font-semibold text-[#8CD9C3]">
                      {desktopMockup.trayLabel}
                    </span>
                  </div>

                  {/* Simulated Windows Workspace Horizon (Dynamic Island Floating Over Work Window) */}
                  <div className="relative p-4 sm:p-5">
                    {/* Muted Background Work App Hint to visually prove WS_EX_NOACTIVATE */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none mx-auto mb-2 w-full rounded-xl border border-white/6 bg-[#071410]/45 px-3 py-2 opacity-60"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#D8B467]/40" />
                          <span className="h-1.5 w-10 rounded-full bg-white/15" />
                        </div>
                        <span className="h-1.5 w-16 rounded-full bg-white/10" />
                      </div>
                    </div>

                    {/* Floating Sanctuary Deck v3 */}
                    <SanctuaryIslandInteractive
                      locale={locale}
                      prayers={mockup.prayers}
                      checkinDoneBtn={mockup.checkinDoneBtn}
                      desktop={desktopMockup}
                      defaultMode="deck"
                      variant="showcase"
                      showModeToolbar
                    />

                    {/* Keycap Footnotes */}
                    <div className="mt-4 rounded-xl border border-[#D8B467]/20 bg-[#081410]/90 p-3 text-center">
                      <p className="text-[11px] leading-relaxed text-[#CBD5CE]">
                        {t.islandStageSub}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                        {t.islandShortcuts.map((shortcut) => (
                          <span
                            key={shortcut}
                            className="rounded-sm border border-[#D8B467]/25 bg-[#060E0B] px-2 py-0.5 text-[10px] font-semibold text-[#E5C67E]"
                          >
                            {shortcut}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Mini Windows 11 Taskbar & System Tray Anchor */}
                  <div className="flex items-center justify-between border-t border-[#D8B467]/20 bg-[#040A08] px-3.5 py-2 text-[10px]">
                    <div className="flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="grid h-4 w-4 grid-cols-2 gap-[1.5px] rounded-sm border border-white/15 bg-white/5 p-[2.5px]"
                      >
                        <span className="bg-[#D8B467]/70" />
                        <span className="bg-[#D8B467]/50" />
                        <span className="bg-[#D8B467]/50" />
                        <span className="bg-[#D8B467]/70" />
                      </span>
                      <span className="h-1.5 w-6 rounded-sm bg-white/15" />
                      <span className="h-1.5 w-4 rounded-sm bg-white/10" />
                    </div>

                    {/* System Tray Right/End Cluster featuring Noorak Tray Icon */}
                    <div className="flex items-center gap-2 rounded-sm border border-[#D8B467]/30 bg-[#0A1813] px-2.5 py-1">
                      <div className="relative flex items-center gap-1.5">
                        <Image
                          src="/images/app_logo.png"
                          alt={isAr ? "أيقونة نُورَك في صينية النظام" : "Noorak tray icon"}
                          width={14}
                          height={14}
                          className="rounded-sm object-contain"
                        />
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#10B981]"
                        />
                        <span className="font-semibold text-[#F5DFA4]">
                          {isAr ? "صينية النظام" : "System Tray"}
                        </span>
                      </div>
                      <span className="h-3 w-px bg-[#D8B467]/20" />
                      <Volume2 className="h-3 w-3 text-[#8EA298]" />
                      <span className="font-latin font-bold text-[#DCE5E0] tabular-nums">
                        19:03
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                /* 01–03: Authentic Mobile Lockscreen Frame (DESIGN.md rounded-3xl Bezel) */
                <div
                  key={`stage-phone-${mode}`}
                  className="animate-sanctuary-stage mx-auto w-full max-w-[376px] rounded-3xl border border-[#E0B866]/45 bg-[#040B09]/95 p-2 shadow-[0_24px_65px_rgba(0,0,0,0.72)]"
                >
                  <div
                    className={`relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b ${SKY_GRADIENTS[sky]} px-4 pt-3 pb-3.5 transition-colors duration-500 sm:px-4.5`}
                  >
                    {/* Concentric Wave Feedback When Real Adhan Audio Plays */}
                    {isPlaying && mode === "adhan" && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2"
                      >
                        <span className="animate-rosette-ring block h-32 w-32 rounded-full border border-[#E0B866]/25" />
                        <span className="animate-rosette-ring-delayed absolute inset-0 block h-32 w-32 rounded-full border border-[#2A8772]/30" />
                      </div>
                    )}

                    {/* Top Lockscreen Clock & Sky Controls */}
                    <div className="relative flex flex-col items-center text-center">
                      <div className="flex w-full items-center justify-between text-[10px] font-semibold text-white/75">
                        <span className="inline-flex items-center gap-1">
                          <Lock className="h-3 w-3 text-[#E0B866]" />
                          <span>{t.lockStatusLabel}</span>
                        </span>
                        <Smartphone className="h-3 w-3 text-[#E0B866]/80" />
                      </div>

                      <div className="mt-1.5 font-latin text-3xl font-extrabold tracking-tight text-[#FBF7EE] tabular-nums sm:text-4xl">
                        {LOCK_CLOCKS[sky]}
                      </div>
                      <p className="text-[10.5px] font-medium text-[#F5DFA4]/85">
                        {t.lockDateLabel}
                      </p>

                      {mode === "adhan" && (
                        <div className="mt-2.5 inline-flex flex-wrap justify-center gap-1 rounded-xl border border-[#E0B866]/25 bg-[#06120F]/75 p-1">
                          {(["fajr", "dhuhr", "maghrib", "isha"] as const).map(
                            (k) => (
                              <button
                                key={k}
                                type="button"
                                onClick={() => setSky(k)}
                                className={`min-h-7 rounded-lg px-2 py-0.5 text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                                  sky === k
                                    ? "bg-white/15 text-[#F5DFA4]"
                                    : "text-white/70 hover:text-white"
                                }`}
                              >
                                {t.skyLabels[k]}
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>

                    {/* Lockscreen Interactive Surface */}
                    <div className="relative mt-3">
                      {mode === "adhan" && (
                        <div className="flex flex-col items-center text-center">
                          <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#E0B866]/35 bg-[#06130F]/75 px-3 py-1 text-[10.5px] font-semibold text-[#FBF7EE]">
                            <RubElHizbMark className="h-3 w-3 text-[#E0B866]" />
                            <span>{t.nowPrayerMap[sky]}</span>
                          </span>

                          <div className="my-2">
                            <BreathingRosette isPlaying={isPlaying} />
                          </div>

                          <h3 className="font-sacred text-2xl font-bold text-[#FBF7EE]">
                            {t.prayerTitleMap[sky]}
                          </h3>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] font-medium text-[#E0B866]">
                            <EqualizerBars active={isPlaying} />
                            <span>
                              {isAr ? activeMuezzin.nameAr : activeMuezzin.nameEn}
                            </span>
                          </div>

                          <p className="mt-3 text-[10.5px] font-medium text-white/75">
                            {t.selectMuezzin}
                          </p>
                          <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
                            {MUEZZIN_PREVIEWS.map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() =>
                                  handleSelectMuezzin(m.id, m.audioSrc)
                                }
                                className={`min-h-7 rounded-xl border px-2 py-1 text-[10.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                                  selectedMuezzinId === m.id
                                    ? "border-[#E0B866] bg-[#E0B866]/20 text-[#E0B866]"
                                    : "border-white/15 bg-[#071511]/65 text-white/80 hover:border-white/35"
                                }`}
                              >
                                {isAr ? m.locationAr : m.locationEn} •{" "}
                                {isAr
                                  ? m.nameAr.split("•")[0].trim()
                                  : m.nameEn.split("•")[0].trim()}
                              </button>
                            ))}
                          </div>
                          <p className="mt-1 text-[10px] font-medium text-white/60">
                            {t.audioSourceNote}{" "}
                            <a
                              href="https://www.islamweb.net"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-[#E0B866]/50 underline-offset-2 hover:text-[#E0B866]"
                            >
                              islamweb.net
                            </a>
                          </p>

                          <div className="mt-3 w-full rounded-xl border border-[#E0B866]/30 bg-[#071310]/85 text-start">
                            <div className="flex items-center justify-between border-b border-[#E0B866]/20 bg-[#E0B866]/10 px-3 py-1.5">
                              <span className="text-[10.5px] font-bold text-[#E0B866]">
                                {t.duaaHeader}
                              </span>
                              <button
                                type="button"
                                onClick={handleCopyDuaa}
                                className="inline-flex min-h-7 items-center gap-1 rounded-sm border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                              >
                                {copied ? (
                                  <Check className="h-3 w-3 text-[#10B981]" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                                <span>{copied ? t.copied : t.copy}</span>
                              </button>
                            </div>
                            <p
                              dir="rtl"
                              className="font-sacred px-3 py-2 text-center text-[13.5px] leading-[1.8] text-[#FBF7EE]"
                            >
                              {POST_ADHAN_DUAA}
                            </p>
                            <p className="pb-2 text-center text-[10px] text-[#E0B866]">
                              {t.hadithRef}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => void togglePlay()}
                            className={`mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl text-xs font-bold text-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] active:scale-[0.98] ${
                              isPlaying
                                ? "border border-[#EF4444]/60 bg-[#B91C1C]"
                                : SANCTUARY_PRIMARY_CTA
                            }`}
                          >
                            {isPlaying ? (
                              <>
                                <VolumeX className="h-4 w-4" />
                                <span>{t.stopAdhan}</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-4 w-4 text-[#E0B866]" />
                                <span>{t.playAdhan}</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}

                      {mode === "azkar" && (
                        <div className="flex flex-col items-center text-center">
                          <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#E0B866]/35 bg-[#06130F]/75 px-3 py-1 text-[10.5px] font-semibold text-[#FBF7EE]">
                            <Sun className="h-3.5 w-3.5 text-[#E0B866]" />
                            <span>
                              {t.azkarPill} • {azkarIndex + 1} /{" "}
                              {SAMPLE_AZKAR.length}
                            </span>
                          </span>

                          <div className="mt-2.5 h-1.5 w-40 overflow-hidden rounded-full bg-white/15">
                            <div
                              className="h-full rounded-full bg-[#E0B866] transition-all duration-300"
                              style={{
                                width: `${
                                  azkarFinished
                                    ? 100
                                    : Math.round(
                                        ((azkarIndex + 0.5) /
                                          SAMPLE_AZKAR.length) *
                                          100
                                      )
                                }%`,
                              }}
                            />
                          </div>

                          <div className="mt-3.5 w-full rounded-xl border border-[#E0B866]/30 bg-[#071310]/85 p-3.5">
                            <p
                              dir="rtl"
                              className="font-sacred text-base leading-[1.9] text-[#FBF7EE]"
                            >
                              {currentDhikr.arabicText}
                            </p>
                            <p className="mt-2 text-[10.5px] text-white/75">
                              {isAr ? currentDhikr.fadlAr : currentDhikr.fadlEn}
                            </p>
                            <p className="mt-1 text-[10px] text-[#E0B866]">
                              [{" "}
                              {isAr
                                ? currentDhikr.referenceAr
                                : currentDhikr.referenceEn}{" "}
                              ]
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={handleAzkarTap}
                            aria-label={`${t.tapCounter} (${remaining})`}
                            className="relative mt-4 flex h-26 w-26 items-center justify-center rounded-full bg-[#1B5E4F] text-white transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] active:scale-95"
                          >
                            <svg
                              aria-hidden="true"
                              className="absolute inset-0 h-full w-full -rotate-90"
                              viewBox="0 0 100 100"
                            >
                              <circle
                                cx="50"
                                cy="50"
                                r="44"
                                fill="none"
                                stroke="rgba(224,184,102,0.22)"
                                strokeWidth="6"
                              />
                              <circle
                                cx="50"
                                cy="50"
                                r="44"
                                fill="none"
                                stroke="#E0B866"
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeDasharray="276"
                                strokeDashoffset={strokeDashoffset}
                                className="transition-all duration-200"
                              />
                            </svg>
                            <div className="relative">
                              <span className="block font-latin text-2xl font-extrabold">
                                {remaining}
                              </span>
                              <span className="block text-[10px] font-semibold text-[#E0B866]">
                                {azkarFinished ? t.azkarDone : t.tapCounter}
                              </span>
                            </div>
                          </button>

                          {azkarFinished && (
                            <button
                              type="button"
                              onClick={resetAzkarDemo}
                              className="mt-3 inline-flex min-h-8 items-center gap-1.5 rounded-xl border border-white/20 px-3 py-1 text-xs font-semibold text-white/85 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>{t.resetAzkar}</span>
                            </button>
                          )}
                        </div>
                      )}

                      {mode === "checkin" && (
                        <div className="space-y-2.5 text-start">
                          <div className="rounded-xl border border-[#E0B866]/35 bg-[#071310]/90 p-3.5">
                            <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-[#E0B866]">
                              <span className="inline-flex items-center gap-1.5">
                                <BellRing className="h-3.5 w-3.5" />
                                <span>{t.checkinPill}</span>
                              </span>
                              {checkinStatus !== "pending" && (
                                <button
                                  type="button"
                                  onClick={() => setCheckinStatus("pending")}
                                  className="inline-flex items-center gap-1 text-[10px] text-white/75 hover:text-[#E0B866]"
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  <span>{t.resetInteractive}</span>
                                </button>
                              )}
                            </div>

                            <h3 className="mt-2 text-sm font-bold text-[#FBF7EE]">
                              {t.checkinNotifTitle}
                            </h3>
                            <p className="mt-1 text-[11px] leading-relaxed text-white/75">
                              {t.checkinNotifBody}
                            </p>

                            {checkinStatus === "pending" ? (
                              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                                <button
                                  type="button"
                                  onClick={() => setCheckinStatus("done")}
                                  className="min-h-9 rounded-xl border border-[#10B981]/50 bg-[#10B981]/20 px-3 py-1.5 text-[11px] font-bold text-[#6EE7B7] transition-colors hover:bg-[#10B981]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                                >
                                  {t.checkinDone}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCheckinStatus("snoozed")}
                                  className="min-h-9 rounded-xl border border-[#E0B866]/45 bg-[#E0B866]/15 px-3 py-1.5 text-[11px] font-bold text-[#F5DFA4] transition-colors hover:bg-[#E0B866]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                                >
                                  {t.checkinSnooze}
                                </button>
                              </div>
                            ) : (
                              <div
                                className={`mt-3 rounded-xl border px-3 py-2 text-[11px] font-semibold ${
                                  checkinStatus === "done"
                                    ? "border-[#10B981]/45 bg-[#10B981]/15 text-[#6EE7B7]"
                                    : "border-[#E0B866]/40 bg-[#E0B866]/15 text-[#F5DFA4]"
                                }`}
                              >
                                {checkinStatus === "done"
                                  ? t.checkinDoneMsg
                                  : t.checkinSnoozedMsg}
                              </div>
                            )}
                          </div>

                          <div className="rounded-xl border border-[#E0B866]/30 bg-[#071310]/85 p-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold text-[#E0B866]">
                              <span className="inline-flex items-center gap-1.5">
                                <Heart className="h-3.5 w-3.5" />
                                <span>{t.salawatPill}</span>
                              </span>
                              <span className="rounded-sm border border-[#E0B866]/35 bg-white/5 px-2 py-0.5 text-[#F5DFA4]">
                                {t.salawatTodayLabel}{" "}
                                <strong className="font-latin">
                                  {salawatCount}
                                </strong>
                              </span>
                            </div>

                            <p className="mt-1.5 text-xs font-bold text-[#FBF7EE]">
                              {t.salawatTitle}
                            </p>
                            <p
                              dir="rtl"
                              className="font-sacred mt-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-center text-sm text-[#F5DFA4]"
                            >
                              {t.salawatBody}
                            </p>

                            <button
                              type="button"
                              onClick={() => setSalawatCount((c) => c + 1)}
                              className={`mt-2.5 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-xl text-xs font-bold transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_PRIMARY_CTA}`}
                            >
                              <Check className="h-4 w-4 text-[#F2D184]" />
                              <span>{t.salawatBtn}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom Hardware Home Indicator */}
                    <div
                      aria-hidden="true"
                      className="mx-auto mt-3 h-1 w-20 rounded-full bg-white/30"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile & Tablet (< lg): Compact Single Active Chapter Deck Below Stage */}
          {activeChapter && (
            <div className="lg:hidden">
              <article className="relative rounded-2xl border border-[#D8B467]/65 bg-[#081612]/90 p-5 shadow-[0_14px_34px_rgba(0,0,0,0.42)] sm:p-6">
                <ManuscriptCorners color="rgba(216, 180, 103, 0.5)" />
                <ChapterCardBody chapter={activeChapter} showNumeralChip />
              </article>
            </div>
          )}

          {/* Desktop (lg+): Scroll-Synced 4-Chapter Spine (58% / 7 columns) */}
          <div className="relative hidden lg:col-span-7 lg:block">
            <ScrollProgressSpine className="absolute top-6 bottom-6 start-3.5" />

            <div className="space-y-5 ps-10">
              {t.chapters.map((chapter, idx) => {
                const chId = chapter.id as ShowcaseMode;
                const isActive = mode === chId;

                return (
                  <ScrollReveal key={chapter.id} delayMs={idx * 45}>
                    <article
                      ref={(el) => {
                        chapterRefs.current[chapter.id] = el;
                      }}
                      data-lock-id={chapter.id}
                      className={`group relative rounded-2xl border transition-all duration-300 ${
                        isActive
                          ? "border-[#D8B467]/75 bg-[#081612]/95 shadow-[0_16px_40px_rgba(0,0,0,0.48)]"
                          : "border-[#D8B467]/20 bg-[#06110E]/65 opacity-75 hover:border-[#D8B467]/45 hover:opacity-100"
                      }`}
                    >
                      <ManuscriptCorners
                        color={
                          isActive
                            ? "rgba(216, 180, 103, 0.55)"
                            : "rgba(216, 180, 103, 0.2)"
                        }
                      />

                      {/* Start Gold Anchor Bar (DESIGN.md Signature Rhythm) */}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-y-5 start-0 w-[3px] rounded-full transition-opacity duration-300 ${
                          isActive
                            ? "bg-gradient-to-b from-[#2A8772] via-[#D8B467] to-[#F5DFA4] opacity-100"
                            : "bg-[#D8B467]/25 opacity-0"
                        }`}
                      />

                      {/* Spine Node Indicator */}
                      <span
                        aria-hidden="true"
                        className={`font-latin absolute -start-[2.95rem] top-7 inline-flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-extrabold transition-colors ${
                          isActive
                            ? "border-[#F5DFA4] bg-[#D8B467] text-[#07100D] shadow-[0_0_14px_rgba(216,180,103,0.6)]"
                            : "border-[#D8B467]/35 bg-[#07120E] text-[#D8B467]"
                        }`}
                      >
                        {chapter.numeral}
                      </span>

                      <button
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => handleSelectMode(chId, false)}
                        className="w-full rounded-2xl p-6 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                      >
                        <ChapterCardBody chapter={chapter} />
                      </button>
                    </article>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
