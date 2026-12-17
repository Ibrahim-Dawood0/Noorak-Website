import Link from "next/link";
import {
  BellRing,
  BookOpen,
  Compass,
  Download,
  ExternalLink,
  HeartHandshake,
  MapPin,
  ScrollText,
  Volume2,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  AboutMessages,
  buildLocalizedPath,
  CommonMessages,
  Locale,
} from "@/lib/i18n";
import { FooterSection } from "../FooterSection";
import {
  GoldHairlineDivider,
  ManuscriptCorners,
  OctagonalIconFrame,
  OctagramPatternOverlay,
  RubElHizbMark,
  SANCTUARY_PRIMARY_CTA,
  SANCTUARY_SECONDARY_BTN,
  SectionSanctuaryHeader,
} from "@/shared/ui/GeometricMotifs";
import {
  ParallaxWatermark,
  ScrollProgressThread,
  ScrollReveal,
} from "@/shared/ui/MotionSanctuary";
import { SiteHeader } from "../SiteHeader";

const SOURCE_ICONS: Record<string, typeof BookOpen> = {
  quran: BookOpen,
  hadith: ScrollText,
  prayers: Compass,
  audio: Volume2,
  mosques: MapPin,
  native: BellRing,
};

export function AboutPageView({
  locale,
  common,
  messages: t,
}: {
  locale: Locale;
  common: CommonMessages;
  messages: AboutMessages;
}) {
  const homePath = buildLocalizedPath(locale, "/");

  return (
    <div className="min-h-screen bg-[#07100D] text-[#F2EFE9]">
      <ScrollProgressThread locale={locale} />
      <SiteHeader locale={locale} messages={common} activePage="about" />

      <main id="main-content">
        {/* Asymmetric 7/5 Manifesto Hero + Illuminated Quranic Covenant Plaque */}
        <section className="relative overflow-hidden border-b border-[var(--sanctuary-border)] bg-gradient-to-b from-[#07100D] via-[#0B1713] to-[#07100D] py-14 sm:py-20">
          <ParallaxWatermark
            speed={0.05}
            className="pointer-events-none absolute inset-0 text-[#2A8772]"
          >
            <OctagramPatternOverlay />
          </ParallaxWatermark>

          <div className="sanctuary-container relative grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Editorial Narrative Lead (~58%) */}
            <div className="lg:col-span-7">
              <div
                style={{ animationDelay: "40ms" }}
                className="animate-sanctuary-rise inline-flex items-center gap-2 rounded-sm border border-[#D8B467]/35 bg-[#0D1915] px-4 py-1.5 text-xs font-bold text-[#E0B866]"
              >
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>{t.eyebrow}</span>
              </div>

              <h1
                style={{ animationDelay: "100ms" }}
                className="animate-sanctuary-rise font-sacred mt-5 text-3xl leading-[1.24] font-bold text-[#F4EFE4] sm:text-5xl"
              >
                {t.title}
              </h1>

              <p
                style={{ animationDelay: "160ms" }}
                className="animate-sanctuary-rise mt-4 max-w-2xl text-sm leading-relaxed text-[#9BB0A6] sm:text-base"
              >
                {t.subtitle}
              </p>

              {/* Unified 1px-Ruled Waqf Pledge Strip */}
              <div
                style={{ animationDelay: "220ms" }}
                className="animate-sanctuary-rise mt-7 flex flex-wrap items-center gap-3"
              >
                <div className="inline-flex flex-wrap items-center divide-x divide-[#D8B467]/20 rounded-sm border border-[#D8B467]/30 bg-[#0A1511]/95 rtl:divide-x-reverse">
                  {t.badges.map((badge) => (
                    <span
                      key={badge}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#F5DFA4]"
                    >
                      <RubElHizbMark className="h-2.5 w-2.5 text-[#D8B467]" />
                      <span>{badge}</span>
                    </span>
                  ))}
                </div>
                <span className="rounded-sm border border-[#D8B467]/20 bg-[#0A1511] px-3 py-2 text-xs font-medium text-[#D8B467]/90">
                  {t.lastUpdated}
                </span>
              </div>
            </div>

            {/* Sacred Inspiration Plaque (~42%) */}
            <div
              style={{ animationDelay: "200ms" }}
              className="animate-sanctuary-rise relative border border-[#D8B467]/40 bg-gradient-to-br from-[#0F2620] via-[#12332B] to-[#091511] p-7 text-center shadow-[0_16px_42px_rgba(0,0,0,0.35)] sm:p-9 lg:col-span-5"
            >
              <ManuscriptCorners color="rgba(224, 184, 102, 0.5)" />
              <div className="mx-auto inline-flex items-center gap-2 text-[11px] font-bold tracking-wider text-[#E0B866]">
                <RubElHizbMark className="h-3 w-3" />
                <span>{t.storySection.eyebrow}</span>
                <RubElHizbMark className="h-3 w-3" />
              </div>

              <p
                lang="ar"
                dir="rtl"
                className="font-sacred mt-5 text-2xl leading-relaxed font-bold text-[#FBF7EE] sm:text-3xl"
              >
                {t.storySection.waqfQuote}
              </p>

              <div className="mx-auto my-5 h-px w-20 bg-gradient-to-r from-transparent via-[#D8B467]/70 to-transparent" />

              <p className="text-xs leading-relaxed text-[#C4D4CC] sm:text-sm">
                {t.storySection.waqfSource}
              </p>
            </div>
          </div>
        </section>

        {/* 38/62 Sticky Scrollytelling: Mission Story + 4 Non-Negotiable Pillars */}
        <section className="sanctuary-container sanctuary-section-y">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Sticky Editorial Mission Column (~38%) */}
            <div className="relative lg:sticky lg:top-[104px] lg:col-span-5">
              <ParallaxWatermark
                speed={0.07}
                className="pointer-events-none select-none"
              >
                <span
                  aria-hidden="true"
                  className="font-sacred block text-5xl leading-none font-bold text-[#D8B467]/[0.09] sm:text-6xl"
                >
                  {common.brand}
                </span>
              </ParallaxWatermark>

              <div className="relative -mt-4">
                <ScrollReveal variant="side">
                  <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#E0B866]">
                    <RubElHizbMark className="h-3.5 w-3.5 text-[#E0B866]" />
                    <span>{t.storySection.eyebrow}</span>
                  </div>

                  <h2 className="font-sacred mt-3 text-2xl leading-[1.35] font-bold text-[#F4EFE4] sm:text-3xl">
                    {t.storySection.title}
                  </h2>
                </ScrollReveal>

                <ScrollReveal variant="line" className="my-5">
                  <div className="h-px w-24 bg-gradient-to-r from-[#D8B467] to-transparent rtl:bg-gradient-to-l" />
                </ScrollReveal>

                <ScrollReveal delayMs={80}>
                  <div className="space-y-4 text-sm leading-relaxed text-[#A7B9B0] sm:text-base">
                    {t.storySection.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </ScrollReveal>
              </div>
            </div>

            {/* Unfolding 4 Core Pillars Column (~62%) */}
            <div className="lg:col-span-7">
              <ScrollReveal>
                <div className="mb-6 flex items-center justify-between gap-4 border-b border-[#D8B467]/20 pb-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D8B467]">
                      <RubElHizbMark className="h-3 w-3" />
                      <span>{t.pillarsSection.eyebrow}</span>
                    </span>
                    <h2 className="font-sacred mt-1.5 text-xl font-bold text-[#F4EFE4] sm:text-2xl">
                      {t.pillarsSection.title}
                    </h2>
                  </div>
                  <span className="font-latin shrink-0 rounded-sm border border-[#D8B467]/30 bg-[#0D1915] px-2.5 py-1 text-xs font-bold text-[#F5DFA4]">
                    01 — 0{t.pillarsSection.items.length}
                  </span>
                </div>
              </ScrollReveal>

              <div className="space-y-4">
                {t.pillarsSection.items.map((item, idx) => (
                  <ScrollReveal
                    key={item.metric}
                    variant="side"
                    delayMs={Math.min(idx * 80, 240)}
                  >
                    <article
                      className={`group relative overflow-hidden rounded-xl border p-6 transition-all duration-300 hover:-translate-y-0.5 ${
                        idx === 0
                          ? "border-[#D8B467]/45 bg-gradient-to-br from-[#0F2620] via-[#12332B] to-[#0B1914]"
                          : "border-[var(--sanctuary-border)] bg-[#0D1915] hover:border-[#D8B467]/50 hover:bg-[#101F1A]"
                      }`}
                    >
                      {idx === 0 && (
                        <ManuscriptCorners color="rgba(224, 184, 102, 0.4)" />
                      )}
                      <div className="flex items-start gap-4">
                        <OctagonalIconFrame active>
                          <span className="font-sacred text-sm font-bold text-[#F5DFA4]">
                            {item.metric}
                          </span>
                        </OctagonalIconFrame>
                        <div className="flex-1">
                          <h3 className="text-base font-bold text-[#F4EFE4] sm:text-lg">
                            {item.title}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-[#9BB0A6] sm:text-sm">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    </article>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        <GoldHairlineDivider />

        {/* Verified Sources & Provenance Index (01..06) */}
        <section className="sanctuary-container sanctuary-section-y">
          <ScrollReveal>
            <SectionSanctuaryHeader
              eyebrow={t.sourcesSection.eyebrow}
              title={t.sourcesSection.title}
              subtitle={t.sourcesSection.subtitle}
            />
          </ScrollReveal>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {t.sourcesSection.items.map((item, idx) => {
              const Icon = SOURCE_ICONS[item.id] ?? BookOpen;
              return (
                <ScrollReveal
                  key={item.id}
                  delayMs={Math.min((idx % 3) * 80, 160)}
                >
                  <article className="group flex h-full flex-col justify-between rounded-xl border border-[#D8B467]/25 bg-[#0D1915] p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D8B467]/55 hover:bg-[#101F1A]">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <OctagonalIconFrame>
                            <Icon className="h-4 w-4 text-[#E0B866]" />
                          </OctagonalIconFrame>
                          <span className="font-latin text-[11px] font-bold text-[#D8B467]/75">
                            0{idx + 1}
                          </span>
                        </div>
                        <span className="rounded-sm border border-[#D8B467]/25 bg-[#07100D] px-2.5 py-1 text-[11px] font-semibold text-[#D8B467]">
                          {item.tag}
                        </span>
                      </div>

                      <div className="mt-4 h-px w-12 bg-gradient-to-r from-[#D8B467]/60 to-transparent transition-all duration-300 group-hover:w-20 rtl:bg-gradient-to-l" />

                      <h3 className="mt-4 text-base font-bold text-[#F4EFE4]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#92A49B] sm:text-sm">
                        {item.description}
                      </p>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </section>

        <GoldHairlineDivider />

        {/* Contribute / Sadaqah Jariyah Covenant Vault */}
        <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-2xl border border-[#D8B467]/35 bg-[#0D1915] p-6 shadow-[0_14px_38px_rgba(0,0,0,0.3)] sm:p-10">
              <ManuscriptCorners />
              <SectionSanctuaryHeader
                eyebrow={t.contributeSection.eyebrow}
                title={t.contributeSection.title}
                subtitle={t.contributeSection.subtitle}
              />

              {/* 1px-Ruled Contribution Ledger */}
              <div className="mt-8 grid divide-y divide-[#D8B467]/15 border border-[#D8B467]/20 bg-[#07100D]/90 md:grid-cols-3 md:divide-x md:divide-y-0 md:rtl:divide-x-reverse">
                {t.contributeSection.ways.map((way, idx) => (
                  <div key={way.title} className="p-5 sm:p-6">
                    <span className="font-latin text-[11px] font-bold tracking-widest text-[#D8B467]/75">
                      0{idx + 1}
                    </span>
                    <h3 className="mt-2 text-sm font-bold text-[#E5C67E]">
                      {way.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#92A49B]">
                      {way.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={`${homePath}#download`}
                  className={`inline-flex h-11 items-center gap-2 rounded-xl px-5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_PRIMARY_CTA}`}
                >
                  <Download className="h-3.5 w-3.5 text-[#F2D184]" />
                  <span>{t.contributeSection.downloadCta}</span>
                </Link>
                <a
                  href={siteConfig.githubRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex h-11 items-center gap-2 rounded-xl px-5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_SECONDARY_BTN}`}
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#D8B467]" />
                  <span>{t.contributeSection.githubCta}</span>
                </a>
                <Link
                  href={`${homePath}#feedback`}
                  className={`inline-flex h-11 items-center gap-2 rounded-xl px-5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_SECONDARY_BTN}`}
                >
                  <span>{t.contributeSection.feedbackCta}</span>
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <FooterSection locale={locale} messages={common} />
    </div>
  );
}
