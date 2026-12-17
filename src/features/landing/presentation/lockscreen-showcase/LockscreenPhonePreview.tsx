"use client";

import {
  BellRing,
  Check,
  Copy,
  Heart,
  Lock,
  RotateCcw,
  Smartphone,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  MUEZZIN_PREVIEWS,
  POST_ADHAN_DUAA,
  SAMPLE_AZKAR,
} from "@/data/islamic-data";
import type { HomeMessages, Locale } from "@/lib/i18n";
import {
  BreathingRosette,
  EqualizerBars,
  RubElHizbMark,
  SANCTUARY_PRIMARY_CTA,
} from "@/shared/ui/GeometricMotifs";
import {
  LOCK_CLOCKS,
  SKY_GRADIENTS,
  ShowcaseMode,
  SkyKey,
} from "./showcase-constants";

interface LockscreenPhonePreviewProps {
  locale: Locale;
  t: HomeMessages["spotlight"];
  mode: Exclude<ShowcaseMode, "island">;
  sky: SkyKey;
  onSelectSky: (sky: SkyKey) => void;
  selectedMuezzinId: string;
  activeMuezzin: (typeof MUEZZIN_PREVIEWS)[number];
  isPlaying: boolean;
  onSelectMuezzin: (id: string, audioSrc: string) => void;
  onTogglePlay: () => void;
  copied: boolean;
  onCopyDuaa: () => void;
  azkarIndex: number;
  currentDhikr: (typeof SAMPLE_AZKAR)[number];
  remaining: number;
  azkarFinished: boolean;
  strokeDashoffset: number;
  onAzkarTap: () => void;
  onResetAzkar: () => void;
  checkinStatus: "pending" | "done" | "snoozed";
  onChangeCheckinStatus: (status: "pending" | "done" | "snoozed") => void;
  salawatCount: number;
  onIncrementSalawat: () => void;
}

