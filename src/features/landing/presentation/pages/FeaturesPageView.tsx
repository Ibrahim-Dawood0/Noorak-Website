import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Smartphone,
  X,
} from "lucide-react";
import {
  buildLocalizedPath,
  CommonMessages,
  FeaturesMessages,
  Locale,
  TopicHubId,
  TopicsMessages,
} from "@/lib/i18n";
import { FeaturesFilterGrid } from "./FeaturesFilterGrid";
import { FooterSection } from "../FooterSection";
import {
  GoldHairlineDivider,
  ManuscriptCorners,
  OctagramPatternOverlay,
  RubElHizbMark,
  SANCTUARY_PRIMARY_CTA,
  SANCTUARY_SECONDARY_BTN,
  SectionSanctuaryHeader,
} from "@/shared/ui/GeometricMotifs";
import {
  CountUpMetric,
  ScrollProgressThread,
  ScrollReveal,
} from "@/shared/ui/MotionSanctuary";
import { SiteHeader } from "../SiteHeader";

interface FeaturesPageViewProps {
  locale: Locale;
  common: CommonMessages;
  messages: FeaturesMessages;
  topics: TopicsMessages;
  releaseVersion?: string;
  downloadCount?: number;
}

const TOPIC_ORDER: TopicHubId[] = ["prayer", "hadith", "quran"];

