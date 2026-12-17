"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BellRing,
  Bookmark,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  CircleDot,
  Compass,
  Heart,
  Layers,
  MapPin,
  Monitor,
  Moon,
  ScrollText,
  ShieldCheck,
  Smartphone,
  Volume2,
} from "lucide-react";
import { buildLocalizedPath, FeaturesMessages, Locale } from "@/lib/i18n";
import {
  ManuscriptCorners,
  OctagonalIconFrame,
  RubElHizbMark,
} from "@/shared/ui/GeometricMotifs";
import { ParallaxWatermark, ScrollReveal } from "@/shared/ui/MotionSanctuary";

const FEATURE_ICONS = {
  bell: BellRing,
  smartphone: Smartphone,
  "check-circle": CheckCircle2,
  volume: Volume2,
  compass: Compass,
  "map-pin": MapPin,
  "book-open": BookOpen,
  bookmark: Bookmark,
  heart: Heart,
  scroll: ScrollText,
  sparkles: CircleDot,
  "bar-chart": BarChart3,
  calendar: Calendar,
  moon: Moon,
  monitor: Monitor,
  shield: ShieldCheck,
} as const;

/**
 * Architectural 4-chapter Sticky Scrollytelling Explorer with live Scroll-Spy,
 * GPU staggered reveals, and optional isolated chapter filtering.
 */
