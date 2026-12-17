"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  Download,
  FileText,
  Monitor,
  QrCode,
  Smartphone,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildTrackedDownloadPath } from "@/features/downloads/domain/download-rules";
import { formatNumber } from "@/shared/lib/format";
import { ReleaseDownloadInfo } from "@/lib/github-release";
import { HomeMessages, Locale } from "@/lib/i18n";
import { DesktopHeroMockup } from "./DesktopHeroMockup";
import {
  ManuscriptCorners,
  OctagramPatternOverlay,
  RubElHizbMark,
  SANCTUARY_PRIMARY_CTA,
  SANCTUARY_SECONDARY_BTN,
} from "@/shared/ui/GeometricMotifs";
import { HeroInteractivePhone } from "./HeroInteractivePhone";
import { useLandingState } from "./LandingStateProvider";
import { ParallaxWatermark } from "@/shared/ui/MotionSanctuary";

const QrCodeBox = dynamic(
  () => import("@/shared/ui/QrCodeBox").then((m) => m.QrCodeBox),
  { ssr: false }
);

const emptySubscribe = () => () => {};

interface HeroSectionProps {
  locale: Locale;
  messages: HomeMessages["hero"];
  tagline?: string;
  release: ReleaseDownloadInfo;
  initialDownloadCount: number;
}