export function FeaturesPageView({
  locale,
  common,
  messages: t,
  topics,
  releaseVersion,
  downloadCount,
}: FeaturesPageViewProps) {
  const downloadHref = buildLocalizedPath(locale, "/#download");
  const guideHref = buildLocalizedPath(locale, "/guide");
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen bg-[#07100D] text-[#F2EFE9]">
      <ScrollProgressThread locale={locale} />
      <SiteHeader locale={locale} messages={common} activePage="features" />

      <main id="main-content">
        {/* Asymmetric Editorial Hero + Telemetry Proof Ledger */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#07100D] via-[#0B1713] to-[#07100D] py-14 sm:py-20">
          <div className="text-[#2A8772]">
            <OctagramPatternOverlay />
          </div>

          <div className="sanctuary-container relative grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Editorial Title Lead (~58%) */}
            <div className="lg:col-span-7">
              <div
                style={{ animationDelay: "40ms" }}
                className="animate-sanctuary-rise inline-flex items-center gap-2 rounded-sm border border-[#D8B467]/35 bg-[#0D1915] px-4 py-1.5 text-xs font-bold text-[#E0B866]"
              >
                <RubElHizbMark className="h-3.5 w-3.5 text-[#E0B866]" />
                <span>{t.eyebrow}</span>
              </div>

              <h1
                style={{ animationDelay: "110ms" }}
                className="animate-sanctuary-rise font-sacred mt-5 text-3xl leading-[1.22] font-bold text-[#F4EFE4] sm:text-5xl"
              >
                {t.title}
              </h1>

              <p
                style={{ animationDelay: "180ms" }}
                className="animate-sanctuary-rise mt-4 max-w-2xl text-sm leading-relaxed text-[#9BB0A6] sm:text-base"
              >
                {t.subtitle}
              </p>

              <div
                style={{ animationDelay: "240ms" }}
                className="animate-sanctuary-rise mt-7 flex flex-wrap items-center gap-3.5"
              >
                <Link
                  href={downloadHref}
                  className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_PRIMARY_CTA}`}
                >
                  <Download className="h-4 w-4 text-[#F2D184]" />
                  <span>{t.closingCta.downloadBtn}</span>
                </Link>
                <span className="rounded-sm border border-[#D8B467]/20 bg-[#0A1511] px-3 py-2 text-xs font-medium text-[#D8B467]/90">
                  {t.lastUpdated}
                </span>
              </div>
            </div>

            {/* Crisp Sharp-Ruled Architectural Telemetry Ledger (~42%) */}
            <div
              style={{ animationDelay: "220ms" }}
              className="animate-sanctuary-rise relative border border-[#D8B467]/30 bg-[#0A1511]/95 lg:col-span-5"
            >
              <ManuscriptCorners color="rgba(216, 180, 103, 0.45)" />
              <div className="divide-y divide-[#D8B467]/15">
                {t.proofMetrics.map((metric, idx) => (
                  <div
                    key={metric.label}
                    className="flex items-center justify-between gap-4 px-5 py-4.5 sm:px-6"
                  >
                    <div>
                      <span className="font-latin text-[10px] font-bold tracking-widest text-[#D8B467]/75">
                        0{idx + 1}
                      </span>
                      <span className="mt-0.5 block text-sm font-bold text-[#F4EFE4]">
                        {metric.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-[#92A49B]">
                        {metric.detail}
                      </span>
                    </div>
                    <CountUpMetric
                      value={metric.value}
                      className="font-latin shrink-0 text-2xl font-black text-[#F5DFA4] tabular-nums sm:text-3xl"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 4-Chapter Sticky Scrollytelling Flow */}
        <FeaturesFilterGrid locale={locale} messages={t} />

        <GoldHairlineDivider />

        {/* Focused Topic Hubs Cross-Links */}
        <section className="sanctuary-container sanctuary-section-y">
          <ScrollReveal>
            <SectionSanctuaryHeader
              centered
              eyebrow={t.topicHubs.eyebrow}
              title={t.topicHubs.title}
              subtitle={t.topicHubs.subtitle}
            />
          </ScrollReveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {TOPIC_ORDER.map((id, idx) => {
              const hub = topics.hubs[id];
              return (
                <ScrollReveal key={id} delayMs={idx * 90}>
                  <Link
                    href={buildLocalizedPath(locale, hub.slug)}
                    className="group flex h-full flex-col justify-between rounded-xl border border-[#D8B467]/25 bg-[#0D1915] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#D8B467]/60 hover:bg-[#10201A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#E0B866]">
                        <RubElHizbMark className="h-2.5 w-2.5" />
                        <span>{hub.eyebrow}</span>
                      </span>
                      <h2 className="mt-3 text-lg font-bold text-[#F4EFE4] group-hover:text-[#F6E2A8]">
                        {hub.shortLabel}
                      </h2>
                      <p className="mt-2 text-xs leading-relaxed text-[#9BB0A6] sm:text-sm">
                        {hub.shortDesc}
                      </p>
                    </div>

                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#D8B467]">
                      <span>{t.topicHubs.exploreLabel}</span>
                      <ArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                    </span>
                  </Link>
                </ScrollReveal>
              );
            })}
          </div>
        </section>

        <GoldHairlineDivider />

        {/* Semantic HTML Comparison Table (GEO + Accessibility Friendly) */}
        <section className="sanctuary-container sanctuary-section-y">
          <ScrollReveal>
            <SectionSanctuaryHeader
              centered
              eyebrow={t.comparison.eyebrow}
              title={t.comparison.title}
              subtitle={t.comparison.subtitle}
            />
          </ScrollReveal>

          <ScrollReveal delayMs={100}>
            <div className="mt-10 overflow-x-auto rounded-xl border border-[#D8B467]/30 bg-[#0D1915]">
              <table className="w-full min-w-[640px] border-collapse text-start">
                <thead>
                  <tr className="border-b border-[#D8B467]/20 bg-[#0A1410] text-xs font-bold text-[#E0B866]">
                    <th scope="col" className="px-6 py-4 text-start">
                      {t.comparison.colTopic}
                    </th>
                    <th scope="col" className="px-6 py-4 text-start text-[#92A49B]">
                      {t.comparison.colTypical}
                    </th>
                    <th scope="col" className="px-6 py-4 text-start text-[#6EE7B7]">
                      {t.comparison.colZad}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--sanctuary-border)]">
                  {t.comparison.rows.map((row) => (
                    <tr
                      key={row.topic}
                      className="align-top text-sm transition-colors hover:bg-[#11221C]/70"
                    >
                      <th
                        scope="row"
                        className="px-6 py-5 text-start font-bold text-[#F4EFE4]"
                      >
                        {row.topic}
                      </th>
                      <td className="px-6 py-5 text-xs leading-relaxed text-[#92A49B]">
                        <div className="flex items-start gap-2">
                          <X className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]/75" />
                          <span>{row.typical}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-xs leading-relaxed font-semibold text-[#D6F5E8]">
                        <div className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                          <span>{row.zad}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ScrollReveal>
        </section>

        {/* Closing Sanctuary CTA */}
        <section className="mx-auto max-w-5xl px-5 pb-16 sm:px-8 sm:pb-24">
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-2xl border border-[#D8B467]/35 bg-gradient-to-br from-[#0F2620] via-[#12362D] to-[#0D1915] px-6 py-10 text-center sm:px-10">
              <ManuscriptCorners color="rgba(224, 184, 102, 0.4)" />
              <h2 className="font-sacred text-2xl font-bold text-[#FBF7EE] sm:text-3xl">
                {t.closingCta.title}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#B2C2BA]">
                {t.closingCta.subtitle}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href={downloadHref}
                  className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_PRIMARY_CTA}`}
                >
                  <Download className="h-4 w-4 text-[#F2D184]" />
                  <span>{t.closingCta.downloadBtn}</span>
                </Link>
                <Link
                  href={guideHref}
                  className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_SECONDARY_BTN}`}
                >
                  <Smartphone className="h-4 w-4 text-[#D8B467]" />
                  <span>{t.closingCta.guideBtn}</span>
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <FooterSection
        locale={locale}
        messages={common}
        releaseVersion={releaseVersion}
        downloadCount={downloadCount}
      />
    </div>
  );
}
