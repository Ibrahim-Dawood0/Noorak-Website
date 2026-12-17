"use client";

import {
  BellRing,
  ChevronLeft,
  ChevronRight,
  Monitor,
  ShieldCheck,
  Sun,
  Volume2,
} from "lucide-react";
import type { HomeMessages, Locale } from "@/lib/i18n";
import { ManuscriptCorners, RubElHizbMark } from "@/shared/ui/GeometricMotifs";
import { ScrollProgressSpine, ScrollReveal } from "@/shared/ui/MotionSanctuary";
import { SHOWCASE_MODE_ORDER, ShowcaseMode } from "./showcase-constants";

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

interface ShowcaseStageHeaderProps {
  locale: Locale;
  eyebrow: string;
  mode: ShowcaseMode;
  modePills: ReadonlyArray<{ id: ShowcaseMode; label: string }>;
  activeStageIndex: number;
  activeChapterBadge?: string;
  isPlaying: boolean;
  onSelectMode: (mode: ShowcaseMode, scrollToChapter?: boolean) => void;
  onStepMode: (delta: -1 | 1) => void;
}

export function ShowcaseStageHeader({
  locale,
  eyebrow,
  mode,
  modePills,
  activeStageIndex,
  activeChapterBadge,
  isPlaying,
  onSelectMode,
  onStepMode,
}: ShowcaseStageHeaderProps) {
  const isAr = locale === "ar";
  const PrevChevron = isAr ? ChevronRight : ChevronLeft;
  const NextChevron = isAr ? ChevronLeft : ChevronRight;

  return (
    <div className="mx-auto mb-3 max-w-[440px] space-y-2">
      <div
        role="tablist"
        aria-label={eyebrow}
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
              onClick={() => onSelectMode(pill.id, true)}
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
            0{activeStageIndex + 1} / 0{SHOWCASE_MODE_ORDER.length}
          </span>
          <span className="hidden text-[11px] font-medium text-[#A3B5AC] sm:inline">
            {activeChapterBadge}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onStepMode(-1)}
            aria-label={isAr ? "السابق" : "Previous"}
            className="flex h-7 w-7 items-center justify-center rounded-sm border border-[#D8B467]/25 bg-[#081511] text-[#E0B866] transition-colors hover:border-[#D8B467]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
          >
            <PrevChevron className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onStepMode(1)}
            aria-label={isAr ? "التالي" : "Next"}
            className="flex h-7 w-7 items-center justify-center rounded-sm border border-[#D8B467]/25 bg-[#081511] text-[#E0B866] transition-colors hover:border-[#D8B467]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
          >
            <NextChevron className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface ShowcaseChapterIndexProps {
  chapters: HomeMessages["spotlight"]["chapters"];
  activeChapter: SpotlightChapter | undefined;
  mode: ShowcaseMode;
  registerChapter: (id: string, el: HTMLElement | null) => void;
  onSelectMode: (mode: ShowcaseMode, scrollToChapter?: boolean) => void;
}

export function ShowcaseChapterIndex({
  chapters,
  activeChapter,
  mode,
  registerChapter,
  onSelectMode,
}: ShowcaseChapterIndexProps) {
  return (
    <>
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
          {chapters.map((chapter, idx) => {
            const chId = chapter.id as ShowcaseMode;
            const isActive = mode === chId;

            return (
              <ScrollReveal key={chapter.id} delayMs={idx * 45}>
                <article
                  ref={(el) => registerChapter(chapter.id, el)}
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
                    onClick={() => onSelectMode(chId, false)}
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
    </>
  );
}
