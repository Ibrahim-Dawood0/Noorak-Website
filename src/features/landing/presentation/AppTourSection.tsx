"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  BookOpen,
  Check,
  Clock,
  MapPin,
  Monitor,
  Moon,
  ScrollText,
} from "lucide-react";
import { appScreenshots } from "@/config/screenshots";
import { CityPrayerPreview, QUICK_CITIES } from "@/data/islamic-data";
import { HomeMessages, Locale } from "@/lib/i18n";
import { AppTourArtboards } from "./AppTourArtboards";
import {
  ManuscriptCorners,
  OctagonalIconFrame,
  RubElHizbMark,
  SectionSanctuaryHeader,
} from "@/shared/ui/GeometricMotifs";
import { ScrollReveal } from "@/shared/ui/MotionSanctuary";

const TAB_ICONS = {
  quran: BookOpen,
  prayers: Clock,
  worship: BarChart3,
  seasons: Moon,
  mosques: MapPin,
  hadith: ScrollText,
  desktop: Monitor,
} as const;

function getTourScreenshot(tabId: string) {
  switch (tabId) {
    case "quran":
      return appScreenshots.quranTour;
    case "prayers":
      return appScreenshots.prayersTour;
    case "mosques":
      return appScreenshots.mosquesTour;
    case "hadith":
      return appScreenshots.hadithTour;
    default:
      return null;
  }
}

