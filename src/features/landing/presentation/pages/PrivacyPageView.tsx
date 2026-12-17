import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Laptop,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  buildLocalizedPath,
  CommonMessages,
  Locale,
  PrivacyMessages,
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
import { PrivacyCharterNav } from "./PrivacyCharterNav";
import { SiteHeader } from "../SiteHeader";

export function PrivacyPageView({
  locale,
  common,
  messages: t,
}: {
  locale: Locale;
  common: CommonMessages;
  messages: PrivacyMessages;
}) {
  const homePath = buildLocalizedPath(locale, "/");

  const charterNavItems = [
    { id: "app-privacy" as const, numeral: "01", label: t.quickNavApp },
    { id: "web-privacy" as const, numeral: "02", label: t.quickNavWeb },
    { id: "rights" as const, numeral: "03", label: t.quickNavRights },
  ];

  return (
    <div className="min-h-screen bg-[#07100D] text-[#F2EFE9]">
      <ScrollProgressThread locale={locale} />
      <SiteHeader locale={locale} messages={common} activePage="privacy" />

      <main id="main-content">
        {/* Asymmetric 7/5 Hero + Zero-Tracking Seal Ledger */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#07100D] via-[#0B1713] to-[#07100D] py-14 sm:py-20">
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
                <ShieldCheck className="h-3.5 w-3.5" />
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

              <div
                style={{ animationDelay: "220ms" }}
                className="animate-sanctuary-rise mt-7 flex flex-wrap items-center gap-3"
              >
                <a
                  href="#app-privacy"
                  className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] sm:text-sm ${SANCTUARY_PRIMARY_CTA}`}
                >
                  <Smartphone className="h-4 w-4 text-[#F2D184]" />
                  <span>{t.quickNavApp}</span>
                </a>
                <span className="rounded-sm border border-[#D8B467]/20 bg-[#0A1511] px-3 py-2 text-xs font-medium text-[#D8B467]/90">
                  {t.lastUpdated}
                </span>
              </div>
            </div>

            {/* Sharp 1px-Ruled Zero-Tracking Seal Ledger (~42%) */}
            <div
              style={{ animationDelay: "200ms" }}
              className="animate-sanctuary-rise relative border border-[#D8B467]/35 bg-[#0A1511]/95 lg:col-span-5"
            >
              <ManuscriptCorners color="rgba(216, 180, 103, 0.45)" />
              <div className="flex items-center justify-between border-b border-[#D8B467]/20 bg-[#0D1915] px-5 py-3 text-xs font-bold text-[#E0B866]">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  <span>{t.headerSubtitle}</span>
                </span>
                <span className="font-latin text-[11px] text-[#6EE7B7]">
                  100% ✓
                </span>
              </div>
              <div className="divide-y divide-[#D8B467]/15">
                {t.badges.map((badge, idx) => (
                  <div
                    key={badge}
                    className="flex items-center justify-between gap-3 px-5 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-latin inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border border-[#D8B467]/35 bg-[#132922] text-[11px] font-bold text-[#F5DFA4]">
                        0{idx + 1}
                      </span>
                      <span className="text-xs font-bold text-[#F4EFE4] sm:text-sm">
                        {badge}
                      </span>
                    </div>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2A8772]" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Sticky Charter Navigation Bar with Live Scroll-Spy */}
        <PrivacyCharterNav items={charterNavItems} ariaLabel={t.headerSubtitle} />

        {/* Part 1 (38/62 Sticky Scrollytelling): Mobile App Privacy */}
        <section
          id="app-privacy"
          className="sanctuary-container sanctuary-section-y scroll-mt-32"
        >
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Sticky Narrative Column (~38%) */}
            <div className="relative lg:sticky lg:top-[136px] lg:col-span-5">
              <ParallaxWatermark
                speed={0.07}
                className="pointer-events-none select-none"
              >
                <span
                  aria-hidden="true"
                  className="font-latin block text-[4.5rem] leading-none font-black tracking-tighter text-[#D8B467]/[0.09] sm:text-[6rem]"
                >
                  01
                </span>
              </ParallaxWatermark>

              <div className="relative -mt-6 sm:-mt-8">
                <ScrollReveal variant="side">
                  <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#E0B866]">
                    <RubElHizbMark className="h-3.5 w-3.5 text-[#E0B866]" />
                    <span>{t.appSection.eyebrow}</span>
                  </div>

                  <h2 className="font-sacred mt-3 text-2xl leading-[1.35] font-bold text-[#F4EFE4] sm:text-3xl">
                    {t.appSection.title}
                  </h2>
                </ScrollReveal>

                <ScrollReveal variant="line" className="my-5">
                  <div className="h-px w-24 bg-gradient-to-r from-[#D8B467] to-transparent rtl:bg-gradient-to-l" />
                </ScrollReveal>

                <ScrollReveal delayMs={80}>
                  <p className="max-w-md text-sm leading-relaxed text-[#9BB0A6] sm:text-base">
                    {t.appSection.subtitle}
                  </p>
                </ScrollReveal>
              </div>
            </div>

            {/* Unfolding Clause Cards (~62%) */}
            <div className="space-y-5 lg:col-span-7">
              {t.appSection.cards.map((card, idx) => (
                <ScrollReveal
                  key={card.title}
                  variant="side"
                  delayMs={Math.min(idx * 75, 225)}
                >
                  <article
                    className={`relative overflow-hidden rounded-xl border p-6 transition-all duration-300 hover:-translate-y-0.5 ${
                      idx === 0
                        ? "border-[#D8B467]/45 bg-gradient-to-br from-[#0F2620] via-[#12332B] to-[#0B1914]"
                        : "border-[var(--sanctuary-border)] bg-[#0D1915] hover:border-[#D8B467]/50 hover:bg-[#101F1A]"
                    }`}
                  >
                    {idx === 0 && (
                      <ManuscriptCorners color="rgba(224, 184, 102, 0.42)" />
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <OctagonalIconFrame active={idx === 0}>
                          <Smartphone className="h-4 w-4 text-[#E0B866]" />
                        </OctagonalIconFrame>
                        <span className="font-latin rounded-sm border border-[#D8B467]/25 bg-[#07100D]/80 px-2.5 py-1 text-[11px] font-bold text-[#D8B467]">
                          01.0{idx + 1}
                        </span>
                      </div>

                      <span className="shrink-0 rounded-sm border border-[#D8B467]/35 bg-[#08120F] px-2.5 py-1 text-[11px] font-bold text-[#F5DFA4]">
                        {card.badge}
                      </span>
                    </div>

                    <h3 className="mt-4 text-base font-bold text-[#F4EFE4] sm:text-lg">
                      {card.title}
                    </h3>

                    <ul className="mt-4 space-y-2.5 border-t border-[#D8B467]/15 pt-4">
                      {card.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-[#B4C4BC] sm:text-sm"
                        >
                          <RubElHizbMark className="mt-1.5 h-2.5 w-2.5 shrink-0 text-[#D8B467]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        <GoldHairlineDivider />

        {/* Part 2 (38/62 Sticky Scrollytelling): Official Website Privacy */}
        <section
          id="web-privacy"
          className="sanctuary-container sanctuary-section-y scroll-mt-32"
        >
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Sticky Narrative Column (~38%) */}
            <div className="relative lg:sticky lg:top-[136px] lg:col-span-5">
              <ParallaxWatermark
                speed={0.07}
                className="pointer-events-none select-none"
              >
                <span
                  aria-hidden="true"
                  className="font-latin block text-[4.5rem] leading-none font-black tracking-tighter text-[#D8B467]/[0.09] sm:text-[6rem]"
                >
                  02
                </span>
              </ParallaxWatermark>

              <div className="relative -mt-6 sm:-mt-8">
                <ScrollReveal variant="side">
                  <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#E0B866]">
                    <RubElHizbMark className="h-3.5 w-3.5 text-[#E0B866]" />
                    <span>{t.webSection.eyebrow}</span>
                  </div>

                  <h2 className="font-sacred mt-3 text-2xl leading-[1.35] font-bold text-[#F4EFE4] sm:text-3xl">
                    {t.webSection.title}
                  </h2>
                </ScrollReveal>

                <ScrollReveal variant="line" className="my-5">
                  <div className="h-px w-24 bg-gradient-to-r from-[#D8B467] to-transparent rtl:bg-gradient-to-l" />
                </ScrollReveal>

                <ScrollReveal delayMs={80}>
                  <p className="max-w-md text-sm leading-relaxed text-[#9BB0A6] sm:text-base">
                    {t.webSection.subtitle}
                  </p>
                </ScrollReveal>
              </div>
            </div>

            {/* Unfolding Clause Cards (~62%) */}
            <div className="space-y-5 lg:col-span-7">
              {t.webSection.cards.map((card, idx) => (
                <ScrollReveal
                  key={card.title}
                  variant="side"
                  delayMs={Math.min(idx * 75, 225)}
                >
                  <article
                    className={`relative overflow-hidden rounded-xl border p-6 transition-all duration-300 hover:-translate-y-0.5 ${
                      idx === 0
                        ? "border-[#D8B467]/40 bg-[#0E1E19]"
                        : "border-[var(--sanctuary-border)] bg-[#0D1915] hover:border-[#D8B467]/50 hover:bg-[#101F1A]"
                    }`}
                  >
                    {idx === 0 && (
                      <ManuscriptCorners color="rgba(224, 184, 102, 0.38)" />
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <OctagonalIconFrame active={idx === 0}>
                          <Laptop className="h-4 w-4 text-[#E0B866]" />
                        </OctagonalIconFrame>
                        <span className="font-latin rounded-sm border border-[#D8B467]/25 bg-[#07100D]/80 px-2.5 py-1 text-[11px] font-bold text-[#D8B467]">
                          02.0{idx + 1}
                        </span>
                      </div>

                      <span className="shrink-0 rounded-sm border border-[#D8B467]/35 bg-[#132922] px-2.5 py-1 text-[11px] font-bold text-[#F2D184]">
                        {card.badge}
                      </span>
                    </div>

                    <h3 className="mt-4 text-base font-bold text-[#F4EFE4] sm:text-lg">
                      {card.title}
                    </h3>

                    <ul className="mt-4 space-y-2.5 border-t border-[#D8B467]/15 pt-4">
                      {card.points.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-[#B4C4BC] sm:text-sm"
                        >
                          <RubElHizbMark className="mt-1.5 h-2.5 w-2.5 shrink-0 text-[#D8B467]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        <GoldHairlineDivider />

        {/* Part 3: Your Rights & Contact Covenant Vault */}
        <section
          id="rights"
          className="scroll-mt-32 mx-auto max-w-5xl px-5 py-16 sm:px-8"
        >
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-2xl border border-[#D8B467]/35 bg-[#0D1915] p-6 shadow-[0_14px_38px_rgba(0,0,0,0.3)] sm:p-10">
              <ManuscriptCorners />
              <SectionSanctuaryHeader
                eyebrow={t.rightsSection.eyebrow}
                title={t.rightsSection.title}
                subtitle={t.rightsSection.subtitle}
              />

              {/* 1px-Ruled Rights Ledger */}
              <div className="mt-8 grid divide-y divide-[#D8B467]/15 border border-[#D8B467]/20 bg-[#07100D]/90 md:grid-cols-3 md:divide-x md:divide-y-0 md:rtl:divide-x-reverse">
                {t.rightsSection.items.map((item, idx) => (
                  <div key={item.title} className="p-5 sm:p-6">
                    <span className="font-latin text-[11px] font-bold tracking-widest text-[#D8B467]/75">
                      03.0{idx + 1}
                    </span>
                    <h3 className="mt-2 text-sm font-bold text-[#E5C67E]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#92A49B]">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={`${homePath}#feedback`}
                  className={`inline-flex h-11 items-center gap-2 rounded-xl px-5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_PRIMARY_CTA}`}
                >
                  <span>{t.rightsSection.feedbackCta}</span>
                </Link>
                <a
                  href={siteConfig.githubRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex h-11 items-center gap-2 rounded-xl px-5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_SECONDARY_BTN}`}
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#D8B467]" />
                  <span>{t.rightsSection.githubCta}</span>
                </a>
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <FooterSection locale={locale} messages={common} />
    </div>
  );
}
