import Image from "next/image";
import Link from "next/link";
import {
  ArrowUp,
  BookOpen,
  Compass,
  Download,
  LayoutGrid,
  MessageSquarePlus,
  ScrollText,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { buildLocalizedPath, CommonMessages, Locale } from "@/lib/i18n";
import {
  GoldHairlineDivider,
  ManuscriptCorners,
  OctagramPatternOverlay,
  RubElHizbMark,
  SANCTUARY_PRIMARY_CTA,
} from "@/shared/ui/GeometricMotifs";
import { LiveDownloadNumber } from "./LandingStateProvider";
import { ParallaxWatermark, ScrollReveal } from "@/shared/ui/MotionSanctuary";

interface FooterSectionProps {
  locale: Locale;
  messages: CommonMessages;
  releaseVersion?: string;
  downloadCount?: number;
}

export function FooterSection({
  locale,
  messages,
  releaseVersion,
  downloadCount,
}: FooterSectionProps) {
  const f = messages.footer;
  const homePath = buildLocalizedPath(locale, "/");

  const sectionLinks = [
    { href: `${homePath}#features`, label: messages.nav.features },
    { href: `${homePath}#lockscreen`, label: messages.nav.lockscreen },
    { href: `${homePath}#tour`, label: messages.nav.tour },
    { href: `${homePath}#reliability`, label: messages.nav.reliability },
    { href: `${homePath}#download`, label: messages.nav.download },
    { href: `${homePath}#timeline`, label: messages.nav.releases },
  ];

  const pageLinks = [
    {
      href: buildLocalizedPath(locale, "/features"),
      label: f.links.features,
      icon: LayoutGrid,
    },
    {
      href: buildLocalizedPath(locale, "/about"),
      label: f.links.about,
      icon: BookOpen,
    },
    {
      href: buildLocalizedPath(locale, "/guide"),
      label: f.links.guide,
      icon: Smartphone,
    },
    {
      href: buildLocalizedPath(locale, "/blog"),
      label: f.links.blog,
      icon: ScrollText,
    },
    {
      href: buildLocalizedPath(locale, "/privacy"),
      label: f.links.privacy,
      icon: ShieldCheck,
    },
    {
      href: `${homePath}#feedback`,
      label: f.links.feedback,
      icon: MessageSquarePlus,
    },
  ];

  const topicLinks = [
    {
      href: buildLocalizedPath(locale, "/prayer-times-adhan"),
      label: f.topicLinks.prayer,
      icon: Compass,
    },
    {
      href: buildLocalizedPath(locale, "/hadith-prophetic-sunnah"),
      label: f.topicLinks.hadith,
      icon: ScrollText,
    },
    {
      href: buildLocalizedPath(locale, "/quran-islamic-tools"),
      label: f.topicLinks.quran,
      icon: BookOpen,
    },
  ];

  return (
    <>
      <GoldHairlineDivider />

      <footer className="relative overflow-hidden bg-[#060D0B] pt-14 sm:pt-16">
        {/* Crisp Parallax Geometric Texture (Zero Glow Blobs) */}
        <ParallaxWatermark
          speed={0.05}
          className="pointer-events-none absolute inset-0 text-[#2A8772]"
        >
          <OctagramPatternOverlay />
        </ParallaxWatermark>

        <div className="sanctuary-container relative pb-12 sm:pb-14">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
            {/* Zone A (38%): Colophon Monument — Brand, Status Ledger & Final Actions */}
            <ScrollReveal className="lg:col-span-5">
              <Link
                href={homePath}
                className="group inline-flex items-center gap-3.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
              >
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0.5 rotate-45 rounded-lg border border-[#D8B467]/45 bg-[#0D1915] transition-transform duration-500 group-hover:rotate-[60deg]"
                  />
                  <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-[#D8B467]/60 bg-[#08120F] p-0.5 shadow-[inset_0_1px_0_rgba(245,223,164,0.2)]">
                    <Image
                      src="/images/app_logo.png"
                      alt={messages.brand}
                      width={40}
                      height={40}
                      className="h-full w-full rounded-[9px] object-cover"
                    />
                  </div>
                </div>
                <div>
                  <span className="font-sacred block text-xl font-bold text-[#F7F1E3]">
                    {messages.brand}
                  </span>
                  <span className="block text-xs text-[#D8B467]">
                    {messages.tagline}
                  </span>
                </div>
              </Link>

              <p className="mt-4 max-w-md text-xs leading-relaxed text-[#9BB0A6] sm:text-sm">
                {f.brandDesc}
              </p>

              {/* Compact 1px-Ruled Status Strip */}
              <div className="mt-5 inline-flex flex-wrap items-center divide-x divide-[#D8B467]/20 rounded-sm border border-[#D8B467]/25 bg-[#08120F]/95 rtl:divide-x-reverse">
                {releaseVersion && (
                  <span className="font-latin inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-[#F5DFA4]">
                    <RubElHizbMark className="h-2.5 w-2.5 text-[#D8B467]" />
                    {releaseVersion}
                  </span>
                )}
                {(downloadCount ?? 0) > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-[#E5C67E]">
                    <Download className="h-3 w-3 text-[#D8B467]" />
                    <span>
                      <LiveDownloadNumber
                        initialCount={downloadCount ?? 0}
                        locale={locale}
                      />{" "}
                      {f.downloadsLabel}
                    </span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-[#D8B467]">
                  <RubElHizbMark className="h-2.5 w-2.5 text-[#D8B467]" />
                  <span>{f.freeBadge}</span>
                </span>
              </div>

              {/* Final Closing Actions */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href={`${homePath}#download`}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_PRIMARY_CTA}`}
                >
                  <Download className="h-3.5 w-3.5 text-[#F2D184]" />
                  <span>{f.downloadCta}</span>
                </Link>

                <a
                  href="#top"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#D8B467]/25 bg-[#0A1511] px-3.5 py-2 text-xs font-semibold text-[#B8C7BF] transition-colors hover:border-[#D8B467]/55 hover:text-[#F6E2A8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                >
                  <ArrowUp className="h-3.5 w-3.5 text-[#D8B467]" />
                  <span>{f.backToTop}</span>
                </a>
              </div>
            </ScrollReveal>

            {/* Zone B (62%): Unified Architectural 3-Column Site Directory */}
            <ScrollReveal
              delayMs={80}
              className="border-t border-[#D8B467]/15 pt-8 lg:col-span-7 lg:border-t-0 lg:pt-0"
            >
              <div className="grid gap-8 sm:grid-cols-3 sm:gap-6 lg:border-s lg:border-[#D8B467]/15 lg:ps-8">
                {/* 01: On This Page */}
                <div>
                  <div className="flex items-center gap-2 border-b border-[#D8B467]/20 pb-2.5">
                    <span className="font-latin text-[10px] font-bold tracking-widest text-[#D8B467]/75">
                      01
                    </span>
                    <h3 className="text-xs font-bold tracking-wide text-[#F5DFA4]">
                      {f.colSections}
                    </h3>
                  </div>
                  <ul className="mt-3.5 space-y-1">
                    {sectionLinks.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="group flex min-h-10 items-center gap-2 rounded-lg px-1.5 text-xs font-medium text-[#A6B8B0] transition-colors hover:bg-[#0D1915] hover:text-[#F6E2A8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                        >
                          <span
                            aria-hidden="true"
                            className="h-1 w-1 rotate-45 bg-[#D8B467]/45 transition-all group-hover:scale-125 group-hover:bg-[#E0B866]"
                          />
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 02: Pages & Support */}
                <div>
                  <div className="flex items-center gap-2 border-b border-[#D8B467]/20 pb-2.5">
                    <span className="font-latin text-[10px] font-bold tracking-widest text-[#D8B467]/75">
                      02
                    </span>
                    <h3 className="text-xs font-bold tracking-wide text-[#F5DFA4]">
                      {f.colPages}
                    </h3>
                  </div>
                  <ul className="mt-3.5 space-y-1">
                    {pageLinks.map((item) => {
                      const Icon = item.icon;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            className="group flex min-h-10 items-center gap-2 rounded-lg px-1.5 text-xs font-medium text-[#A6B8B0] transition-colors hover:bg-[#0D1915] hover:text-[#F6E2A8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0 text-[#D8B467]/85 transition-transform group-hover:scale-105 group-hover:text-[#F5DFA4]" />
                            <span>{item.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* 03: Islamic Topic Hubs */}
                <div>
                  <div className="flex items-center gap-2 border-b border-[#D8B467]/20 pb-2.5">
                    <span className="font-latin text-[10px] font-bold tracking-widest text-[#D8B467]/75">
                      03
                    </span>
                    <h3 className="text-xs font-bold tracking-wide text-[#F5DFA4]">
                      {f.colTopics}
                    </h3>
                  </div>
                  <ul className="mt-3.5 space-y-1">
                    {topicLinks.map((item) => {
                      const Icon = item.icon;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            className="group flex min-h-10 items-center gap-2 rounded-lg px-1.5 text-xs leading-snug font-medium text-[#A6B8B0] transition-colors hover:bg-[#0D1915] hover:text-[#F6E2A8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0 text-[#D8B467]/85 transition-transform group-hover:scale-105 group-hover:text-[#F5DFA4]" />
                            <span>{item.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>

        {/* Monumental Sacred Covenant Plinth */}
        <div className="relative border-t border-[#D8B467]/25 bg-[#040907]/95">
          <ScrollReveal variant="line" className="mx-auto max-w-4xl">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-[#D8B467]/60 to-transparent" />
          </ScrollReveal>

          <ScrollReveal
            delayMs={60}
            className="sanctuary-container relative py-7 text-center sm:py-8"
          >
            <ManuscriptCorners color="rgba(216, 180, 103, 0.28)" />
            <p className="font-sacred mx-auto max-w-3xl text-sm leading-relaxed text-[#F4EFE4] sm:text-base">
              {f.waqf}
            </p>
            <div className="mt-3 inline-flex items-center gap-2 text-[11px] font-semibold text-[#D8B467]/90">
              <RubElHizbMark className="h-2.5 w-2.5" />
              <span>{f.builtWith}</span>
              <RubElHizbMark className="h-2.5 w-2.5" />
            </div>
          </ScrollReveal>
        </div>
      </footer>
    </>
  );
}
