"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  BookOpen,
  Clock,
  Compass,
  Heart,
  MapPin,
  Monitor,
} from "lucide-react";
import {
  buildLocalizedPath,
  CommonMessages,
  HomeMessages,
  Locale,
} from "@/lib/i18n";
import {
  EqualizerBars,
  ManuscriptCorners,
  OctagonalIconFrame,
  RubElHizbMark,
  SANCTUARY_SECONDARY_BTN,
} from "@/shared/ui/GeometricMotifs";
import { ScrollProgressSpine, ScrollReveal } from "@/shared/ui/MotionSanctuary";

const CARD_ICONS = {
  native: BellRing,
  quran: BookOpen,
  azkar: Heart,
  prayers: Clock,
  qibla: Compass,
  mosques: MapPin,
  desktop: Monitor,
} as const;

export function FeaturesBento({
  locale,
  section,
  topicLinks,
}: {
  locale: Locale;
  section: HomeMessages["featuresSection"];
  topicLinks?: CommonMessages["footer"]["topicLinks"];
}) {
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;
  const flagshipCard =
    section.cards.find((c) => c.featured) ?? section.cards[0];
  const secondaryCards = section.cards.filter(
    (c) => c.id !== flagshipCard?.id
  );
  const orderedCards = flagshipCard
    ? [flagshipCard, ...secondaryCards]
    : secondaryCards;

  const [activeIndex, setActiveIndex] = useState(0);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const nodes = cardRefs.current.filter(
      (n): n is HTMLElement => n !== null
    );
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top - window.innerHeight * 0.36) -
              Math.abs(b.boundingClientRect.top - window.innerHeight * 0.36)
          );
        if (visible.length > 0) {
          const idxAttr = visible[0].target.getAttribute("data-feature-idx");
          if (idxAttr !== null) {
            const parsed = Number.parseInt(idxAttr, 10);
            if (!Number.isNaN(parsed)) {
              setActiveIndex(parsed);
            }
          }
        }
      },
      {
        rootMargin: "-26% 0px -46% 0px",
        threshold: [0.15, 0.45],
      }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [orderedCards.length]);

  const activeCard = orderedCards[activeIndex] ?? orderedCards[0];

  const handleJumpToCard = (idx: number) => {
    setActiveIndex(idx);
    const el = cardRefs.current[idx];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <section
      id="features"
      className="sanctuary-container sanctuary-section-y scroll-mt-24"
    >
      <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Sticky Editorial Rail (38%) */}
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <ScrollReveal>
            <div className="inline-flex items-center gap-2 rounded-sm border border-[#D8B467]/30 bg-[#0D1915] px-3.5 py-1.5 text-xs font-semibold text-[#E0B866]">
              <RubElHizbMark className="h-3.5 w-3.5 text-[#D8B467]" />
              <span>{section.eyebrow}</span>
            </div>

            <h2 className="font-sacred mt-4 text-3xl leading-[1.3] font-bold text-[#F4EFE4] sm:text-4xl">
              {section.title}
            </h2>

            <p className="mt-3.5 text-sm leading-relaxed text-[var(--sanctuary-muted)] sm:text-base">
              {section.subtitle}
            </p>

            {/* Live Scroll Index Ledger */}
            {activeCard && (
              <div className="mt-7 rounded-xl border border-[#D8B467]/25 bg-[#0A1511]/90 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-latin text-xs font-extrabold tracking-wider text-[#F5DFA4] tabular-nums">
                    0{activeIndex + 1} / 0{orderedCards.length}
                  </span>
                  <span className="truncate text-xs font-semibold text-[#D8B467]">
                    {activeCard.badge}
                  </span>
                </div>

                <p className="mt-2 text-sm font-bold text-[#F4EFE4]">
                  {activeCard.title}
                </p>

                <div
                  className="mt-3.5 grid gap-1.5"
                  style={{
                    gridTemplateColumns: `repeat(${orderedCards.length}, minmax(0, 1fr))`,
                  }}
                >
                  {orderedCards.map((card, idx) => {
                    const isCurrent = idx === activeIndex;
                    const isPassed = idx < activeIndex;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handleJumpToCard(idx)}
                        aria-label={card.title}
                        className="group py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                      >
                        <span
                          className={`block h-1 w-full rounded-full transition-colors duration-300 ${
                            isCurrent
                              ? "bg-[#F5DFA4]"
                              : isPassed
                                ? "bg-[#2A8772]"
                                : "bg-[#D8B467]/20 group-hover:bg-[#D8B467]/50"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Explore All CTA + Topic Hub Directory */}
            <div className="mt-6 flex flex-col items-start gap-4">
              <Link
                href={buildLocalizedPath(locale, "/features")}
                className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] sm:text-sm ${SANCTUARY_SECONDARY_BTN}`}
              >
                <span>{section.exploreAllCta}</span>
                <ArrowIcon className="h-4 w-4 text-[#D8B467]" />
              </Link>

              {topicLinks && (
                <div className="flex flex-wrap items-center gap-2 border-t border-[#D8B467]/15 pt-4">
                  <Link
                    href={buildLocalizedPath(locale, "/prayer-times-adhan")}
                    className="rounded-sm border border-[#D8B467]/20 bg-[#0D1915] px-3 py-1.5 text-xs font-medium text-[#A9BBB2] transition-colors hover:border-[#D8B467]/45 hover:text-[#F6E2A8]"
                  >
                    {topicLinks.prayer}
                  </Link>
                  <Link
                    href={buildLocalizedPath(locale, "/hadith-prophetic-sunnah")}
                    className="rounded-sm border border-[#D8B467]/20 bg-[#0D1915] px-3 py-1.5 text-xs font-medium text-[#A9BBB2] transition-colors hover:border-[#D8B467]/45 hover:text-[#F6E2A8]"
                  >
                    {topicLinks.hadith}
                  </Link>
                  <Link
                    href={buildLocalizedPath(locale, "/quran-islamic-tools")}
                    className="rounded-sm border border-[#D8B467]/20 bg-[#0D1915] px-3 py-1.5 text-xs font-medium text-[#A9BBB2] transition-colors hover:border-[#D8B467]/45 hover:text-[#F6E2A8]"
                  >
                    {topicLinks.quran}
                  </Link>
                </div>
              )}
            </div>
          </ScrollReveal>
        </div>

        {/* Scroll-Lit Capability Stream (62%) */}
        <div className="relative lg:col-span-7">
          <ScrollProgressSpine className="absolute top-6 bottom-6 start-3.5 sm:start-4" />

          <div className="space-y-5">
            {orderedCards.map((card, idx) => {
              const Icon =
                CARD_ICONS[card.id as keyof typeof CARD_ICONS] ?? Clock;
              const stepNumber = `0${idx + 1}`;
              const isFlagship = card.id === flagshipCard?.id;
              const isActive = idx === activeIndex;
              const isLit = idx <= activeIndex;

              return (
                <article
                  key={card.id}
                  data-feature-idx={idx}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className="relative ps-10 sm:ps-12"
                >
                  {/* Spine Milestone Node */}
                  <span
                    aria-hidden="true"
                    className={`absolute start-0.5 top-7 flex h-6 w-6 items-center justify-center rounded-sm border transition-all duration-300 sm:start-1 ${
                      isActive
                        ? "border-[#F5DFA4] bg-[#163C31] shadow-[0_0_16px_rgba(216,180,103,0.45)]"
                        : isLit
                          ? "border-[#D8B467]/60 bg-[#0F231D]"
                          : "border-[#D8B467]/25 bg-[#07100D]"
                    }`}
                  >
                    <RubElHizbMark
                      className={`h-3 w-3 transition-colors duration-300 ${
                        isActive
                          ? "text-[#F5DFA4]"
                          : isLit
                            ? "text-[#D8B467]"
                            : "text-[#D8B467]/45"
                      }`}
                    />
                  </span>

                  <ScrollReveal delayMs={Math.min(idx * 55, 220)}>
                    {isFlagship ? (
                      <div
                        className={`relative overflow-hidden rounded-xl border bg-gradient-to-br from-[#0F2620] via-[#133B31] to-[#1B5E4F] p-6 text-white shadow-[0_14px_38px_rgba(0,0,0,0.3)] transition-all duration-300 sm:p-7 ${
                          isActive
                            ? "border-[#E0B866]/75"
                            : "border-[#D8B467]/40"
                        }`}
                      >
                        <ManuscriptCorners color="rgba(224, 184, 102, 0.45)" />

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <span className="font-latin rounded-sm border border-[#E0B866]/45 bg-[#081511]/70 px-2 py-0.5 text-[11px] font-bold text-[#F5DFA4]">
                              {stepNumber}
                            </span>
                            <div className="inline-flex items-center gap-2 rounded-sm border border-[#E0B866]/40 bg-[#081511]/60 px-3 py-1 text-xs font-bold text-[#E0B866]">
                              <Icon className="h-3.5 w-3.5" />
                              <span>{card.badge}</span>
                            </div>
                          </div>
                          <EqualizerBars active />
                        </div>

                        <h3 className="font-sacred mt-4 text-2xl leading-snug font-bold text-[#FBF7EE] sm:text-[1.65rem]">
                          {card.title}
                        </h3>

                        <p className="mt-2.5 text-sm leading-relaxed text-white/85 sm:text-base">
                          {card.desc}
                        </p>

                        {card.techBadges && card.techBadges.length > 0 && (
                          <div className="mt-5 flex flex-col gap-2 border-t border-[#E0B866]/20 pt-4 text-xs text-[#E0B866]">
                            {card.techBadges.map((badge, bIdx) => (
                              <div
                                key={badge}
                                className="flex min-w-0 items-center gap-2.5 rounded-sm border border-[#E0B866]/25 bg-[#081511]/60 px-3.5 py-2 font-medium"
                              >
                                <span className="font-latin shrink-0 text-[10px] font-bold text-[#F5DFA4]/75">
                                  0{bIdx + 1}
                                </span>
                                <span className="h-3 w-px shrink-0 bg-[#E0B866]/30" />
                                <span className="min-w-0 flex-1 break-words leading-snug">
                                  {badge}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div
                        className={`group rounded-xl border p-6 transition-all duration-300 ${
                          isActive
                            ? "border-[#D8B467]/60 bg-[#10201A] shadow-[0_12px_32px_rgba(0,0,0,0.28)]"
                            : "border-[var(--sanctuary-border)] bg-[var(--sanctuary-surface)] hover:border-[#D8B467]/40 hover:bg-[#101F1A]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <OctagonalIconFrame active={isActive}>
                              <Icon className="h-4 w-4 text-[#E0B866]" />
                            </OctagonalIconFrame>
                            <span className="font-latin rounded-sm border border-[#D8B467]/25 bg-[#07100D] px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#D8B467]">
                              {stepNumber}
                            </span>
                          </div>

                          <span className="rounded-sm border border-[#D8B467]/20 bg-[var(--sanctuary-surface-alt)] px-3 py-1 text-[11px] font-semibold text-[#D8B467]">
                            {card.badge}
                          </span>
                        </div>

                        <div
                          className={`mt-4 h-px bg-gradient-to-r from-[#D8B467]/70 to-transparent transition-all duration-300 rtl:bg-gradient-to-l ${
                            isActive ? "w-28" : "w-14 group-hover:w-24"
                          }`}
                        />

                        <h3 className="mt-4 text-lg font-bold text-[var(--sanctuary-ink)] sm:text-xl">
                          {card.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[var(--sanctuary-muted)]">
                          {card.desc}
                        </p>
                      </div>
                    )}
                  </ScrollReveal>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
