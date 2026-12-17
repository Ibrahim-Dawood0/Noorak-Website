"use client";

import { useEffect, useRef, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  Wrench,
  Zap,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildTrackedDownloadPath } from "@/features/downloads/domain/download-rules";
import { formatUtcDate } from "@/shared/lib/format";
import { ReleaseDownloadInfo } from "@/lib/github-release";
import { HomeMessages, Locale } from "@/lib/i18n";
import {
  AppReleaseItem,
  ReleaseHighlight,
  ReleaseHighlightType,
  ReleaseType,
} from "@/shared/domain/entities";
import {
  ManuscriptCorners,
  RubElHizbMark,
  SANCTUARY_PRIMARY_CTA,
  SANCTUARY_SECONDARY_BTN,
  SectionSanctuaryHeader,
} from "@/shared/ui/GeometricMotifs";
import { useLandingState } from "./LandingStateProvider";
import { ScrollProgressSpine, ScrollReveal } from "@/shared/ui/MotionSanctuary";

interface ReleasesTimelineSectionProps {
  locale: Locale;
  messages: HomeMessages["timeline"];
  releases: AppReleaseItem[];
  latestFallback: ReleaseDownloadInfo;
}

function getHighlightBadge(
  type: ReleaseHighlightType,
  labels: HomeMessages["timeline"]["highlightBadges"]
) {
  switch (type) {
    case "fix":
      return {
        label: labels.fix,
        icon: Wrench,
        className: "border-[#2A8772]/50 bg-[#112E25] text-[#8CD9C3]",
      };
    case "improvement":
      return {
        label: labels.improvement,
        icon: Zap,
        className: "border-[#D8B467]/40 bg-[#1B3128]/70 text-[#E5C67E]",
      };
    case "feature":
    default:
      return {
        label: labels.feature,
        icon: CheckCircle2,
        className: "border-[#D8B467]/45 bg-[#D8B467]/12 text-[#F5DFA4]",
      };
  }
}