export function FeaturesFilterGrid({
  locale,
  messages: t,
}: {
  locale: Locale;
  messages: FeaturesMessages;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeScrollChapter, setActiveScrollChapter] = useState<string>(
    t.chapters[0]?.id ?? "prayers"
  );

  const visibleChapters =
    selectedCategory === "all"
      ? t.chapters
      : t.chapters.filter((chapter) => chapter.id === selectedCategory);

  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  // Scroll-Spy tracks the visible chapter smoothly when browsing the full 4-chapter story
  useEffect(() => {
    if (selectedCategory !== "all") {
      return;
    }

    const chapterIds = t.chapters.map((c) => c.id);
    let rafId = 0;

    const detectChapter = () => {
      rafId = 0;
      const thresholdY = window.innerHeight * 0.38;
      let current = chapterIds[0] ?? "prayers";
      for (const id of chapterIds) {
        const el = document.getElementById(`chapter-${id}`);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= thresholdY) {
          current = id;
        }
      }
      setActiveScrollChapter(current);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(detectChapter);
    };

    detectChapter();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, [selectedCategory, t.chapters]);

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId);
    if (categoryId !== "all") {
      setActiveScrollChapter(categoryId);
    }

    const anchor = document.getElementById("features-story-start");
    if (!anchor) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const yOffset = anchor.getBoundingClientRect().top + window.scrollY - 76;
    if (window.scrollY > yOffset + 40) {
      window.scrollTo({
        top: Math.max(0, yOffset),
        behavior: prefersReduced ? "auto" : "smooth",
      });
    }
  };

  return (
    <div id="features-story-start" className="relative">
      {/* Sticky Chapter Dock directly below collapsed SiteHeader */}
      <div className="sticky top-[60px] z-30 border-y border-[#D8B467]/20 bg-[#07100D]/96 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
        <div className="sanctuary-container flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="hidden items-center gap-2 text-[11px] font-bold tracking-wider text-[#D8B467] xl:inline-flex">
            <RubElHizbMark className="h-3 w-3 text-[#E0B866]" />
            <span>{t.scrollChaptersEyebrow}</span>
          </div>

          <div
            role="tablist"
            aria-label={t.filterLabel}
            className="flex flex-wrap items-center justify-center gap-2"
          >
            {t.categories.map((cat) => {
              const activeFilter = selectedCategory === cat.id;
              const isHighlighted =
                activeFilter ||
                (selectedCategory === "all" && activeScrollChapter === cat.id);

              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter}
                  onClick={() => handleCategorySelect(cat.id)}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                    activeFilter
                      ? "border-[#D8B467]/65 bg-gradient-to-b from-[#1B5E4F] to-[#124035] text-[#F6E2A8]"
                      : isHighlighted
                        ? "border-[#D8B467]/50 bg-[#0F241D] text-[#F5DFA4]"
                        : "border-[var(--sanctuary-border)] bg-[#0D1915] text-[#98ABA2] hover:border-[#D8B467]/40 hover:text-[#F2EFE9]"
                  }`}
                >
                  {isHighlighted && (
                    <RubElHizbMark className="h-2.5 w-2.5 text-[#E5C67E]" />
                  )}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Architectural 4-Chapter Asymmetric Sticky Scrollytelling Chapters */}
      <div className="sanctuary-container space-y-20 py-14 sm:space-y-28 sm:py-20">
        {visibleChapters.map((chapter, chapterIdx) => {
          const chapterItems = t.items.filter(
            (item) => item.category === chapter.id
          );

          return (
            <section
              key={chapter.id}
              id={`chapter-${chapter.id}`}
              aria-labelledby={`chapter-heading-${chapter.id}`}
              className="scroll-mt-32 border-t border-[#D8B467]/20 pt-10 sm:pt-14"
            >
              <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Sticky 38% Editorial Narrative Spine */}
                <div className="relative lg:sticky lg:top-[138px] lg:col-span-5">
                  <ParallaxWatermark
                    speed={0.07}
                    className="pointer-events-none select-none"
                  >
                    <span
                      aria-hidden="true"
                      className="font-latin block text-[4.5rem] leading-none font-black tracking-tighter text-[#D8B467]/[0.09] sm:text-[6rem]"
                    >
                      {chapter.numeral}
                    </span>
                  </ParallaxWatermark>

                  <div className="relative -mt-6 sm:-mt-8">
                    <ScrollReveal variant="side">
                      <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#E0B866]">
                        <RubElHizbMark className="h-3.5 w-3.5 text-[#E0B866]" />
                        <span>{chapter.eyebrow}</span>
                      </div>

                      <h2
                        id={`chapter-heading-${chapter.id}`}
                        className="font-sacred mt-3 text-2xl leading-[1.35] font-bold text-[#F4EFE4] sm:text-3xl xl:text-[2.15rem]"
                      >
                        {chapter.title}
                      </h2>
                    </ScrollReveal>

                    <ScrollReveal variant="line" className="my-5">
                      <div className="h-px w-24 bg-gradient-to-r from-[#D8B467] to-transparent rtl:bg-gradient-to-l" />
                    </ScrollReveal>

                    <ScrollReveal delayMs={80}>
                      <p className="max-w-md text-sm leading-relaxed text-[#9BB0A6] sm:text-base">
                        {chapter.summary}
                      </p>

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <span className="font-latin inline-flex items-center gap-1.5 rounded-sm border border-[#D8B467]/30 bg-[#0D1915] px-3 py-1.5 text-[11px] font-bold text-[#F5DFA4]">
                          {chapter.numeral} • {chapterItems.length}
                        </span>

                        <Link
                          href={buildLocalizedPath(locale, chapter.topicPath)}
                          className="group inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-[#D8B467]/25 bg-[#0A1511] px-3.5 py-1.5 text-xs font-bold text-[#E0B866] transition-colors hover:border-[#D8B467]/60 hover:bg-[#10221C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                        >
                          <span>{t.topicGuideLinkLabel}</span>
                          <ArrowIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                        </Link>
                      </div>
                    </ScrollReveal>
                  </div>
                </div>

                {/* Unfolding 62% Stacked Feature Spread */}
                <div className="space-y-5 lg:col-span-7">
                  {chapterItems.map((item, itemIdx) => {
                    const Icon =
                      FEATURE_ICONS[
                        item.icon as keyof typeof FEATURE_ICONS
                      ] ?? Layers;
                    const isFlagship = itemIdx === 0;
                    const stepCode = `${chapter.numeral}.${String(itemIdx + 1).padStart(2, "0")}`;
                    const staggerDelay =
                      chapterIdx === 0 && itemIdx === 0
                        ? 0
                        : Math.min(itemIdx * 70, 210);

                    return (
                      <ScrollReveal key={item.id} delayMs={staggerDelay}>
                        <article
                          className={`group relative overflow-hidden border transition-all duration-300 hover:-translate-y-0.5 ${
                            isFlagship
                              ? "rounded-xl border-[#D8B467]/45 bg-gradient-to-br from-[#0F2620] via-[#133B31] to-[#0B1914] p-6 shadow-[0_14px_38px_rgba(0,0,0,0.35)] hover:border-[#D8B467]/75 sm:p-8"
                              : "rounded-xl border-[var(--sanctuary-border)] bg-[#0D1915] p-6 hover:border-[#D8B467]/50 hover:bg-[#101F1A]"
                          }`}
                        >
                          {isFlagship && (
                            <ManuscriptCorners color="rgba(224, 184, 102, 0.45)" />
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <OctagonalIconFrame active={isFlagship}>
                                <Icon className="h-4 w-4 text-[#E0B866]" />
                              </OctagonalIconFrame>
                              <span className="font-latin rounded-sm border border-[#D8B467]/25 bg-[#07100D]/75 px-2.5 py-1 text-[11px] font-bold tracking-wider text-[#D8B467]">
                                {stepCode}
                              </span>
                            </div>

                            <span
                              className={`rounded-sm border px-3 py-1 text-[11px] font-bold ${
                                isFlagship
                                  ? "border-[#E0B866]/45 bg-white/10 text-[#F6E2A8]"
                                  : "border-[#D8B467]/20 bg-[#08120F] text-[#D8B467]"
                              }`}
                            >
                              {item.badge}
                            </span>
                          </div>

                          <h3
                            className={`mt-5 font-bold ${
                              isFlagship
                                ? "font-sacred text-xl leading-snug text-[#FBF7EE] sm:text-2xl"
                                : "text-lg text-[var(--sanctuary-ink)] sm:text-xl"
                            }`}
                          >
                            {item.title}
                          </h3>

                          <p
                            className={`mt-2.5 text-sm leading-relaxed ${
                              isFlagship
                                ? "text-white/85 sm:text-base"
                                : "text-[var(--sanctuary-muted)]"
                            }`}
                          >
                            {item.desc}
                          </p>

                          <ul
                            className={`mt-5 space-y-2.5 border-t pt-4 ${
                              isFlagship
                                ? "border-[#D8B467]/25"
                                : "border-[var(--sanctuary-border)]"
                            }`}
                          >
                            {item.bullets.map((bullet) => (
                              <li
                                key={bullet}
                                className={`flex items-start gap-2.5 text-xs leading-relaxed sm:text-sm ${
                                  isFlagship ? "text-[#E3EFE9]" : "text-[#B2C2BA]"
                                }`}
                              >
                                <Check
                                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                                    isFlagship
                                      ? "text-[#F5DFA4]"
                                      : "text-[#2A8772]"
                                  }`}
                                />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        </article>
                      </ScrollReveal>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
