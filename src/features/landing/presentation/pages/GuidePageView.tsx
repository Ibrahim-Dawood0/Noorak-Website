import Link from "next/link";
import { BellRing, Download, MessageSquarePlus } from "lucide-react";
import {
  buildLocalizedPath,
  CommonMessages,
  GuideMessages,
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
import { GuideBrandSection } from "./GuideBrandSection";
import { ScrollProgressThread, ScrollReveal } from "@/shared/ui/MotionSanctuary";
import { SiteHeader } from "../SiteHeader";

export function GuidePageView({
  locale,
  common,
  messages: t,
}: {
  locale: Locale;
  common: CommonMessages;
  messages: GuideMessages;
}) {
  const homePath = buildLocalizedPath(locale, "/");

  return (
    <div className="min-h-screen bg-[#07100D] text-[#F2EFE9]">
      <ScrollProgressThread locale={locale} />
      <SiteHeader locale={locale} messages={common} activePage="guide" />

      <main id="main-content">
        {/* Asymmetric 7/5 Editorial Hero + 3-Permission Summary Ledger */}
        <section className="relative overflow-hidden border-b border-[var(--sanctuary-border)] bg-gradient-to-b from-[#07100D] via-[#0B1713] to-[#07100D] py-14 sm:py-20">
          <div className="text-[#2A8772]">
            <OctagramPatternOverlay />
          </div>

          <div className="sanctuary-container relative grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Narrative Column (~58%) */}
            <div className="lg:col-span-7">
              <div
                style={{ animationDelay: "40ms" }}
                className="animate-sanctuary-rise inline-flex items-center gap-2 rounded-sm border border-[#D8B467]/35 bg-[#0D1915] px-4 py-1.5 text-xs font-bold text-[#E0B866]"
              >
                <BellRing className="h-3.5 w-3.5" />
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
                className="animate-sanctuary-rise mt-7 flex flex-wrap items-center gap-3.5"
              >
                <a
                  href="#guide-brands"
                  className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_PRIMARY_CTA}`}
                >
                  <RubElHizbMark className="h-3.5 w-3.5 text-[#F2D184]" />
                  <span>{t.brandsSection.title}</span>
                </a>
                <span className="rounded-sm border border-[#D8B467]/20 bg-[#0A1511] px-3 py-2 text-xs font-medium text-[#D8B467]/90">
                  {t.lastUpdated}
                </span>
              </div>
            </div>

            {/* Crisp Ruled 3-Permission Quick Ledger (~42%) */}
            <div
              style={{ animationDelay: "200ms" }}
              className="animate-sanctuary-rise relative border border-[#D8B467]/30 bg-[#0A1511]/95 lg:col-span-5"
            >
              <ManuscriptCorners color="rgba(216, 180, 103, 0.45)" />
              <div className="border-b border-[#D8B467]/20 bg-[#0D1915] px-5 py-3 text-xs font-bold text-[#E0B866]">
                {t.checklistSection.title}
              </div>
              <div className="divide-y divide-[#D8B467]/15">
                {t.checklistSection.items.map((item) => (
                  <div
                    key={item.code}
                    className="flex items-start gap-3.5 px-5 py-4"
                  >
                    <span className="font-latin mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border border-[#D8B467]/40 bg-[#132922] text-[11px] font-bold text-[#F5DFA4]">
                      {item.code}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#F4EFE4] sm:text-sm">
                        {item.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#92A49B]">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Connected 3 Core Android Permissions Pipeline */}
        <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
          <ScrollReveal>
            <SectionSanctuaryHeader
              centered
              eyebrow={t.checklistSection.eyebrow}
              title={t.checklistSection.title}
              subtitle={t.checklistSection.subtitle}
            />
          </ScrollReveal>

          <div className="relative mt-10">
            <ScrollReveal
              variant="line"
              className="pointer-events-none absolute top-11 right-16 left-16 hidden md:block"
            >
              <div className="h-px w-full bg-gradient-to-r from-[#D8B467]/15 via-[#D8B467]/45 to-[#D8B467]/15" />
            </ScrollReveal>

            <div className="grid gap-5 md:grid-cols-3">
              {t.checklistSection.items.map((item, idx) => (
                <ScrollReveal key={item.code} delayMs={idx * 80}>
                  <div className="relative h-full rounded-xl border border-[var(--sanctuary-border)] bg-[#0D1915] p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D8B467]/50">
                    <OctagonalIconFrame active>
                      <span className="font-sacred text-sm font-bold text-[#F5DFA4]">
                        {item.code}
                      </span>
                    </OctagonalIconFrame>
                    <h2 className="mt-4 text-base font-bold text-[#F4EFE4]">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#92A49B] sm:text-sm">
                      {item.desc}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        <GoldHairlineDivider />

        {/* Interactive Sticky Brand-by-Brand Filter & Step Checklists */}
        <GuideBrandSection messages={t.brandsSection} />

        <GoldHairlineDivider />

        {/* 10-Second Verification */}
        <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-2xl border border-[#D8B467]/35 bg-[#0D1915] p-6 shadow-[0_14px_38px_rgba(0,0,0,0.3)] sm:p-10">
              <ManuscriptCorners />
              <SectionSanctuaryHeader
                eyebrow={t.verifySection.eyebrow}
                title={t.verifySection.title}
              />

              <div className="mt-7 grid gap-4 md:grid-cols-3">
                {t.verifySection.steps.map((step, idx) => (
                  <ScrollReveal key={step} delayMs={idx * 80}>
                    <div className="h-full rounded-xl border border-[var(--sanctuary-border)] bg-[#07100D] p-5">
                      <span className="font-latin inline-flex h-7 w-7 items-center justify-center rounded-sm border border-[#D8B467]/40 bg-[#132922] text-xs font-bold text-[#F5DFA4]">
                        0{idx + 1}
                      </span>
                      <p className="mt-3 text-xs leading-relaxed text-[#D7E0DC] sm:text-sm">
                        {step}
                      </p>
                    </div>
                  </ScrollReveal>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={`${homePath}#download`}
                  className={`inline-flex h-11 items-center gap-2 rounded-xl px-5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_PRIMARY_CTA}`}
                >
                  <Download className="h-3.5 w-3.5 text-[#F2D184]" />
                  <span>{t.verifySection.downloadCta}</span>
                </Link>
                <Link
                  href={`${homePath}#feedback`}
                  className={`inline-flex h-11 items-center gap-2 rounded-xl px-5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_SECONDARY_BTN}`}
                >
                  <MessageSquarePlus className="h-3.5 w-3.5 text-[#D8B467]" />
                  <span>{t.verifySection.feedbackCta}</span>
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
