"use client";

import { type MutableRefObject, useEffect, useRef, useState } from "react";
import {
  MUEZZIN_PREVIEWS,
  POST_ADHAN_DUAA,
  SAMPLE_AZKAR,
} from "@/data/islamic-data";
import type { HomeMessages } from "@/lib/i18n";
import {
  resolveActiveShowcaseChapter,
  SHOWCASE_MODE_ORDER,
  ShowcaseMode,
  SkyKey,
} from "./showcase-constants";

export function useShowcaseController({
  chapters,
  sectionRef,
  chapterRefs,
}: {
  chapters: HomeMessages["spotlight"]["chapters"];
  sectionRef: MutableRefObject<HTMLElement | null>;
  chapterRefs: MutableRefObject<Record<string, HTMLElement | null>>;
}) {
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

  const modeRef = useRef<ShowcaseMode>("adhan");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const manualJumpLockRef = useRef(false);
  const manualJumpTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeMuezzin =
    MUEZZIN_PREVIEWS.find((m) => m.id === selectedMuezzinId) ??
    MUEZZIN_PREVIEWS[0];

  const activeStageIndex = Math.max(0, SHOWCASE_MODE_ORDER.indexOf(mode));
  const activeChapter =
    chapters.find((c) => c.id === mode) ?? chapters[0];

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

      const items = chapters
        .map((ch) => {
          const el = chapterRefs.current[ch.id];
          if (!el) return null;
          const rect = el.getBoundingClientRect();
          if (rect.height <= 0) return null;
          return {
            id: ch.id as ShowcaseMode,
            top: rect.top,
            bottom: rect.bottom,
          };
        })
        .filter(
          (item): item is { id: ShowcaseMode; top: number; bottom: number } =>
            item !== null
        );

      const nextId = resolveActiveShowcaseChapter(items, window.innerHeight);
      if (!nextId) return;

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
  }, [chapters, sectionRef, chapterRefs]);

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
      (activeStageIndex + delta + SHOWCASE_MODE_ORDER.length) %
      SHOWCASE_MODE_ORDER.length;
    handleSelectMode(SHOWCASE_MODE_ORDER[nextIdx], true);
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

  return {
    mode,
    sky,
    setSky,
    selectedMuezzinId,
    activeMuezzin,
    isPlaying,
    copied,
    azkarIndex,
    currentDhikr,
    remaining,
    azkarFinished,
    strokeDashoffset,
    checkinStatus,
    setCheckinStatus,
    salawatCount,
    setSalawatCount,
    activeStageIndex,
    activeChapter,
    handleSelectMode,
    handleStepMode,
    togglePlay,
    handleSelectMuezzin,
    handleCopyDuaa,
    handleAzkarTap,
    resetAzkarDemo,
  };
}
