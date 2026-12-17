"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Download, Languages, Menu, X } from "lucide-react";
import {
  buildLocalizedPath,
  CommonMessages,
  LOCALE_COOKIE_NAME,
  Locale,
  switchLocaleInPath,
} from "@/lib/i18n";
import { ManuscriptCorners, RubElHizbMark } from "@/shared/ui/GeometricMotifs";

interface SiteHeaderProps {
  locale: Locale;
  messages: CommonMessages;
  activePage: "home" | "features" | "about" | "guide" | "blog" | "privacy";
}

export function SiteHeader({ locale, messages, activePage }: SiteHeaderProps) {
  const pathname = usePathname();
  const isHome = activePage === "home";
  const isAr = locale === "ar";
  const nextLocale: Locale = isAr ? "en" : "ar";

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile drawer on Escape key or desktop resize
  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  const homePath = buildLocalizedPath(locale, "/");
  const heroHref = isHome ? "#top" : buildLocalizedPath(locale, "/#top");
  const downloadHref = isHome
    ? "#download"
    : buildLocalizedPath(locale, "/#download");

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setMenuOpen(false);
    if (!isHome) return;
    const heroEl = document.getElementById("top");
    if (!heroEl) return;
    e.preventDefault();
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    heroEl.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });
    if (window.location.hash !== "#top") {
      window.history.replaceState(null, "", "#top");
    }
  };

  // Top-level navigation strictly consists of 5 real pages (Hick's & Jakob's Law)
  const navItems = [
    {
      id: "home" as const,
      href: homePath,
      label: messages.nav.home,
    },
    {
      id: "features" as const,
      href: buildLocalizedPath(locale, "/features"),
      label: messages.nav.features,
    },
    {
      id: "guide" as const,
      href: buildLocalizedPath(locale, "/guide"),
      label: messages.nav.guide,
    },
    {
      id: "blog" as const,
      href: buildLocalizedPath(locale, "/blog"),
      label: messages.nav.blog,
    },
    {
      id: "about" as const,
      href: buildLocalizedPath(locale, "/about"),
      label: messages.nav.about,
    },
  ];

  const switchHref = switchLocaleInPath(pathname || homePath, nextLocale);

  const persistLocaleCookie = () => {
    document.cookie = `${LOCALE_COOKIE_NAME}=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-[#060E0B]/96 transition-shadow duration-300 motion-reduce:transition-none ${
        scrolled ? "shadow-[0_10px_28px_rgba(0,0,0,0.45)]" : ""
      }`}
    >
      {/* Top Sacred Basmala Threshold Frieze (collapses smoothly on scroll) */}
      <div
        className={`overflow-hidden border-b border-[#D8B467]/12 bg-[#040A08] transition-all duration-300 motion-reduce:transition-none ${
          scrolled ? "max-h-0 border-b-0 opacity-0" : "max-h-9 opacity-100"
        }`}
      >
        <div className="sanctuary-container flex items-center justify-center gap-3 py-1.5">
          <span className="h-px max-w-20 flex-1 bg-gradient-to-r from-transparent to-[#D8B467]/45" />
          <RubElHizbMark className="h-2.5 w-2.5 text-[#D8B467]/75" />
          <p
            lang="ar"
            dir="rtl"
            className="font-sacred text-[12px] tracking-wide text-[#E5C67E]/90"
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <RubElHizbMark className="h-2.5 w-2.5 text-[#D8B467]/75" />
          <span className="h-px max-w-20 flex-1 bg-gradient-to-l from-transparent to-[#D8B467]/45" />
        </div>
      </div>

      {/* Main Architectural Sanctuary Bar */}
      <div
        className={`sanctuary-container flex items-center justify-between gap-3 transition-[padding] duration-300 motion-reduce:transition-none ${
          scrolled ? "py-2" : "py-2.5 sm:py-3"
        }`}
      >
        {/* Illuminated Octagonal Medallion Crest + Calligraphic Brand */}
        <Link
          href={heroHref}
          onClick={handleLogoClick}
          className="group flex items-center gap-3.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
        >
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0.5 rotate-45 rounded-lg border border-[#D8B467]/35 bg-[#1B5E4F]/15 transition-transform duration-500 group-hover:rotate-[60deg] motion-reduce:transition-none"
            />
            <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-[#D8B467]/55 bg-[#0D1E18] p-0.5 shadow-[inset_0_1px_0_rgba(245,223,164,0.22)]">
              <Image
                src="/images/app_logo.png"
                alt={messages.brand}
                width={36}
                height={36}
                priority
                className="h-full w-full rounded-[9px] object-cover"
              />
            </div>
          </div>
          <div>
            <span className="font-sacred block text-lg leading-tight font-bold tracking-normal text-[#F7F1E3] sm:text-[19px]">
              {messages.brand}
            </span>
            <span className="hidden text-[11px] text-[#8EA298] sm:block">
              {messages.tagline}
            </span>
          </div>
        </Link>

        {/* Desktop Unified Page Navigation Ribbon (Gold Active Underline — Keeps Download CTA Distinct) */}
        <nav
          aria-label={messages.brand}
          className="hidden items-center rounded-xl border border-[#D8B467]/22 bg-[#091410] px-1.5 py-1 lg:flex"
        >
          {navItems.map((item, idx) => {
            const isCurrent = activePage === item.id;
            return (
              <div key={item.id} className="flex items-center">
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className="mx-1 h-1 w-1 rotate-45 bg-[#D8B467]/30"
                  />
                )}
                <Link
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`relative flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                    isCurrent
                      ? "bg-[#0F211B] text-[#F6E2A8]"
                      : "text-[#98ABA2] hover:bg-white/[0.03] hover:text-[#E5C67E]"
                  }`}
                >
                  {isCurrent && (
                    <RubElHizbMark className="h-2.5 w-2.5 shrink-0 text-[#E5C67E]" />
                  )}
                  <span>{item.label}</span>
                  {isCurrent && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-2.5 bottom-0 left-2.5 h-[2px] bg-gradient-to-r from-transparent via-[#E0B866] to-transparent"
                    />
                  )}
                </Link>
              </div>
            );
          })}
        </nav>

        {/* Actions: Frameless Language Icon + Standalone Illuminated Download Plinth */}
        <div className="flex items-center gap-2">
          <Link
            href={switchHref}
            hrefLang={nextLocale}
            onClick={persistLocaleCookie}
            aria-label={messages.nav.switchLocaleAria}
            title={messages.nav.switchLocaleAria}
            className="group inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#EAE4D7] transition-[color,transform] duration-200 hover:text-[#F5DFA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060E0B] active:scale-95 motion-reduce:transition-none"
          >
            <Languages className="h-5 w-5 transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none" />
          </Link>

          <Link
            href={downloadHref}
            className="group relative hidden min-h-11 items-center gap-2.5 rounded-xl border border-[#D8B467]/65 bg-gradient-to-b from-[#237763] via-[#1A5A4B] to-[#113D32] px-4 text-xs font-bold text-[#FBF7ED] shadow-[0_4px_16px_rgba(27,94,79,0.38),inset_0_1px_0_rgba(245,223,164,0.3)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-px hover:border-[#F5DFA4]/90 hover:shadow-[0_6px_22px_rgba(27,94,79,0.52),0_0_0_1px_rgba(216,180,103,0.22),inset_0_1px_0_rgba(245,223,164,0.42)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060E0B] active:translate-y-0 active:scale-[0.98] motion-reduce:transition-none sm:inline-flex"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[11px]"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-[#F5DFA4]/14 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none" />
              <span className="absolute top-1 start-1 h-1.5 w-1.5 rounded-ss-[2px] border-t border-s border-[#F5DFA4]/60" />
              <span className="absolute end-1 bottom-1 h-1.5 w-1.5 rounded-ee-[2px] border-e border-b border-[#F5DFA4]/60" />
            </span>
            <Download className="relative h-4 w-4 text-[#F5DFA4] transition-transform duration-200 group-hover:translate-y-0.5 motion-reduce:transition-none" />
            <span className="relative tracking-wide">{messages.nav.download}</span>
            <span
              aria-hidden="true"
              className="relative h-1.5 w-1.5 rotate-45 border border-[#F5DFA4]/75 bg-[#D8B467]/35 transition-colors duration-200 group-hover:bg-[#F5DFA4] motion-reduce:transition-none"
            />
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={
              menuOpen ? messages.nav.closeMenuLabel : messages.nav.menuLabel
            }
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D8B467]/28 bg-[#0A1612] text-[#E5C67E] shadow-[inset_0_1px_0_rgba(245,223,164,0.08)] transition-[border-color,background-color] duration-200 hover:border-[#D8B467]/60 hover:bg-[#10221C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060E0B] motion-reduce:transition-none lg:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Sanctuary Drawer + Click-Outside Backdrop */}
      {menuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 top-[61px] z-30 bg-black/60 lg:hidden"
          />
          <div className="animate-sanctuary-rise relative z-40 border-t border-[#D8B467]/20 bg-[#07120E] px-5 py-4 shadow-[0_18px_42px_rgba(0,0,0,0.6)] lg:hidden">
            <ManuscriptCorners color="rgba(216, 180, 103, 0.35)" />
            <nav
              aria-label={messages.nav.menuLabel}
              className="relative mx-auto flex max-w-md flex-col gap-1.5"
            >
              {navItems.map((item) => {
                const isCurrent = activePage === item.id;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={`flex min-h-11 items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                      isCurrent
                        ? "border border-[#D8B467]/40 bg-[#0F211B] text-[#F6E2A8]"
                        : "text-[#C5D2CC] hover:bg-white/[0.04] hover:text-[#E5C67E]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <RubElHizbMark
                      className={`h-3 w-3 ${
                        isCurrent ? "text-[#E5C67E]" : "text-[#D8B467]/35"
                      }`}
                    />
                  </Link>
                );
              })}
              <Link
                href={downloadHref}
                onClick={() => setMenuOpen(false)}
                className="group relative mt-2 flex min-h-11 items-center justify-center gap-2.5 rounded-xl border border-[#D8B467]/65 bg-gradient-to-b from-[#237763] via-[#1A5A4B] to-[#113D32] text-sm font-bold text-[#FBF7ED] shadow-[0_4px_16px_rgba(27,94,79,0.35),inset_0_1px_0_rgba(245,223,164,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07120E] active:scale-[0.98] sm:hidden"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-[11px]"
                >
                  <span className="absolute top-1 start-1 h-1.5 w-1.5 rounded-ss-[2px] border-t border-s border-[#F5DFA4]/60" />
                  <span className="absolute end-1 bottom-1 h-1.5 w-1.5 rounded-ee-[2px] border-e border-b border-[#F5DFA4]/60" />
                </span>
                <Download className="relative h-4 w-4 text-[#F5DFA4]" />
                <span className="relative">{messages.nav.download}</span>
              </Link>
            </nav>
          </div>
        </>
      )}

      {/* Bottom Gold Hairline with Central Rub el-Hizb Keystone */}
      <div className="relative h-px w-full bg-gradient-to-r from-transparent via-[#D8B467]/40 to-transparent">
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 flex h-4 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#D8B467]/40 bg-[#07100D]"
        >
          <RubElHizbMark className="h-2.5 w-2.5 text-[#D8B467]" />
        </span>
      </div>
    </header>
  );
}
