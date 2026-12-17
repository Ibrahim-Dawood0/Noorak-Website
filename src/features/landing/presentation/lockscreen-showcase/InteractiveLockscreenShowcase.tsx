"use client";

import { useRef } from "react";
import type { HomeMessages, Locale } from "@/lib/i18n";
import {
  OctagramPatternOverlay,
  SectionSanctuaryHeader,
} from "@/shared/ui/GeometricMotifs";
import { ParallaxWatermark, ScrollReveal } from "@/shared/ui/MotionSanctuary";
import { LockscreenPhonePreview } from "./LockscreenPhonePreview";
import {
  ShowcaseChapterIndex,
  ShowcaseStageHeader,
} from "./ShowcaseChapterIndex";
import { WindowsIslandShowcase } from "./WindowsIslandShowcase";
import { SKY_GRADIENTS, ShowcaseMode } from "./showcase-constants";
import { useShowcaseController } from "./useShowcaseController";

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
  const sectionRef = useRef<HTMLElement | null>(null);
  const chapterRefs = useRef<Record<string, HTMLElement | null>>({});

  const {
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
  } = useShowcaseController({
    chapters: t.chapters,
    sectionRef,
    chapterRefs,
  });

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
              <ShowcaseStageHeader
                locale={locale}
                eyebrow={t.eyebrow}
                mode={mode}
                modePills={modePills}
                activeStageIndex={activeStageIndex}
                activeChapterBadge={activeChapter?.platformBadge}
                isPlaying={isPlaying}
                onSelectMode={handleSelectMode}
                onStepMode={handleStepMode}
              />

              {mode === "island" ? (
                <WindowsIslandShowcase
                  locale={locale}
                  t={t}
                  desktopMockup={desktopMockup}
                  mockup={mockup}
                />
              ) : (
                <LockscreenPhonePreview
                  locale={locale}
                  t={t}
                  mode={mode}
                  sky={sky}
                  onSelectSky={setSky}
                  selectedMuezzinId={selectedMuezzinId}
                  activeMuezzin={activeMuezzin}
                  isPlaying={isPlaying}
                  onSelectMuezzin={handleSelectMuezzin}
                  onTogglePlay={() => void togglePlay()}
                  copied={copied}
                  onCopyDuaa={() => void handleCopyDuaa()}
                  azkarIndex={azkarIndex}
                  currentDhikr={currentDhikr}
                  remaining={remaining}
                  azkarFinished={azkarFinished}
                  strokeDashoffset={strokeDashoffset}
                  onAzkarTap={handleAzkarTap}
                  onResetAzkar={resetAzkarDemo}
                  checkinStatus={checkinStatus}
                  onChangeCheckinStatus={setCheckinStatus}
                  salawatCount={salawatCount}
                  onIncrementSalawat={() => setSalawatCount((c) => c + 1)}
                />
              )}
            </div>
          </div>

          <ShowcaseChapterIndex
            chapters={t.chapters}
            activeChapter={activeChapter}
            mode={mode}
            registerChapter={(id, el) => {
              chapterRefs.current[id] = el;
            }}
            onSelectMode={handleSelectMode}
          />
        </div>
      </div>
    </section>
  );
}