export function LockscreenPhonePreview({
  locale,
  t,
  mode,
  sky,
  onSelectSky,
  selectedMuezzinId,
  activeMuezzin,
  isPlaying,
  onSelectMuezzin,
  onTogglePlay,
  copied,
  onCopyDuaa,
  azkarIndex,
  currentDhikr,
  remaining,
  azkarFinished,
  strokeDashoffset,
  onAzkarTap,
  onResetAzkar,
  checkinStatus,
  onChangeCheckinStatus,
  salawatCount,
  onIncrementSalawat,
}: LockscreenPhonePreviewProps) {
  const isAr = locale === "ar";

  return (
    <div
      key={`stage-phone-${mode}`}
      className="animate-sanctuary-stage mx-auto w-full max-w-[376px] rounded-3xl border border-[#E0B866]/45 bg-[#040B09]/95 p-2 shadow-[0_24px_65px_rgba(0,0,0,0.72)]"
    >
      <div
        className={`relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b ${SKY_GRADIENTS[sky]} px-4 pt-3 pb-3.5 transition-colors duration-500 sm:px-4.5`}
      >
        {/* Concentric Wave Feedback When Real Adhan Audio Plays */}
        {isPlaying && mode === "adhan" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2"
          >
            <span className="animate-rosette-ring block h-32 w-32 rounded-full border border-[#E0B866]/25" />
            <span className="animate-rosette-ring-delayed absolute inset-0 block h-32 w-32 rounded-full border border-[#2A8772]/30" />
          </div>
        )}

        {/* Top Lockscreen Clock & Sky Controls */}
        <div className="relative flex flex-col items-center text-center">
          <div className="flex w-full items-center justify-between text-[10px] font-semibold text-white/75">
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3 w-3 text-[#E0B866]" />
              <span>{t.lockStatusLabel}</span>
            </span>
            <Smartphone className="h-3 w-3 text-[#E0B866]/80" />
          </div>

          <div className="mt-1.5 font-latin text-3xl font-extrabold tracking-tight text-[#FBF7EE] tabular-nums sm:text-4xl">
            {LOCK_CLOCKS[sky]}
          </div>
          <p className="text-[10.5px] font-medium text-[#F5DFA4]/85">
            {t.lockDateLabel}
          </p>

          {mode === "adhan" && (
            <div className="mt-2.5 inline-flex flex-wrap justify-center gap-1 rounded-xl border border-[#E0B866]/25 bg-[#06120F]/75 p-1">
              {(["fajr", "dhuhr", "maghrib", "isha"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => onSelectSky(k)}
                  className={`min-h-7 rounded-lg px-2 py-0.5 text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                    sky === k
                      ? "bg-white/15 text-[#F5DFA4]"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  {t.skyLabels[k]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Lockscreen Interactive Surface */}
        <div className="relative mt-3">
          {mode === "adhan" && (
            <div className="flex flex-col items-center text-center">
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#E0B866]/35 bg-[#06130F]/75 px-3 py-1 text-[10.5px] font-semibold text-[#FBF7EE]">
                <RubElHizbMark className="h-3 w-3 text-[#E0B866]" />
                <span>{t.nowPrayerMap[sky]}</span>
              </span>

              <div className="my-2">
                <BreathingRosette isPlaying={isPlaying} />
              </div>

              <h3 className="font-sacred text-2xl font-bold text-[#FBF7EE]">
                {t.prayerTitleMap[sky]}
              </h3>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] font-medium text-[#E0B866]">
                <EqualizerBars active={isPlaying} />
                <span>{isAr ? activeMuezzin.nameAr : activeMuezzin.nameEn}</span>
              </div>

              <p className="mt-3 text-[10.5px] font-medium text-white/75">
                {t.selectMuezzin}
              </p>
              <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
                {MUEZZIN_PREVIEWS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectMuezzin(m.id, m.audioSrc)}
                    className={`min-h-7 rounded-xl border px-2 py-1 text-[10.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                      selectedMuezzinId === m.id
                        ? "border-[#E0B866] bg-[#E0B866]/20 text-[#E0B866]"
                        : "border-white/15 bg-[#071511]/65 text-white/80 hover:border-white/35"
                    }`}
                  >
                    {isAr ? m.locationAr : m.locationEn} •{" "}
                    {isAr
                      ? m.nameAr.split("•")[0].trim()
                      : m.nameEn.split("•")[0].trim()}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-[10px] font-medium text-white/60">
                {t.audioSourceNote}{" "}
                <a
                  href="https://www.islamweb.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-[#E0B866]/50 underline-offset-2 hover:text-[#E0B866]"
                >
                  islamweb.net
                </a>
              </p>

              <div className="mt-3 w-full rounded-xl border border-[#E0B866]/30 bg-[#071310]/85 text-start">
                <div className="flex items-center justify-between border-b border-[#E0B866]/20 bg-[#E0B866]/10 px-3 py-1.5">
                  <span className="text-[10.5px] font-bold text-[#E0B866]">
                    {t.duaaHeader}
                  </span>
                  <button
                    type="button"
                    onClick={onCopyDuaa}
                    className="inline-flex min-h-7 items-center gap-1 rounded-sm border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                  >
                    {copied ? (
                      <Check className="h-3 w-3 text-[#10B981]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    <span>{copied ? t.copied : t.copy}</span>
                  </button>
                </div>
                <p
                  dir="rtl"
                  className="font-sacred px-3 py-2 text-center text-[13.5px] leading-[1.8] text-[#FBF7EE]"
                >
                  {POST_ADHAN_DUAA}
                </p>
                <p className="pb-2 text-center text-[10px] text-[#E0B866]">
                  {t.hadithRef}
                </p>
              </div>

              <button
                type="button"
                onClick={onTogglePlay}
                className={`mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl text-xs font-bold text-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] active:scale-[0.98] ${
                  isPlaying
                    ? "border border-[#EF4444]/60 bg-[#B91C1C]"
                    : SANCTUARY_PRIMARY_CTA
                }`}
              >
                {isPlaying ? (
                  <>
                    <VolumeX className="h-4 w-4" />
                    <span>{t.stopAdhan}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4 text-[#E0B866]" />
                    <span>{t.playAdhan}</span>
                  </>
                )}
              </button>
            </div>
          )}

          {mode === "azkar" && (
            <div className="flex flex-col items-center text-center">
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#E0B866]/35 bg-[#06130F]/75 px-3 py-1 text-[10.5px] font-semibold text-[#FBF7EE]">
                <Sun className="h-3.5 w-3.5 text-[#E0B866]" />
                <span>
                  {t.azkarPill} • {azkarIndex + 1} / {SAMPLE_AZKAR.length}
                </span>
              </span>

              <div className="mt-2.5 h-1.5 w-40 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-[#E0B866] transition-all duration-300"
                  style={{
                    width: `${
                      azkarFinished
                        ? 100
                        : Math.round(
                            ((azkarIndex + 0.5) / SAMPLE_AZKAR.length) * 100
                          )
                    }%`,
                  }}
                />
              </div>

              <div className="mt-3.5 w-full rounded-xl border border-[#E0B866]/30 bg-[#071310]/85 p-3.5">
                <p
                  dir="rtl"
                  className="font-sacred text-base leading-[1.9] text-[#FBF7EE]"
                >
                  {currentDhikr.arabicText}
                </p>
                <p className="mt-2 text-[10.5px] text-white/75">
                  {isAr ? currentDhikr.fadlAr : currentDhikr.fadlEn}
                </p>
                <p className="mt-1 text-[10px] text-[#E0B866]">
                  [{" "}
                  {isAr ? currentDhikr.referenceAr : currentDhikr.referenceEn}{" "}
                  ]
                </p>
              </div>

              <button
                type="button"
                onClick={onAzkarTap}
                aria-label={`${t.tapCounter} (${remaining})`}
                className="relative mt-4 flex h-26 w-26 items-center justify-center rounded-full bg-[#1B5E4F] text-white transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] active:scale-95"
              >
                <svg
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full -rotate-90"
                  viewBox="0 0 100 100"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke="rgba(224,184,102,0.22)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke="#E0B866"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray="276"
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-200"
                  />
                </svg>
                <div className="relative">
                  <span className="block font-latin text-2xl font-extrabold">
                    {remaining}
                  </span>
                  <span className="block text-[10px] font-semibold text-[#E0B866]">
                    {azkarFinished ? t.azkarDone : t.tapCounter}
                  </span>
                </div>
              </button>

              {azkarFinished && (
                <button
                  type="button"
                  onClick={onResetAzkar}
                  className="mt-3 inline-flex min-h-8 items-center gap-1.5 rounded-xl border border-white/20 px-3 py-1 text-xs font-semibold text-white/85 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.resetAzkar}</span>
                </button>
              )}
            </div>
          )}

          {mode === "checkin" && (
            <div className="space-y-2.5 text-start">
              <div className="rounded-xl border border-[#E0B866]/35 bg-[#071310]/90 p-3.5">
                <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-[#E0B866]">
                  <span className="inline-flex items-center gap-1.5">
                    <BellRing className="h-3.5 w-3.5" />
                    <span>{t.checkinPill}</span>
                  </span>
                  {checkinStatus !== "pending" && (
                    <button
                      type="button"
                      onClick={() => onChangeCheckinStatus("pending")}
                      className="inline-flex items-center gap-1 text-[10px] text-white/75 hover:text-[#E0B866]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>{t.resetInteractive}</span>
                    </button>
                  )}
                </div>

                <h3 className="mt-2 text-sm font-bold text-[#FBF7EE]">
                  {t.checkinNotifTitle}
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-white/75">
                  {t.checkinNotifBody}
                </p>

                {checkinStatus === "pending" ? (
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => onChangeCheckinStatus("done")}
                      className="min-h-9 rounded-xl border border-[#10B981]/50 bg-[#10B981]/20 px-3 py-1.5 text-[11px] font-bold text-[#6EE7B7] transition-colors hover:bg-[#10B981]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                    >
                      {t.checkinDone}
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeCheckinStatus("snoozed")}
                      className="min-h-9 rounded-xl border border-[#E0B866]/45 bg-[#E0B866]/15 px-3 py-1.5 text-[11px] font-bold text-[#F5DFA4] transition-colors hover:bg-[#E0B866]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                    >
                      {t.checkinSnooze}
                    </button>
                  </div>
                ) : (
                  <div
                    className={`mt-3 rounded-xl border px-3 py-2 text-[11px] font-semibold ${
                      checkinStatus === "done"
                        ? "border-[#10B981]/45 bg-[#10B981]/15 text-[#6EE7B7]"
                        : "border-[#E0B866]/40 bg-[#E0B866]/15 text-[#F5DFA4]"
                    }`}
                  >
                    {checkinStatus === "done"
                      ? t.checkinDoneMsg
                      : t.checkinSnoozedMsg}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#E0B866]/30 bg-[#071310]/85 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold text-[#E0B866]">
                  <span className="inline-flex items-center gap-1.5">
                    <Heart className="h-3.5 w-3.5" />
                    <span>{t.salawatPill}</span>
                  </span>
                  <span className="rounded-sm border border-[#E0B866]/35 bg-white/5 px-2 py-0.5 text-[#F5DFA4]">
                    {t.salawatTodayLabel}{" "}
                    <strong className="font-latin">{salawatCount}</strong>
                  </span>
                </div>

                <p className="mt-1.5 text-xs font-bold text-[#FBF7EE]">
                  {t.salawatTitle}
                </p>
                <p
                  dir="rtl"
                  className="font-sacred mt-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-center text-sm text-[#F5DFA4]"
                >
                  {t.salawatBody}
                </p>

                <button
                  type="button"
                  onClick={onIncrementSalawat}
                  className={`mt-2.5 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-xl text-xs font-bold transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_PRIMARY_CTA}`}
                >
                  <Check className="h-4 w-4 text-[#F2D184]" />
                  <span>{t.salawatBtn}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Hardware Home Indicator */}
        <div
          aria-hidden="true"
          className="mx-auto mt-3 h-1 w-20 rounded-full bg-white/30"
        />
      </div>
    </div>
  );
}
