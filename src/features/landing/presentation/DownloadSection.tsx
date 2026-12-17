"use client";

import dynamic from "next/dynamic";
import { useState, useSyncExternalStore } from "react";
import {
  Check,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  Monitor,
  QrCode,
  RotateCcw,
  Share2,
  ShieldCheck,
  Smartphone,
  Terminal,
} from "lucide-react";
import { ApkArch, resolveApkVariant } from "@/features/downloads/domain/device-apk";
import { buildTrackedDownloadPath } from "@/features/downloads/domain/download-rules";
import { formatNumber } from "@/shared/lib/format";
import { ReleaseDownloadInfo } from "@/lib/github-release";
import { HomeMessages, Locale } from "@/lib/i18n";
import { DynamicSiteSettings } from "@/shared/domain/entities";
import {
  ManuscriptCorners,
  RubElHizbMark,
  SANCTUARY_PRIMARY_CTA,
  SANCTUARY_SECONDARY_BTN,
} from "@/shared/ui/GeometricMotifs";
import { useLandingState } from "./LandingStateProvider";
import { CountUpMetric, ScrollReveal } from "@/shared/ui/MotionSanctuary";

const QrCodeBox = dynamic(
  () => import("@/shared/ui/QrCodeBox").then((m) => m.QrCodeBox),
  { ssr: false }
);

const emptySubscribe = () => () => {};

interface DownloadSectionProps {
  locale: Locale;
  messages: HomeMessages["downloadSection"];
  release: ReleaseDownloadInfo;
  initialDownloadCount: number;
  siteSettings?: DynamicSiteSettings;
}