export function AppTourSection({
  locale,
  messages: tour,
}: {
  locale: Locale;
  messages: HomeMessages["appTour"];
}) {
  const isAr = locale === "ar";
  const [activeId, setActiveId] = useState<string>(tour.tabs[0].id);
  const [selectedCityId, setSelectedCityId] =
    useState<CityPrayerPreview["id"]>("cairo");

  const chapterRefs = useRef<Record<string, HTMLElement | null>>({});
  const manualJumpLockRef = useRef(false);
  const manualJumpTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeIndex = Math.max(
    0,
    tour.tabs.findIndex((t) => t.id === activeId)
  );
  const activeTab = tour.tabs[activeIndex] ?? tour.tabs[0];
  const activeCity =
    QUICK_CITIES.find((c) => c.id === selectedCityId) ?? QUICK_CITIES[0];
  const screenshotSrc = getTourScreenshot(activeTab.id);

  useEffect(() => {
    const elements = tour.tabs
      .map((tab) => chapterRefs.current[tab.id])
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (manualJumpLockRef.current) return;

        const visible = entries
          .filter((e) => e.isIntersecting && e.boundingClientRect.height > 0)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top - window.innerHeight * 0.34) -
              Math.abs(b.boundingClientRect.top - window.innerHeight * 0.34)
          );

        if (visible.length > 0) {
          const nextId = visible[0].target.getAttribute("data-tour-id");
          if (nextId) {
            setActiveId(nextId);
          }
        }
      },
      {
        rootMargin: "-30% 0px -42% 0px",
        threshold: [0.2, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      if (manualJumpTimerRef.current) {
        clearTimeout(manualJumpTimerRef.current);
      }
    };
  }, [tour.tabs]);

  const handleDesktopJump = (tabId: string) => {
    setActiveId(tabId);
    manualJumpLockRef.current = true;
    if (manualJumpTimerRef.current) {
      clearTimeout(manualJumpTimerRef.current);
    }
    manualJumpTimerRef.current = setTimeout(() => {
      manualJumpLockRef.current = false;
    }, 700);
    const target = chapterRefs.current[tabId];
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <section
      id="tour"
      className="sanctuary-container sanctuary-section-y scroll-mt-24"
    >
      <ScrollReveal>
        <SectionSanctuaryHeader
          eyebrow={tour.eyebrow}
          title={tour.title}
          subtitle={tour.subtitle}
        />
      </ScrollReveal>

      {/* Desktop: Sticky Scroll-Synced Phone Stage + Editorial World Chapters */}
      <div className="mt-10 hidden lg:grid lg:grid-cols-12 lg:items-start lg:gap-10">
        {/* Scrollable World Chapters */}
        <div className="space-y-5 lg:col-span-6">
          {tour.tabs.map((tab, idx) => {
            const Icon =
              TAB_ICONS[tab.id as keyof typeof TAB_ICONS] ?? BookOpen;
            const selected = tab.id === activeTab.id;

            return (
              <article
                key={tab.id}
                data-tour-id={tab.id}
                ref={(el) => {
                  chapterRefs.current[tab.id] = el;
                }}
                onClick={() => handleDesktopJump(tab.id)}
                className={`relative cursor-pointer rounded-xl border p-6 transition-all duration-300 xl:p-7 ${
                  selected
                    ? "border-[#D8B467]/65 bg-[#10201A] shadow-[0_14px_34px_rgba(0,0,0,0.32)]"
                    : "border-[var(--sanctuary-border)] bg-[#0A1410]/75 opacity-75 hover:border-[#D8B467]/35 hover:opacity-100"
                }`}
              >
                {/* Start Active Accent Bar */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-5 start-0 w-[3px] rounded-full transition-opacity duration-300 ${
                    selected
                      ? "bg-gradient-to-b from-[#2A8772] via-[#D8B467] to-[#F5DFA4] opacity-100"
                      : "bg-[#D8B467]/25 opacity-0"
                  }`}
                />

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <OctagonalIconFrame active={selected}>
                      <Icon className="h-4 w-4" />
                    </OctagonalIconFrame>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-latin text-[11px] font-extrabold tracking-wider text-[#D8B467]">
                          0{idx + 1}
                        </span>
                        <span className="text-base font-bold text-[#F4EFE4]">
                          {tab.title}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#D8B467]/25 bg-[#07100D] px-2.5 py-1 text-[11px] font-semibold text-[#D8B467]">
                    {selected && <RubElHizbMark className="h-2.5 w-2.5" />}
                    <span>{tab.badge}</span>
                  </span>
                </div>

                <h3 className="font-sacred mt-4 text-xl leading-snug font-bold text-[#F4EFE4] xl:text-2xl">
                  {tab.headline}
                </h3>

                <ul className="mt-4 space-y-2.5 border-t border-[#D8B467]/12 pt-4">
                  {tab.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#A3B5AC]"
                    >
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[#2A8772]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                {tab.id === "prayers" && (
                  <div
                    className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#D8B467]/12 pt-3.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-[11px] font-semibold text-[#D8B467]">
                      {tour.citySwitcherLabel}
                    </span>
                    {QUICK_CITIES.map((city) => {
                      const cityActive = city.id === activeCity.id;
                      return (
                        <button
                          key={city.id}
                          type="button"
                          onClick={() => {
                            setActiveId("prayers");
                            setSelectedCityId(city.id);
                          }}
                          className={`rounded-sm border px-2.5 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                            cityActive
                              ? "border-[#D8B467]/65 bg-[#163B30] text-[#F5DFA4]"
                              : "border-[#D8B467]/20 bg-[#07100D] text-[#92A49B] hover:border-[#D8B467]/45 hover:text-[#F4EFE4]"
                          }`}
                        >
                          {isAr ? city.nameAr : city.nameEn}
                        </button>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Sticky Interactive Phone Stage */}
        <div className="lg:sticky lg:top-28 lg:col-span-6 lg:self-start">
          <div className="relative overflow-hidden rounded-2xl border border-[#D8B467]/40 bg-gradient-to-b from-[#0E1D18] via-[#0A1511] to-[#08110E] p-6 shadow-[0_18px_46px_rgba(0,0,0,0.38)] xl:p-8">
            <ManuscriptCorners />

            {/* Stage Telemetry & Quick-Jump Rail */}
            <div className="flex items-center justify-between gap-3 border-b border-[#D8B467]/15 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="font-latin rounded-sm border border-[#D8B467]/35 bg-[#07100D] px-2.5 py-1 text-xs font-extrabold text-[#F5DFA4] tabular-nums">
                  0{activeIndex + 1} / 0{tour.tabs.length}
                </span>
                <span className="text-sm font-bold text-[#F4EFE4]">
                  {activeTab.title}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {tour.tabs.map((tab, idx) => {
                  const isCurrent = tab.id === activeTab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleDesktopJump(tab.id)}
                      aria-label={tab.title}
                      title={tab.title}
                      className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                        isCurrent
                          ? "w-7 bg-[#E0B866]"
                          : idx < activeIndex
                            ? "w-2.5 bg-[#2A8772]"
                            : "w-2.5 bg-[#D8B467]/25 hover:bg-[#D8B467]/55"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Active Phone Artboard / Screenshot with Smooth GPU Crossfade */}
            <div
              key={activeTab.id}
              className="animate-sanctuary-stage mx-auto mt-6 max-w-[320px]"
            >
              {screenshotSrc ? (
                <div className="overflow-hidden rounded-3xl border border-[#D8B467]/35 bg-[#07100D] shadow-[0_14px_34px_rgba(0,0,0,0.45)]">
                  <Image
                    src={screenshotSrc}
                    alt={activeTab.title}
                    width={320}
                    height={640}
                    className="h-auto w-full object-cover"
                  />
                </div>
              ) : (
                <AppTourArtboards
                  activeTabId={activeTab.id}
                  isAr={isAr}
                  tour={tour}
                  activeCity={activeCity}
                  onSelectCity={setSelectedCityId}
                />
              )}
            </div>

            {/* Curated Caption Strip */}
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#D8B467]/15 pt-4 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#D8B467]">
                <RubElHizbMark className="h-3 w-3" />
                <span>{activeTab.badge}</span>
              </span>
              <span className="truncate text-[#92A49B]">
                {activeTab.headline}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet: Compact Interactive Tabs + Single Phone Stage */}
      <div className="mt-8 lg:hidden">
        <div
          role="tablist"
          aria-label={tour.title}
          className="flex gap-2 overflow-x-auto pb-2"
        >
          {tour.tabs.map((tab, idx) => {
            const Icon =
              TAB_ICONS[tab.id as keyof typeof TAB_ICONS] ?? BookOpen;
            const selected = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(tab.id)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                  selected
                    ? "border-[#D8B467]/70 bg-[#142B23] text-[#F5DFA4]"
                    : "border-[var(--sanctuary-border)] bg-[#0D1915] text-[#A3B5AC]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-[#D8B467]" />
                <span className="font-latin text-[10px] text-[#D8B467]/80">
                  0{idx + 1}
                </span>
                <span>{tab.title}</span>
              </button>
            );
          })}
        </div>

        <div className="relative mt-4 overflow-hidden rounded-2xl border border-[#D8B467]/35 bg-[#0D1915] p-5 shadow-[0_14px_38px_rgba(0,0,0,0.3)] sm:p-7">
          <ManuscriptCorners />

          <div
            key={activeTab.id}
            className="animate-sanctuary-stage grid items-center gap-6 sm:grid-cols-12"
          >
            <div className="mx-auto w-full max-w-[300px] sm:col-span-6">
              {screenshotSrc ? (
                <div className="overflow-hidden rounded-3xl border border-[#D8B467]/30 bg-[#07100D]">
                  <Image
                    src={screenshotSrc}
                    alt={activeTab.title}
                    width={320}
                    height={640}
                    className="h-auto w-full object-cover"
                  />
                </div>
              ) : (
                <AppTourArtboards
                  activeTabId={activeTab.id}
                  isAr={isAr}
                  tour={tour}
                  activeCity={activeCity}
                  onSelectCity={setSelectedCityId}
                />
              )}
            </div>

            <div className="sm:col-span-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D8B467]">
                <RubElHizbMark className="h-3 w-3" />
                <span>{activeTab.badge}</span>
              </span>
              <h3 className="font-sacred mt-1.5 text-xl leading-snug font-bold text-[#F4EFE4] sm:text-2xl">
                {activeTab.headline}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {activeTab.points.map((pt) => (
                  <li
                    key={pt}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[#92A49B]"
                  >
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#2A8772]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              {activeTab.id === "prayers" && (
                <p className="mt-4 text-[11px] font-medium text-[#D8B467]">
                  {tour.citySwitcherLabel}{" "}
                  {QUICK_CITIES.map((c) => (isAr ? c.nameAr : c.nameEn)).join(
                    " • "
                  )}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