export function HeroSection({
  locale,
  messages: t,
  tagline,
  release,
  initialDownloadCount,
}: HeroSectionProps) {
  const ctx = useLandingState();
  const detection = ctx?.detection ?? null;
  const matchedVariant = ctx?.matchedVariant ?? null;
  const downloadCount = ctx?.downloadCount ?? initialDownloadCount;

  const isAr = locale === "ar";
  const [showQr, setShowQr] = useState(false);
  const [autoDevice, setAutoDevice] = useState<"mobile" | "desktop">("mobile");
  const [manualOverride, setManualOverride] = useState<{
    device: "mobile" | "desktop";
  } | null>(null);
  const [stagePaused, setStagePaused] = useState(false);

  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => ""
  );

  const isWindowsVisitor = Boolean(detection?.isWindows);

  // Sync initial default once Windows detection settles on client, then rotate automatically
  useEffect(() => {
    if (isWindowsVisitor) {
      const raf = window.requestAnimationFrame(() => setAutoDevice("desktop"));
      return () => window.cancelAnimationFrame(raf);
    }
  }, [isWindowsVisitor]);

  useEffect(() => {
    if (stagePaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setManualOverride(null);
      setAutoDevice((prev) => (prev === "mobile" ? "desktop" : "mobile"));
    }, 5500);

    return () => window.clearInterval(timer);
  }, [stagePaused]);

  const activeFocusDevice: "mobile" | "desktop" =
    manualOverride?.device ?? autoDevice;

  const detectedArch = detection?.arch ?? null;
  const trackedAndroidHref = buildTrackedDownloadPath({
    source: "hero",
    locale,
    version: release.version,
    arch: detectedArch,
  });
  const trackedWindowsHref = buildTrackedDownloadPath({
    source: "hero",
    locale,
    platform: "windows",
    version: release.windowsRelease.version,
  });

  const qrHref = origin
    ? `${origin}${buildTrackedDownloadPath({
        source: "qr",
        locale,
        version: release.version,
      })}`
    : release.downloadUrl;
  const displaySizeMb = matchedVariant?.sizeMb ?? release.fileSizeMb;

  return (
    <section
      id="top"
      className="sanctuary-hero-section scroll-mt-24 relative overflow-hidden border-b border-[var(--sanctuary-border)] bg-gradient-to-b from-[#07100D] via-[#0B1713] to-[#07100D]"
    >
      <div className="text-[#2A8772]">
        <OctagramPatternOverlay />
      </div>

      {/* Subtle zenith ambient glow with light scroll parallax */}
      <ParallaxWatermark
        speed={0.08}
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2"
      >
        <div
          aria-hidden="true"
          className="h-96 w-[640px] rounded-full bg-[#1B5E4F]/20 blur-3xl"
        />
      </ParallaxWatermark>

      <div className="sanctuary-container relative grid items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-8 xl:gap-10">
        <div className="lg:col-span-6">
          <div
            style={{ animationDelay: "30ms" }}
            className="animate-sanctuary-rise mb-4 inline-flex items-center gap-2 rounded-sm border border-[#D8B467]/35 bg-[#0D1915] px-3.5 py-1.5 text-[11px] font-semibold text-[#E0B866] sm:text-xs"
          >
            <RubElHizbMark className="h-3.5 w-3.5 text-[#E0B866]" />
            <span>{t.waqfBadge}</span>
          </div>

          <div className="relative mb-5 rounded-xl border border-[#D8B467]/35 bg-[#0A1511]/95 px-4 py-3.5 sm:px-6 sm:py-4">
            <ManuscriptCorners />
            <p
              dir="rtl"
              className="font-sacred text-lg leading-relaxed text-[#F2EFE9] sm:text-xl xl:text-[1.35rem]"
            >
              {t.verse}
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#D8B467] sm:text-xs">
              [ {t.verseSource} ]
            </p>
          </div>

          <h1 className="font-sacred text-[clamp(1.7rem,2.95vw,2.95rem)] leading-[1.28] font-bold tracking-normal text-[#F4EFE4]">
            {t.title}
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#92A49B] sm:text-base">
            {t.subtitle}
          </p>

          <div
            style={{ animationDelay: "120ms" }}
            className="animate-sanctuary-rise mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3"
          >
            {isWindowsVisitor ? (
              <a
                href={trackedWindowsHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={ctx?.incrementDownloadCount}
                className={`inline-flex min-h-13 w-full items-center justify-center gap-3 rounded-xl px-5 py-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] sm:min-h-14 sm:w-auto sm:justify-start sm:px-6 sm:py-3.5 ${SANCTUARY_PRIMARY_CTA}`}
              >
                <Monitor className="h-5 w-5 shrink-0 text-[#F2D184]" />
                <div className="text-start">
                  <span className="block">{t.downloadWindows}</span>
                  <span className="block text-[11px] font-medium text-[#FBF7ED]/80">
                    <span className="font-latin">
                      {release.windowsRelease.version}
                      {release.windowsRelease.fileSizeMb
                        ? ` • ${release.windowsRelease.fileSizeMb} MB`
                        : ""}
                    </span>{" "}
                    • {t.minWindows}
                  </span>
                </div>
              </a>
            ) : (
              <a
                href={trackedAndroidHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={ctx?.incrementDownloadCount}
                className={`inline-flex min-h-13 w-full items-center justify-center gap-3 rounded-xl px-5 py-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] sm:min-h-14 sm:w-auto sm:justify-start sm:px-6 sm:py-3.5 ${SANCTUARY_PRIMARY_CTA}`}
              >
                <Download className="h-5 w-5 shrink-0 text-[#F2D184]" />
                <div className="text-start">
                  <span className="block">
                    {release.hasDirectApk ? t.downloadApk : t.releaseFallback}
                  </span>
                  <span className="block text-[11px] font-medium text-[#FBF7ED]/80">
                    <span className="font-latin">
                      {release.version}
                      {displaySizeMb ? ` • ${displaySizeMb} MB` : ""}
                      {matchedVariant ? ` • ${matchedVariant.arch}` : ""}
                    </span>{" "}
                    • {t.minAndroid}
                  </span>
                </div>
              </a>
            )}

            <button
              type="button"
              onClick={ctx?.openReleaseNotes}
              className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] sm:min-h-14 sm:flex-none sm:py-3.5 ${SANCTUARY_SECONDARY_BTN}`}
            >
              <FileText className="h-4 w-4 text-[#D8B467]" />
              <span>{t.whatsNew}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowQr((prev) => !prev)}
              aria-expanded={showQr}
              className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] sm:min-h-14 sm:flex-none sm:py-3.5 ${SANCTUARY_SECONDARY_BTN}`}
            >
              <QrCode className="h-4 w-4 text-[#D8B467]" />
              <span>{t.scanQr}</span>
            </button>
          </div>

          {showQr && (
            <div className="mt-4 inline-flex items-center gap-4 rounded-2xl border border-[#D8B467]/40 bg-[#0D1915] p-4 shadow-lg">
              <div className="rounded-xl bg-white p-2">
                <QrCodeBox value={qrHref} size={96} label={t.scanQr} />
              </div>
              <div className="max-w-[215px] text-xs leading-relaxed text-[#92A49B]">
                <p className="font-bold text-[#F2EFE9]">{t.scanQr}</p>
                <p className="mt-1 break-all">
                  {release.downloadUrl.replace("https://", "")}
                </p>
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#92A49B]">
            <div className="inline-flex items-center gap-2">
              {isWindowsVisitor ? (
                <Monitor className="h-4 w-4 text-[#D8B467]" />
              ) : (
                <Smartphone className="h-4 w-4 text-[#D8B467]" />
              )}
              <span>
                {detection
                  ? detection.isWindows
                    ? t.autoDetectedWindows
                    : detection.source !== "fallback"
                      ? `${t.autoDetectedBuild} (${detection.arch})`
                      : t.universalFallbackNote
                  : t.storesSoon}
              </span>
            </div>

            {siteConfig.googlePlayUrl && (
              <a
                href={siteConfig.googlePlayUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#D8B467]/35 bg-[#0D1915] px-3 py-1 text-[11px] font-bold text-[#F5DFA4] transition-colors hover:border-[#D8B467]/65"
              >
                Google Play
              </a>
            )}
            {siteConfig.appStoreUrl && (
              <a
                href={siteConfig.appStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#D8B467]/35 bg-[#0D1915] px-3 py-1 text-[11px] font-bold text-[#F5DFA4] transition-colors hover:border-[#D8B467]/65"
              >
                App Store
              </a>
            )}
            {downloadCount > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-sm border border-[#D8B467]/30 bg-[#0D1915] px-3 py-1 text-[11px] font-semibold text-[#E5C67E]">
                <Download className="h-3 w-3 text-[#D8B467]" />
                <span>
                  {formatNumber(downloadCount, locale)} {t.downloadsLabel}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Auto-Cycling Aspect-Preserving Dual Hardware Showcase (Zero Top Tabbar) */}
        <div
          onMouseEnter={() => setStagePaused(true)}
          onMouseLeave={() => setStagePaused(false)}
          onFocusCapture={() => setStagePaused(true)}
          onBlurCapture={() => setStagePaused(false)}
          className="sanctuary-hero-phone-fit relative flex flex-col items-center lg:col-span-6"
        >
          <div className="relative flex w-full items-center justify-center">
            {/* Windows Desktop Mockup (True 495px layout scaled uniformly via CSS transform) */}
            <div
              onClick={() => setManualOverride({ device: "desktop" })}
              className={`flex shrink-0 items-center justify-center transition-all duration-700 ease-out ${
                activeFocusDevice === "desktop"
                  ? "relative z-20 w-full max-w-[500px] opacity-100 md:-me-8 md:w-[465px] xl:w-[505px]"
                  : "hidden cursor-pointer opacity-80 md:relative md:z-10 md:-me-12 md:flex md:w-[345px] xl:w-[385px] hover:opacity-100"
              }`}
            >
              <div
                className={`w-full origin-center transition-transform duration-700 ease-out md:w-[495px] md:shrink-0 xl:w-[515px] ${
                  activeFocusDevice === "desktop"
                    ? "scale-100 md:scale-[0.94] xl:scale-[0.98]"
                    : "md:scale-[0.72] xl:scale-[0.76]"
                }`}
              >
                <DesktopHeroMockup
                  brandName={isAr ? siteConfig.appNameAr : siteConfig.appNameEn}
                  tagline={
                    tagline ??
                    (isAr
                      ? "رفيقك اليومي في الذكر والصلاة والقرآن"
                      : "Daily Sanctuary for Prayer & Quran")
                  }
                  locale={locale}
                  mockup={t.mockup}
                  desktop={t.desktopMockup}
                />
              </div>
            </div>

            {/* Interactive Mobile Smartphone Mockup (True 322px aspect ratio preserved strictly) */}
            <div
              onClick={() => setManualOverride({ device: "mobile" })}
              className={`flex shrink-0 items-center justify-center transition-all duration-700 ease-out ${
                activeFocusDevice === "mobile"
                  ? "relative z-20 w-full max-w-[322px] opacity-100"
                  : "hidden cursor-pointer opacity-85 md:relative md:z-10 md:flex md:h-[470px] md:w-[232px] xl:h-[505px] xl:w-[252px] hover:opacity-100"
              }`}
            >
              <div
                className={`w-[318px] shrink-0 origin-center transition-transform duration-700 ease-out ${
                  activeFocusDevice === "mobile"
                    ? "scale-100"
                    : "md:scale-[0.73] xl:scale-[0.78]"
                }`}
              >
                <HeroInteractivePhone
                  brandName={isAr ? siteConfig.appNameAr : siteConfig.appNameEn}
                  messages={t.mockup}
                  lockscreenAlt={t.floatingLockOk}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