export function DownloadSection({
  locale,
  messages: t,
  release,
  initialDownloadCount,
  siteSettings,
}: DownloadSectionProps) {
  const ctx = useLandingState();
  const detection = ctx?.detection ?? null;
  const downloadCount = ctx?.downloadCount ?? initialDownloadCount;

  const [sharedCopied, setSharedCopied] = useState(false);
  const [shaCopied, setShaCopied] = useState(false);
  const [wingetCopied, setWingetCopied] = useState(false);
  const [selectedArchOverride, setSelectedArchOverride] =
    useState<ApkArch | null>(null);
  const [platformOverride, setPlatformOverride] = useState<
    "android" | "windows" | null
  >(null);

  const showSmartscreenHint = siteSettings?.windowsSmartscreenHint ?? true;

  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => ""
  );

  // Desktop visitors default automatically to Windows Desktop Beta; Mobile visitors default to Android
  const autoPlatform: "android" | "windows" =
    detection && !detection.isAndroid && detection.isDesktop
      ? "windows"
      : "android";
  const activePlatform = platformOverride ?? autoPlatform;
  const isWindowsTab = activePlatform === "windows";

  const detectedArch = detection?.arch ?? null;
  const effectiveArch = selectedArchOverride ?? detectedArch;
  const activeVariant = effectiveArch
    ? resolveApkVariant(release.variants, effectiveArch)
    : null;
  const displaySizeMb = isWindowsTab
    ? release.windowsRelease.fileSizeMb
    : (activeVariant?.sizeMb ?? release.fileSizeMb);
  const displayFileName = activeVariant?.fileName ?? release.fileName;
  const displaySha256 = isWindowsTab
    ? release.windowsRelease.sha256
    : (activeVariant?.sha256 ?? release.sha256);
  const displayChecksumsUrl = isWindowsTab
    ? release.windowsRelease.checksumsFileUrl
    : release.checksumsFileUrl;

  const trackedAndroidHref = buildTrackedDownloadPath({
    source: "download_section",
    locale,
    version: release.version,
    arch: effectiveArch,
  });

  const trackedWindowsHref = buildTrackedDownloadPath({
    source: "download_section",
    locale,
    platform: "windows",
    version: release.windowsRelease.version,
  });

  // QR always targets Android so scanning from a phone auto-matches the phone's own CPU arch
  const qrUrl = origin
    ? `${origin}${buildTrackedDownloadPath({
        source: "qr",
        locale,
        version: release.version,
      })}`
    : release.downloadUrl;

  const handleShareCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setSharedCopied(true);
      setTimeout(() => setSharedCopied(false), 2000);
    } catch {
      // Clipboard ignored if unsupported
    }
  };

  const handleCopySha256 = async () => {
    if (!displaySha256) return;
    try {
      await navigator.clipboard.writeText(displaySha256);
      setShaCopied(true);
      setTimeout(() => setShaCopied(false), 2000);
    } catch {
      // Clipboard ignored if unsupported
    }
  };

  const handleCopyWinget = async () => {
    if (!siteSettings?.wingetCommand) return;
    try {
      await navigator.clipboard.writeText(siteSettings.wingetCommand);
      setWingetCopied(true);
      setTimeout(() => setWingetCopied(false), 2000);
    } catch {
      // Clipboard ignored if unsupported
    }
  };

  const detectionStatusBanner =
    selectedArchOverride !== null
      ? t.manualOverrideBanner
      : detection?.source !== "fallback" && detection?.isAndroid
        ? t.matchedBanner
        : t.universalFallbackBanner;

  return (
    <section
      id="download"
      className="sanctuary-container sanctuary-section-y scroll-mt-24"
    >
      {/* Zone 1: Split Command Deck (Auto-Detected Platform Build + Dedicated Android QR Vault) */}
      <div className="grid items-stretch gap-5 lg:grid-cols-12">
        <ScrollReveal className="lg:col-span-8">
          <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#D8B467]/45 bg-gradient-to-br from-[#0F241E] via-[#0B1713] to-[#08120F] p-6 shadow-[0_16px_42px_rgba(0,0,0,0.34)] sm:p-9">
            <ManuscriptCorners color="rgba(224, 184, 102, 0.48)" />

            <div>
              {/* Platform Selector Ribbon */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#D8B467]/15 pb-4">
                <span className="text-xs font-bold text-[#D8B467]">
                  {t.platformLabel}
                </span>

                <div
                  role="tablist"
                  aria-label={t.platformLabel}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D8B467]/25 bg-[#07100D] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={!isWindowsTab}
                    onClick={() => setPlatformOverride("android")}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                      !isWindowsTab
                        ? "bg-gradient-to-b from-[#216E5C] to-[#13473B] text-[#F5DFA4] shadow-xs"
                        : "text-[#92A49B] hover:text-[#F4EFE4]"
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>{t.platformAndroidTab}</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={isWindowsTab}
                    onClick={() => setPlatformOverride("windows")}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                      isWindowsTab
                        ? "bg-gradient-to-b from-[#216E5C] to-[#13473B] text-[#F5DFA4] shadow-xs"
                        : "text-[#92A49B] hover:text-[#F4EFE4]"
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    <span>{t.platformWindowsTab}</span>
                  </button>
                </div>
              </div>

              {/* Top Telemetry Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#D8B467]/35 bg-[#07100D]/85 px-3 py-1 text-xs font-semibold text-[#E5C67E]">
                  <RubElHizbMark className="h-3 w-3 text-[#D8B467]" />
                  <span>
                    {isWindowsTab ? t.windowsBadge : t.badge} •{" "}
                    <span className="font-latin">
                      {isWindowsTab
                        ? release.windowsRelease.version
                        : release.version}
                    </span>
                  </span>
                </span>

                {downloadCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#D8B467]/30 bg-[#07100D]/85 px-3 py-1 text-xs font-bold text-[#F5DFA4]">
                    <Download className="h-3 w-3 text-[#2A8772]" />
                    <span>
                      <CountUpMetric
                        value={formatNumber(downloadCount, locale)}
                        locale={locale}
                        className="tabular-nums"
                      />{" "}
                      {t.downloadsLabel}
                    </span>
                  </span>
                )}

                {!isWindowsTab && activeVariant && (
                  <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#2A8772]/45 bg-[#10261F] px-3 py-1 text-xs font-semibold text-[#F5DFA4]">
                    <Cpu className="h-3 w-3 text-[#D8B467]" />
                    <span>
                      {selectedArchOverride === null
                        ? `${t.recommendedArchLabel}: `
                        : ""}
                      <span className="font-latin">{activeVariant.arch}</span>
                    </span>
                  </span>
                )}
              </div>

              <h2 className="font-sacred mt-5 text-2xl leading-[1.32] font-bold text-[#F4EFE4] sm:text-4xl sm:leading-[1.24]">
                {isWindowsTab ? t.windowsTitle : t.title}
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#9DB0A7] sm:text-base">
                {isWindowsTab ? t.windowsSubtitle : t.subtitle}
              </p>

              {isWindowsTab && autoPlatform === "windows" && (
                <p className="mt-3 rounded-lg border border-[#2A8772]/40 bg-[#0D211B]/80 px-3.5 py-2 text-xs leading-relaxed text-[#AEE8D5]">
                  {t.windowsAutoBanner}
                </p>
              )}
            </div>

            {/* Action Command Strip */}
            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#D8B467]/15 pt-6">
              {isWindowsTab ? (
                <>
                  <a
                    href={trackedWindowsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={ctx?.incrementDownloadCount}
                    className={`inline-flex min-h-13 w-full items-center justify-center gap-2.5 rounded-xl px-6 py-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] sm:w-auto ${SANCTUARY_PRIMARY_CTA}`}
                  >
                    <Monitor className="h-4 w-4 text-[#F2D184]" />
                    <span>{t.windowsPrimaryBtn}</span>
                    {displaySizeMb && (
                      <span className="font-latin rounded-sm bg-black/25 px-2 py-0.5 text-xs font-semibold text-[#FBF7ED]">
                        {displaySizeMb} MB
                      </span>
                    )}
                  </a>

                  <a
                    href={release.windowsRelease.releasesPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] sm:flex-none ${SANCTUARY_SECONDARY_BTN}`}
                  >
                    <ExternalLink className="h-4 w-4 text-[var(--sanctuary-gold)]" />
                    <span>{t.windowsReleasesBtn}</span>
                  </a>

                  {siteSettings?.microsoftStoreUrl && (
                    <a
                      href={siteSettings.microsoftStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] sm:flex-none ${SANCTUARY_SECONDARY_BTN}`}
                    >
                      <ExternalLink className="h-4 w-4 text-[#6EE7B7]" />
                      <span>{t.microsoftStoreBtn}</span>
                    </a>
                  )}
                </>
              ) : (
                <>
                  <a
                    href={trackedAndroidHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={ctx?.incrementDownloadCount}
                    className={`inline-flex min-h-13 w-full items-center justify-center gap-2.5 rounded-xl px-6 py-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] sm:w-auto ${SANCTUARY_PRIMARY_CTA}`}
                  >
                    <Download className="h-4 w-4 text-[#F2D184]" />
                    <span>{t.primaryBtn}</span>
                    {displaySizeMb && (
                      <span className="font-latin rounded-sm bg-black/25 px-2 py-0.5 text-xs font-semibold text-[#FBF7ED]">
                        {displaySizeMb} MB
                      </span>
                    )}
                  </a>

                  <a
                    href={release.releasesPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] sm:flex-none ${SANCTUARY_SECONDARY_BTN}`}
                  >
                    <ExternalLink className="h-4 w-4 text-[var(--sanctuary-gold)]" />
                    <span>{t.allReleases}</span>
                  </a>

                  {siteSettings?.googlePlayUrl && (
                    <a
                      href={siteSettings.googlePlayUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] sm:flex-none ${SANCTUARY_SECONDARY_BTN}`}
                    >
                      <ExternalLink className="h-4 w-4 text-[#6EE7B7]" />
                      <span>{t.googlePlayBtn}</span>
                    </a>
                  )}

                  {siteSettings?.appStoreUrl && (
                    <a
                      href={siteSettings.appStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] sm:flex-none ${SANCTUARY_SECONDARY_BTN}`}
                    >
                      <ExternalLink className="h-4 w-4 text-[#F5DFA4]" />
                      <span>{t.appStoreBtn}</span>
                    </a>
                  )}
                </>
              )}

              <button
                type="button"
                onClick={() => void handleShareCopy()}
                className={`inline-flex min-h-13 flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] sm:flex-none ${SANCTUARY_SECONDARY_BTN}`}
              >
                {sharedCopied ? (
                  <Check className="h-4 w-4 text-[#10B981]" />
                ) : (
                  <Share2 className="h-4 w-4 text-[var(--sanctuary-gold)]" />
                )}
                <span>{sharedCopied ? t.shareCopied : t.shareBtn}</span>
              </button>
            </div>

            {/* Optional WinGet Command + SmartScreen Install Note for Windows */}
            {isWindowsTab &&
              (showSmartscreenHint || siteSettings?.wingetCommand) && (
                <div className="mt-4 space-y-2.5">
                  {siteSettings?.wingetCommand && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2A8772]/35 bg-[#07100D]/85 px-3.5 py-2 text-xs">
                      <span className="inline-flex items-center gap-2 text-[#AEE8D5]">
                        <Terminal className="h-3.5 w-3.5 shrink-0 text-[#6EE7B7]" />
                        <span>{t.wingetLabel}</span>
                        <code
                          dir="ltr"
                          className="font-latin font-bold text-[#F5DFA4]"
                        >
                          {siteSettings.wingetCommand}
                        </code>
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopyWinget()}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#D8B467]/30 px-2.5 py-1 text-[11px] font-semibold text-[#E5C67E] hover:border-[#D8B467]"
                      >
                        {wingetCopied ? (
                          <Check className="h-3 w-3 text-[#10B981]" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        <span>{wingetCopied ? t.wingetCopied : t.integrityCopyBtn}</span>
                      </button>
                    </div>
                  )}

                  {showSmartscreenHint && (
                    <div className="rounded-xl border border-[#D8B467]/30 bg-[#0A1612]/90 px-4 py-3 text-xs leading-relaxed">
                      <p className="flex items-center gap-1.5 font-bold text-[#F5DFA4]">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D8B467]" />
                        <span>{t.windowsSmartscreenTitle}</span>
                      </p>
                      <p className="mt-1 text-[11.5px] text-[#B8C7BF]">
                        {t.windowsSmartscreenDesc}
                      </p>
                    </div>
                  )}
                </div>
              )}
          </div>
        </ScrollReveal>

        {/* QR Vault Pedestal — Always Dedicated to Instant Android APK Phone Scan */}
        <ScrollReveal variant="side" delayMs={70} className="lg:col-span-4">
          <div className="relative flex h-full flex-col items-center justify-between overflow-hidden rounded-2xl border border-[#D8B467]/30 bg-[#0A1511] p-6 text-center shadow-[0_14px_36px_rgba(0,0,0,0.28)] sm:p-7">
            <ManuscriptCorners color="rgba(216, 180, 103, 0.35)" />

            <div className="inline-flex items-center gap-1.5 rounded-sm border border-[#D8B467]/25 bg-[#07100D] px-3 py-1 text-[11px] font-bold text-[#E5C67E]">
              <QrCode className="h-3.5 w-3.5 text-[#D8B467]" />
              <span>
                {isWindowsTab ? t.windowsQrOverrideLabel : t.qrLabel}
              </span>
            </div>

            <div className="my-5 rounded-xl border border-[#D8B467]/45 bg-white p-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
              <QrCodeBox
                value={qrUrl}
                size={156}
                label={isWindowsTab ? t.windowsQrOverrideLabel : t.qrLabel}
              />
            </div>

            <div className="w-full border-t border-[#D8B467]/15 pt-3.5">
              <p className="font-latin truncate text-[11px] font-medium text-[#A9BBB2]">
                {displayFileName ?? t.directDownloadFallback}
              </p>
              {isWindowsTab && (
                <p className="mt-1 text-[10.5px] leading-relaxed text-[#92A49B]">
                  {t.windowsQrOverrideSub}
                </p>
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Zone 2: Windows Capabilities Matrix OR Android CPU Architecture Matrix */}
      {isWindowsTab ? (
        <ScrollReveal delayMs={90} className="mt-5">
          <div className="rounded-2xl border border-[#D8B467]/25 bg-[#0A1410] p-5 sm:p-7">
            <div className="grid gap-4 md:grid-cols-3">
              {t.windowsSpecs.map((spec, idx) => (
                <div
                  key={spec.title}
                  className="rounded-xl border border-[#D8B467]/20 bg-[#07100D]/90 p-4"
                >
                  <span className="font-latin rounded-sm border border-[#D8B467]/30 bg-[#0D1915] px-2 py-0.5 text-[10px] font-bold text-[#D8B467]">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-2.5 text-sm font-bold text-[#F4EFE4]">
                    {spec.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9DB0A7]">
                    {spec.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      ) : (
        release.variants.length > 1 && (
          <ScrollReveal delayMs={90} className="mt-5">
            <div className="rounded-2xl border border-[#D8B467]/25 bg-[#0A1410] p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8B467]/15 pb-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[#D8B467]/30 bg-[#07100D] text-[#D8B467]">
                    <Cpu className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#F4EFE4]">
                      {t.selectArchTitle}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#92A49B]">
                      {detectionStatusBanner}
                    </p>
                  </div>
                </div>

                {selectedArchOverride !== null && (
                  <button
                    type="button"
                    onClick={() => setSelectedArchOverride(null)}
                    className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-sm border border-[#D8B467]/40 bg-[#0D1915] px-3.5 py-1.5 text-xs font-semibold text-[#E5C67E] transition-colors hover:border-[#D8B467]/70 hover:text-[#F6E2A8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{t.resetAutoBtn}</span>
                  </button>
                )}
              </div>

              <div
                className={`mt-5 grid gap-3 sm:grid-cols-2 ${
                  release.variants.length >= 4 ? "lg:grid-cols-4" : ""
                }`}
              >
                {release.variants.map((variant) => {
                  const isSelected = activeVariant?.arch === variant.arch;
                  const archInfo = t.archLabels[variant.arch];
                  return (
                    <button
                      key={variant.arch}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedArchOverride(variant.arch)}
                      className={`relative flex h-full flex-col justify-between overflow-hidden rounded-xl border p-4 text-start transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                        isSelected
                          ? "border-[#D8B467]/70 bg-gradient-to-b from-[#143329] to-[#0C1C17] shadow-[0_8px_24px_rgba(0,0,0,0.28)]"
                          : "border-[var(--sanctuary-border)] bg-[#07100D]/90 hover:border-[#D8B467]/40 hover:bg-[#0D1915]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 top-0 h-[2px] transition-opacity ${
                          isSelected
                            ? "bg-gradient-to-r from-[#2A8772] via-[#E0B866] to-[#2A8772] opacity-100"
                            : "opacity-0"
                        }`}
                      />

                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-bold leading-snug text-[#F4EFE4]">
                            {archInfo.label}
                          </span>
                          <span
                            className={`shrink-0 rounded-sm border px-2 py-0.5 text-[10px] font-bold ${
                              isSelected
                                ? "border-[#D8B467]/60 bg-[#D8B467]/15 text-[#F5DFA4]"
                                : "border-[#D8B467]/20 bg-[#10201A] text-[#D8B467]"
                            }`}
                          >
                            {isSelected ? t.selectedBadge : archInfo.badge}
                          </span>
                        </div>

                        <div className="mt-2.5 flex items-center gap-2 font-latin text-[11px]">
                          <span className="rounded-sm border border-[#D8B467]/25 bg-black/35 px-2 py-0.5 font-semibold text-[#E5C67E]">
                            {variant.arch}
                          </span>
                          {variant.sizeMb && (
                            <span className="font-semibold text-[#A3B5AC] tabular-nums">
                              {variant.sizeMb} MB
                            </span>
                          )}
                        </div>

                        <p className="mt-3 border-t border-[#D8B467]/12 pt-2.5 text-[11px] leading-relaxed text-[#9DB0A7]">
                          {archInfo.audience}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>
        )
      )}

      {/* Zone 3: Dedicated Cryptographic Integrity Ribbon (SHA-256) */}
      <ScrollReveal delayMs={130} className="mt-5">
        <div className="rounded-xl border border-[#D8B467]/25 bg-[#08120F] p-4 sm:px-6 sm:py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#F5DFA4]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#2A8772]" />
              <span>{t.integrityTitle}</span>
            </div>

            <a
              href={displayChecksumsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D8B467] underline-offset-4 transition-colors hover:text-[#F5DFA4] hover:underline"
            >
              <span>{t.integrityChecksumsLink}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {displaySha256 ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#D8B467]/20 bg-[#0D1915] px-3.5 py-2.5">
              <code className="font-latin text-xs break-all text-[#D7E0DC] select-all">
                {displaySha256}
              </code>
              <button
                type="button"
                onClick={() => void handleCopySha256()}
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-sm border border-[#D8B467]/35 bg-[#12231D] px-3 py-1.5 text-xs font-semibold text-[#F5DFA4] transition-colors hover:border-[#D8B467]/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
              >
                {shaCopied ? (
                  <Check className="h-3.5 w-3.5 text-[#10B981]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#D8B467]" />
                )}
                <span>
                  {shaCopied ? t.integrityCopiedBtn : t.integrityCopyBtn}
                </span>
              </button>
            </div>
          ) : (
            <p className="mt-2.5 text-xs text-[#92A49B]">
              {t.integrityPendingHint}
            </p>
          )}

          <p className="mt-2.5 text-[11px] leading-relaxed text-[#92A49B]">
            {t.integrityVerifyHint}
          </p>
        </div>
      </ScrollReveal>
    </section>
  );
}