export function ReleasesTimelineSection({
  locale,
  messages: t,
  releases,
  latestFallback,
}: ReleasesTimelineSectionProps) {
  const ctx = useLandingState();
  const detectedArch = ctx?.detectedArch ?? null;
  const isAr = locale === "ar";

  const fallbackItems: AppReleaseItem[] = [
    {
      id: "github-latest-fallback",
      version: latestFallback.version,
      release_type: "minor",
      title_ar: t.fallbackTitle,
      title_en: t.fallbackTitle,
      summary_ar: latestFallback.releaseNotes ?? t.fallbackSummary,
      summary_en: latestFallback.releaseNotes ?? t.fallbackSummary,
      highlights_ar: [],
      highlights_en: [],
      apk_url: latestFallback.hasDirectApk ? latestFallback.downloadUrl : null,
      github_release_url: latestFallback.releasesPageUrl,
      is_featured: true,
      is_published: true,
      released_at:
        latestFallback.publishedAt ??
        `${siteConfig.contentLastUpdatedIso}T00:00:00.000Z`,
      created_at: `${siteConfig.contentLastUpdatedIso}T00:00:00.000Z`,
      updated_at: `${siteConfig.contentLastUpdatedIso}T00:00:00.000Z`,
    },
    {
      id: "github-windows-beta",
      version: latestFallback.windowsRelease.version,
      release_type: "minor",
      title_ar: t.windowsFallbackTitle,
      title_en: t.windowsFallbackTitle,
      summary_ar: t.windowsFallbackSummary,
      summary_en: t.windowsFallbackSummary,
      highlights_ar: [],
      highlights_en: [],
      apk_url: latestFallback.windowsRelease.hasDirectInstaller
        ? latestFallback.windowsRelease.downloadUrl
        : null,
      github_release_url: latestFallback.windowsRelease.releasesPageUrl,
      is_featured: false,
      is_published: true,
      released_at:
        latestFallback.windowsRelease.publishedAt ??
        `${siteConfig.contentLastUpdatedIso}T00:00:00.000Z`,
      created_at: `${siteConfig.contentLastUpdatedIso}T00:00:00.000Z`,
      updated_at: `${siteConfig.contentLastUpdatedIso}T00:00:00.000Z`,
    },
  ];

  const hasBetaInDb = releases.some((r) =>
    r.version.toLowerCase().includes("beta")
  );
  const items: AppReleaseItem[] =
    releases.length > 0
      ? hasBetaInDb
        ? releases
        : [...releases, fallbackItems[1]]
      : fallbackItems;

  const [activeIdx, setActiveIdx] = useState(0);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const nodes = itemRefs.current.filter(
      (n): n is HTMLElement => n !== null
    );
    if (nodes.length <= 1) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top - window.innerHeight * 0.4) -
              Math.abs(b.boundingClientRect.top - window.innerHeight * 0.4)
          );
        if (visible.length > 0) {
          const idxStr = visible[0].target.getAttribute("data-release-idx");
          if (idxStr !== null) {
            const parsed = Number.parseInt(idxStr, 10);
            if (!Number.isNaN(parsed)) {
              setActiveIdx(parsed);
            }
          }
        }
      },
      {
        rootMargin: "-20% 0px -45% 0px",
        threshold: [0.15, 0.45],
      }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [items.length]);

  return (
    <section
      id="timeline"
      className="sanctuary-container sanctuary-section-y scroll-mt-24"
    >
      <ScrollReveal>
        <SectionSanctuaryHeader
          eyebrow={t.eyebrow}
          title={t.title}
          subtitle={t.subtitle}
        />
      </ScrollReveal>

      <div className="relative mt-12">
        {/* Scroll-Lit Vertical Gold Spine */}
        <ScrollProgressSpine className="absolute top-5 bottom-5 start-3.5 sm:start-5" />

        <div className="space-y-8">
          {items.map((item, idx) => {
            const title = isAr
              ? item.title_ar
              : item.title_en?.trim() || item.title_ar;
            const summary = isAr
              ? item.summary_ar
              : item.summary_en?.trim() || item.summary_ar;
            const highlights: ReleaseHighlight[] = isAr
              ? item.highlights_ar
              : item.highlights_en?.length > 0
                ? item.highlights_en
                : item.highlights_ar;

            const dateStr = formatUtcDate(item.released_at, locale);

            const isLatest = idx === 0 || item.is_featured;
            const isLit = idx <= activeIdx;
            const isFocused = idx === activeIdx;

            const isWindowsBeta =
              item.id === "github-windows-beta" ||
              item.version.toLowerCase().includes("beta");

            const downloadHref = item.apk_url
              ? buildTrackedDownloadPath({
                  source: "timeline",
                  locale,
                  version: item.version,
                  platform: isWindowsBeta ? "windows" : "android",
                  target: item.apk_url,
                  arch: isWindowsBeta ? null : detectedArch,
                })
              : null;

            return (
              <article
                key={item.id}
                data-release-idx={idx}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                className="relative ps-10 sm:ps-14"
              >
                {/* Illuminated Octagonal/Square Spine Node */}
                <span
                  aria-hidden="true"
                  className={`absolute start-0 top-6 flex h-7 w-7 items-center justify-center rounded-sm border transition-all duration-300 sm:start-1.5 ${
                    isFocused || isLatest
                      ? "border-[#F5DFA4] bg-[#163C31] shadow-[0_0_18px_rgba(216,180,103,0.45)]"
                      : isLit
                        ? "border-[#D8B467]/65 bg-[#0F231D]"
                        : "border-[#D8B467]/30 bg-[#07100D]"
                  }`}
                >
                  <RubElHizbMark
                    className={`h-3.5 w-3.5 transition-colors duration-300 ${
                      isFocused || isLatest
                        ? "text-[#F5DFA4]"
                        : isLit
                          ? "text-[#D8B467]"
                          : "text-[#D8B467]/50"
                    }`}
                  />
                </span>

                <ScrollReveal
                  variant="side"
                  delayMs={Math.min(idx * 80, 240)}
                >
                  <div
                    className={`relative overflow-hidden rounded-2xl border transition-all duration-300 ${
                      isLatest
                        ? "border-[#D8B467]/50 bg-gradient-to-br from-[#10251F] via-[#0B1713] to-[#08120F] shadow-[0_14px_38px_rgba(0,0,0,0.32)]"
                        : isFocused
                          ? "border-[#D8B467]/45 bg-[#0D1A15]"
                          : "border-[var(--sanctuary-border)] bg-[#0A1511]/95 hover:border-[#D8B467]/35"
                    }`}
                  >
                    {isLatest && (
                      <ManuscriptCorners color="rgba(224, 184, 102, 0.45)" />
                    )}

                    {/* Asymmetric 28/72 Editorial Release Spread */}
                    <div className="grid md:grid-cols-12">
                      {/* Version & Metadata Rail */}
                      <div className="flex flex-col justify-between gap-4 border-b border-[#D8B467]/15 bg-[#07100D]/55 p-5 sm:p-6 md:col-span-4 md:border-e md:border-b-0">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-latin inline-flex items-center rounded-sm border border-[#D8B467]/50 bg-[#132922] px-3 py-1 text-sm font-extrabold text-[#F5DFA4] tabular-nums">
                              {item.version}
                            </span>

                            {idx === 0 && (
                              <span className="inline-flex items-center gap-1 rounded-sm border border-[#D8B467]/45 bg-[#0C1713] px-2.5 py-1 text-[11px] font-bold text-[#F5DFA4]">
                                <RubElHizbMark className="h-2.5 w-2.5 text-[#D8B467]" />
                                <span>{t.latestBadge}</span>
                              </span>
                            )}
                            {isWindowsBeta && (
                              <span className="inline-flex items-center gap-1 rounded-sm border border-[#2A8772]/50 bg-[#102921] px-2.5 py-1 text-[11px] font-bold text-[#8CD9C3]">
                                <span>{t.betaBadge}</span>
                              </span>
                            )}
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span className="rounded-sm border border-[#D8B467]/20 bg-[#0D1915] px-2.5 py-1 text-[11px] font-semibold text-[#D8B467]">
                              {t.releaseTypes[
                                item.release_type as ReleaseType
                              ] ?? item.release_type}
                            </span>
                          </div>
                        </div>

                        <div className="inline-flex items-center gap-2 border-t border-[#D8B467]/12 pt-3 text-xs font-medium text-[#92A49B]">
                          <Calendar className="h-3.5 w-3.5 text-[#D8B467]" />
                          <span>{dateStr}</span>
                        </div>
                      </div>

                      {/* Narrative & Changelog Ledger */}
                      <div className="p-5 sm:p-7 md:col-span-8">
                        <h3 className="font-sacred text-xl leading-snug font-bold text-[#F4EFE4] sm:text-2xl">
                          {title}
                        </h3>

                        {summary && (
                          <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-[#A3B5AC]">
                            {summary}
                          </p>
                        )}

                        {highlights.length > 0 && (
                          <ul className="mt-5 space-y-2.5 border-t border-[#D8B467]/15 pt-4">
                            {highlights.map((h, hIdx) => {
                              const badge = getHighlightBadge(
                                h.type,
                                t.highlightBadges
                              );
                              const BadgeIcon = badge.icon;
                              return (
                                <li
                                  key={`${item.id}-h-${hIdx}`}
                                  className="flex items-start gap-2.5 text-sm text-[#E2E8E5]"
                                >
                                  <span
                                    className={`mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-sm border px-2 py-0.5 text-[10px] font-bold ${badge.className}`}
                                  >
                                    <BadgeIcon className="h-3 w-3" />
                                    <span>{badge.label}</span>
                                  </span>
                                  <span className="leading-relaxed">
                                    {h.text}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        )}

                        {(downloadHref || item.github_release_url) && (
                          <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#D8B467]/12 pt-4">
                            {downloadHref && (
                              <a
                                href={downloadHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={ctx?.incrementDownloadCount}
                                className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_PRIMARY_CTA}`}
                              >
                                <Download className="h-3.5 w-3.5 text-[#F2D184]" />
                                <span>{t.downloadBtn}</span>
                              </a>
                            )}
                            {item.github_release_url && (
                              <a
                                href={item.github_release_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_SECONDARY_BTN}`}
                              >
                                <ExternalLink className="h-3.5 w-3.5 text-[#D8B467]" />
                                <span>{t.githubBtn}</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
