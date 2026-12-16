"use client";

import Image from "next/image";
import { useState } from "react";
import {
  ArrowLeftRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Compass,
  Heart,
  MapPin,
  Minus,
  Moon,
  Plus,
  Settings,
  Square,
  Sun,
  X,
} from "lucide-react";
import { HomeMessages, Locale } from "@/lib/i18n";
import { ManuscriptCorners, RubElHizbMark } from "./GeometricMotifs";

type IslandMode = "deck" | "pill" | "orb";

const TASBEEH_FORMULAS = [
  "سبحان الله",
  "الحمد لله",
  "الله أكبر",
  "لا إله إلا الله",
] as const;

interface DesktopHeroMockupProps {
  brandName: string;
  tagline: string;
  locale: Locale;
  mockup: HomeMessages["hero"]["mockup"];
  desktop: HomeMessages["hero"]["desktopMockup"];
}

export function DesktopHeroMockup({
  brandName,
  tagline,
  locale,
  mockup: m,
  desktop: d,
}: DesktopHeroMockupProps) {
  const [islandMode, setIslandMode] = useState<IslandMode>("pill");
  const [streamIdx, setStreamIdx] = useState(0);
  const [salawatCount, setSalawatCount] = useState(0);
  const [tasbeehCount, setTasbeehCount] = useState(0);
  const [formulaIdx, setFormulaIdx] = useState(0);
  const [prayedIshaUrgent, setPrayedIshaUrgent] = useState(false);
  const [wirdDone, setWirdDone] = useState(false);
  const [loggedPrayers, setLoggedPrayers] = useState<Record<string, boolean>>(
    {}
  );

  const isAr = locale === "ar";
  const currentStream = d.streamItems[streamIdx] ?? d.streamItems[0];
  const isTasbeehSlide = streamIdx === 1;

  const prayerRows = [
    { key: "fajr", label: m.prayers.fajr, time: isAr ? "٠٥:٠٨ ص" : "05:08 AM", isSunrise: false },
    { key: "sunrise", label: m.prayers.sunrise, time: isAr ? "٠٦:٤١ ص" : "06:41 AM", isSunrise: true },
    { key: "dhuhr", label: m.prayers.dhuhr, time: isAr ? "١١:٤٨ ص" : "11:48 AM", isSunrise: false },
    { key: "asr", label: m.prayers.asr, time: isAr ? "٠٢:٣٤ م" : "02:34 PM", isSunrise: false },
    { key: "maghrib", label: m.prayers.maghrib, time: isAr ? "٠٤:٥٢ م" : "04:52 PM", isSunrise: false },
    { key: "isha", label: m.prayers.isha, time: isAr ? "٠٦:١٦ م" : "06:16 PM", isSunrise: false },
  ] as const;

  const loggedCount = Object.values(loggedPrayers).filter(Boolean).length;

  const togglePrayer = (key: string) => {
    setLoggedPrayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCycleStream = (dir: 1 | -1) => {
    setStreamIdx((prev) => {
      const len = d.streamItems.length;
      return (prev + dir + len) % len;
    });
  };

  const weekdayChars = isAr
    ? ["ر", "ث", "ن", "ج", "س", "ج", "خ"]
    : ["W", "T", "M", "S", "S", "F", "T"];

  return (
    <div className="flex w-full flex-col items-center select-none">
      {/* Compact Slim Dynamic Island Bar Floating Above Desktop Window */}
      <div className="mb-2 flex w-full flex-col items-center">
        {islandMode === "orb" ? (
          <div className="flex items-center gap-2 py-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIslandMode("pill");
              }}
              aria-label={d.islandName}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D8B467]/70 bg-gradient-to-b from-[#133329] to-[#081A14] shadow-[0_6px_18px_rgba(0,0,0,0.65)] transition-transform hover:scale-105"
            >
              <RubElHizbMark className="h-4 w-4 text-[#F5DFA4]" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIslandMode("deck");
              }}
              className="rounded-full border border-[#D8B467]/30 bg-[#08120E] px-2 py-0.5 text-[8.5px] font-bold text-[#E5C67E] hover:border-[#D8B467]/60"
            >
              {d.islandModeDeck}
            </button>
          </div>
        ) : (
          <div
            className={`relative w-full overflow-hidden border border-[#D8B467]/50 bg-gradient-to-b from-[#0E261E] via-[#0B1E18] to-[#081511] shadow-[0_10px_24px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(245,223,164,0.16)] transition-all duration-300 ${
              islandMode === "pill"
                ? "max-w-[260px] rounded-full px-2 py-0.5"
                : "max-w-[330px] rounded-2xl p-2"
            }`}
          >
            {/* Compact Header Strip */}
            <div className="flex items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIslandMode("orb");
                }}
                aria-label={d.islandModeOrb}
                title={d.islandModeOrb}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[#E0B866] transition-transform hover:scale-105"
              >
                <RubElHizbMark className="h-3.5 w-3.5" />
              </button>

              <div className="flex items-center gap-1.5">
                <span className="text-[9.5px] font-bold text-[#F7F3EA]">
                  {m.prayers.fajr} • {isAr ? "05:09 ص" : "05:09 AM"}
                </span>
                <span className="font-latin rounded-full border border-[#D8B467]/45 bg-[#05100C] px-2 py-[1px] text-[9px] font-extrabold text-[#F5DFA4] tabular-nums">
                  {islandMode === "pill" ? "10:31:20" : "10:32:07"}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIslandMode((prev) => (prev === "deck" ? "pill" : "deck"));
                  }}
                  aria-label="Toggle Island"
                  title={islandMode === "deck" ? d.islandModePill : d.islandModeDeck}
                  className="flex h-5 w-5 items-center justify-center rounded-full border border-[#D8B467]/35 bg-[#0A1A14] text-[#D8B467] hover:border-[#D8B467]/70"
                >
                  {islandMode === "deck" ? (
                    <ChevronUp className="h-2.5 w-2.5" />
                  ) : (
                    <ChevronDown className="h-2.5 w-2.5" />
                  )}
                </button>
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#D8B467]/35 bg-[#0A1A14] text-[#E0B866]">
                  <Sun className="h-2.5 w-2.5" />
                </span>
              </div>
            </div>

            <div className="relative mt-1 h-[1px] w-full bg-[#D8B467]/20">
              <span className="absolute inset-y-0 start-0 w-3 rounded-full bg-[#F5DFA4]" />
            </div>

            {islandMode === "deck" && (
              <div className="mt-1.5 space-y-1.5">
                {streamIdx === 0 && (
                  <div className="flex items-center justify-between gap-2 rounded-full border border-[#D8B467]/30 bg-[#071611] px-2 py-0.5">
                    <span className="text-[8.5px] font-bold text-[#E5C67E]">
                      {d.urgentCheckinText}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPrayedIshaUrgent((v) => !v);
                      }}
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-[1px] text-[8px] font-bold transition-colors ${
                        prayedIshaUrgent
                          ? "border-[#10B981] bg-[#165947] text-[#FBF7EE]"
                          : "border-[#2A8772] bg-[#144437] text-[#D7F5EB] hover:bg-[#195646]"
                      }`}
                    >
                      <Check className="h-2 w-2" />
                      <span>{m.checkinDoneBtn}</span>
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9px] font-bold text-[#E0B866]">
                    {currentStream.tag}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCycleStream(-1);
                      }}
                      aria-label="Previous"
                      className="flex h-4 w-4 items-center justify-center rounded-full border border-[#D8B467]/35 bg-[#081511] text-[#D8B467] hover:border-[#D8B467]"
                    >
                      {isAr ? (
                        <ChevronRight className="h-2.5 w-2.5" />
                      ) : (
                        <ChevronLeft className="h-2.5 w-2.5" />
                      )}
                    </button>

                    <div className="flex items-center gap-1">
                      {d.streamItems.map((_, idx) => (
                        <span
                          key={idx}
                          className={`h-1 rounded-full transition-all ${
                            idx === streamIdx
                              ? "w-3 bg-[#E0B866]"
                              : "w-1 bg-[#D8B467]/35"
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCycleStream(1);
                      }}
                      aria-label="Next"
                      className="flex h-4 w-4 items-center justify-center rounded-full border border-[#D8B467]/35 bg-[#081511] text-[#D8B467] hover:border-[#D8B467]"
                    >
                      {isAr ? (
                        <ChevronLeft className="h-2.5 w-2.5" />
                      ) : (
                        <ChevronRight className="h-2.5 w-2.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="relative rounded-xl border border-[#D8B467]/30 bg-[#06130F]/90 px-2.5 py-1.5">
                  <ManuscriptCorners color="rgba(216, 180, 103, 0.35)" />

                  {isTasbeehSlide ? (
                    <div className="text-start">
                      <p className="font-sacred text-xs font-bold text-[#FBF7EE]">
                        {TASBEEH_FORMULAS[formulaIdx]}
                      </p>
                      <div className="mt-1 flex items-center justify-between text-[8.5px] font-bold text-[#E5C67E]">
                        <span className="font-latin tabular-nums">
                          {tasbeehCount} / 33
                        </span>
                      </div>
                      <div className="mt-1 h-[1.5px] w-full overflow-hidden rounded-full bg-[#D8B467]/15">
                        <div
                          className="h-full rounded-full bg-[#E0B866] transition-all"
                          style={{
                            width: `${Math.min(100, Math.max(8, ((tasbeehCount % 33) / 33) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <p
                      dir="rtl"
                      className="font-sacred text-center text-[10px] leading-[1.75] text-[#FBF7EE]"
                    >
                      {currentStream.text}
                    </p>
                  )}
                </div>

                {isTasbeehSlide ? (
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTasbeehCount((c) => c + 1);
                      }}
                      className="flex items-center justify-center gap-1 rounded-full border border-[#2A8772] bg-[#164A3D] py-0.5 text-[8.5px] font-bold text-[#FBF7EE] hover:brightness-110"
                    >
                      <span>{d.tasbeehPlusAction}</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFormulaIdx((i) => (i + 1) % TASBEEH_FORMULAS.length);
                      }}
                      className="flex items-center justify-center gap-1 rounded-full border border-[#D8B467]/30 bg-[#081511] py-0.5 text-[8.5px] font-bold text-[#E8ECEA] hover:border-[#D8B467]/60"
                    >
                      <ArrowLeftRight className="h-2.5 w-2.5 text-[#D8B467]" />
                      <span>{d.switchFormulaLabel}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setWirdDone((v) => !v);
                      }}
                      className={`flex flex-1 items-center justify-center gap-1 rounded-full border py-0.5 text-[8.5px] font-bold transition-colors ${
                        wirdDone
                          ? "border-[#10B981] bg-[#195E4B] text-white"
                          : "border-[#2A8772] bg-[#164A3D] text-[#FBF7EE] hover:brightness-110"
                      }`}
                    >
                      <span>
                        {streamIdx === 0
                          ? d.completeWirdLabel
                          : currentStream.action}
                      </span>
                    </button>

                    <span className="flex flex-1 items-center justify-center rounded-full border border-[#D8B467]/30 bg-[#081511] py-0.5 text-[8.5px] font-bold text-[#E8ECEA]">
                      {d.openAppLabel}
                    </span>

                    <div className="flex items-center gap-1 rounded-full border border-[#D8B467]/25 bg-[#07130F] px-1.5 py-0.5 font-latin text-[8px] font-bold text-[#E5C67E]">
                      <span>‹</span>
                      <span className="tabular-nums">
                        {streamIdx + 1} / {d.streamItems.length}
                      </span>
                      <span>›</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Pixel-Faithful Desktop Window (SanctuaryTopNavBar v2 + Hero Cockpit + Prayers + Quick Links + Cards) */}
      <div className="w-full overflow-hidden rounded-xl border border-[#D8B467]/45 bg-[#07100D] shadow-[0_28px_70px_rgba(0,0,0,0.8)]">
        {/* 1. Basmala Top Frieze */}
        <div className="flex items-center justify-center gap-2 border-b border-[#D8B467]/12 bg-[#040A08] px-3 py-1">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D8B467]/35" />
          <span className="text-[7px] text-[#D8B467]/70">•</span>
          <p
            lang="ar"
            dir="rtl"
            className="font-sacred text-[9.5px] text-[#E5C67E]/90"
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <span className="text-[7px] text-[#D8B467]/70">•</span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D8B467]/35" />
        </div>

        {/* 2. SanctuaryTopNavBar v2 */}
        <div className="relative border-b border-[#D8B467]/25 bg-[#060E0B] px-2.5 py-1.5">
          <div className="flex items-center justify-between gap-2">
            {/* Brand + BETA Pill */}
            <div className="flex items-center gap-1.5">
              <div className="relative h-6 w-6 shrink-0 overflow-hidden rounded-md border border-[#D8B467]/50 bg-[#0D1E18] p-0.5">
                <Image
                  src="/images/app_logo.png"
                  alt={brandName}
                  width={20}
                  height={20}
                  className="h-full w-full rounded-[3px] object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-sacred text-[11px] leading-none font-bold text-[#F4EFE4]">
                    {brandName}
                  </span>
                  <span className="rounded-sm border border-[#D8B467]/55 bg-[#20261D] px-1 py-[1px] text-[7px] font-extrabold text-[#F5DFA4]">
                    {isAr ? "تجريبي" : "BETA"}
                  </span>
                </div>
                <p className="hidden max-w-[105px] truncate text-[6.5px] text-[#8EA298] sm:block">
                  {tagline}
                </p>
              </div>
            </div>

            {/* Optical Center Nav Pill Capsule */}
            <div className="hidden items-center gap-1 rounded-full border border-[#D8B467]/30 bg-[#0A1511] px-1.5 py-0.5 sm:flex">
              <span className="rounded-full border border-[#D8B467]/35 bg-[#15352B] px-2 py-0.5 text-[7.5px] font-bold text-[#F5DFA4]">
                {m.navHome}
              </span>
              <span className="text-[7px] text-[#D8B467]/40">♦</span>
              <span className="px-1 text-[7.5px] text-[#9EB0A7]">
                {d.quranNav}
              </span>
              <span className="text-[7px] text-[#D8B467]/40">♦</span>
              <span className="px-1 text-[7.5px] text-[#9EB0A7]">
                {d.azkarNav}
              </span>
              <span className="hidden text-[7px] text-[#D8B467]/40 md:inline">
                ♦
              </span>
              <span className="hidden px-1 text-[7.5px] text-[#9EB0A7] md:inline">
                {d.hadithNav}
              </span>
            </div>

            {/* Settings + Language + Win32 Window Controls */}
            <div className="flex items-center gap-1">
              <span className="hidden h-5 items-center gap-1 rounded-full border border-[#2A8772]/60 bg-[#154A3D] px-2 text-[7.5px] font-bold text-[#FBF7EE] sm:inline-flex">
                <Settings className="h-2.5 w-2.5 text-[#F2D184]" />
                <span>{d.settingsNav}</span>
              </span>
              <span className="hidden h-5 items-center rounded-full border border-[#D8B467]/25 bg-[#0A1511] px-1.5 font-latin text-[7px] font-bold text-[#E5C67E] sm:inline-flex">
                {isAr ? "EN" : "AR"}
              </span>
              <span className="hidden h-5 w-5 items-center justify-center rounded-full border border-[#D8B467]/25 bg-[#0A1511] text-[#D8B467] sm:inline-flex">
                <Sun className="h-2.5 w-2.5" />
              </span>
              <div
                dir="ltr"
                className="flex items-center gap-1 ps-1 text-[#8EA298]"
              >
                <Minus className="h-2.5 w-2.5" />
                <Square className="h-2 w-2" />
                <X className="h-2.5 w-2.5" />
              </div>
            </div>
          </div>

          <span
            aria-hidden="true"
            className="absolute -bottom-[5px] left-1/2 flex h-2.5 w-2.5 -translate-x-1/2 items-center justify-center rounded-full border border-[#D8B467]/50 bg-[#07100D]"
          >
            <RubElHizbMark className="h-1.5 w-1.5 text-[#E0B866]" />
          </span>
        </div>

        {/* 3. Main Desktop Canvas */}
        <div className="space-y-2.5 p-2.5 sm:p-3">
          {/* HERO COCKPIT CARD */}
          <div className="relative overflow-hidden rounded-xl border border-[#D8B467]/35 bg-gradient-to-br from-[#191B26] via-[#242131] to-[#151822] p-2.5 sm:p-3">
            <ManuscriptCorners color="rgba(216, 180, 103, 0.4)" />

            <div className="grid items-center gap-2.5 sm:grid-cols-12">
              <div className="flex flex-col justify-between gap-2 sm:col-span-5">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/25 px-2 py-0.5 text-[7.5px] font-semibold text-[#E8ECEA]">
                    <MapPin className="h-2 w-2 text-[#E0B866]" />
                    <span className="truncate">{m.locationLabel}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[7.5px] text-[#C8D0CC]">
                    <Calendar className="h-2 w-2 text-[#E0B866]" />
                    <span>{m.hijriDate}</span>
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-sm bg-[#D89A3C] px-1.5 py-[1px] text-[7px] font-extrabold text-[#121016]">
                      {m.nextPrayerLabel}
                    </span>
                    <span className="text-[7.5px] text-[#C8CED8]">
                      {m.timeOfDayLabel}
                    </span>
                  </div>

                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="font-sacred text-base leading-none font-bold text-[#FBF7EE] sm:text-lg">
                      {m.fajrTitle}
                    </span>
                    <span className="font-latin text-xs font-bold text-[#F5DFA4] tabular-nums">
                      {isAr ? "٠٥:٠٩ ص" : "05:09 AM"}
                    </span>
                  </div>

                  <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#D8B467]/50 bg-[#141720]/90 px-2.5 py-0.5 text-[8.5px]">
                    <Clock className="h-2.5 w-2.5 text-[#E0B866]" />
                    <span className="text-[#C8CED8]">{m.countdownPrefix}</span>
                    <span className="font-latin font-extrabold text-[#F5DFA4] tabular-nums">
                      10:36:08
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-7">
                <div className="grid grid-cols-3 gap-1.5">
                  <div className="rounded-lg border border-[#D8B467]/25 bg-black/25 p-1.5 text-center">
                    <p className="text-[7px] text-[#B8C4BE]">
                      {d.todayPrayersStat}
                    </p>
                    <p className="font-latin mt-0.5 text-[10px] font-extrabold text-[#FBF7EE] tabular-nums">
                      5 / {loggedCount}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#D8B467]/25 bg-black/25 p-1.5 text-center">
                    <p className="text-[7px] text-[#B8C4BE]">
                      {d.todayAzkarLabel}
                    </p>
                    <p className="font-latin mt-0.5 text-[10px] font-extrabold text-[#6EE7B7] tabular-nums">
                      7 / 7
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSalawatCount((c) => c + 1);
                    }}
                    className="rounded-lg border border-[#D8B467]/35 bg-black/30 p-1.5 text-center transition-colors hover:border-[#D8B467]"
                  >
                    <p className="truncate text-[7px] text-[#E5C67E]">
                      {m.dockSalawat}
                    </p>
                    <p className="font-latin mt-0.5 text-[10px] font-extrabold text-[#F5DFA4] tabular-nums">
                      {salawatCount}{" "}
                      <span className="text-[8px] text-[#E0B866]">+1</span>
                    </p>
                  </button>
                </div>

                <div className="grid grid-cols-12 gap-1.5">
                  <div className="col-span-7 rounded-lg border border-[#D8B467]/20 bg-black/25 p-1.5">
                    <div className="flex items-center justify-between text-[7px]">
                      <span className="font-semibold text-[#D8E0DC]">
                        {d.weeklyLog}
                      </span>
                      <span className="font-latin text-[#E5C67E] tabular-nums">
                        2/35
                      </span>
                    </div>
                    <div className="mt-1.5 grid grid-cols-7 gap-1">
                      {weekdayChars.map((ch, idx) => {
                        const isTodayBar = idx === 0;
                        return (
                          <div
                            key={`${ch}-${idx}`}
                            className="flex flex-col items-center gap-0.5"
                          >
                            <div
                              className={`flex h-4 w-2 items-end rounded-full border p-[1px] ${
                                isTodayBar
                                  ? "border-[#E0B866] bg-[#D8B467]/20"
                                  : "border-white/15 bg-black/30"
                              }`}
                            >
                              <div
                                className="w-full rounded-full bg-[#D8B467]"
                                style={{
                                  height: isTodayBar
                                    ? "55%"
                                    : idx === 4
                                      ? "80%"
                                      : "22%",
                                }}
                              />
                            </div>
                            <span className="text-[6px] text-[#92A49B]">
                              {ch}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="col-span-5 flex items-center justify-between gap-1.5 rounded-lg border border-[#D8B467]/20 bg-black/25 p-1.5">
                    <div>
                      <p className="text-[7px] font-bold text-[#F4EFE4]">
                        {d.khatmaLabel}
                      </p>
                      <p className="text-[6.5px] text-[#92A49B]">
                        {d.khatmaSub}
                      </p>
                      <span className="mt-1 inline-block rounded-full border border-white/15 bg-white/5 px-1.5 py-[1px] text-[6px] text-[#E5C67E]">
                        {d.resumeWird}
                      </span>
                    </div>
                    <span className="font-latin flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#D8B467]/60 text-[7.5px] font-bold text-[#F5DFA4]">
                      0.1%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* HeroDayArc Horizontal Timeline */}
            <div className="mt-2.5 border-t border-white/10 pt-2">
              <div className="flex items-center justify-between text-[7px]">
                <span className="font-semibold text-[#C8CED8]">
                  {d.dayArcTitle}
                </span>
                <span className="inline-flex items-center gap-1 text-[#E5C67E]">
                  <Moon className="h-2 w-2" />
                  <span>{d.lastThirdLabel}</span>
                </span>
              </div>

              <div className="relative mt-1.5 flex items-center justify-between px-2">
                <span
                  aria-hidden="true"
                  className="absolute right-3 left-3 top-1 h-[1.5px] bg-gradient-to-r from-[#D8B467] via-[#E0B866] to-[#D8B467]/40"
                />
                {prayerRows.map((p, idx) => (
                  <div
                    key={p.key}
                    className="relative flex flex-col items-center text-center"
                  >
                    <span
                      className={`h-2 w-2 rounded-full border ${
                        idx === prayerRows.length - 1
                          ? "border-[#FBF7EE] bg-[#E0B866] shadow-[0_0_8px_rgba(224,184,102,0.9)]"
                          : "border-[#F5DFA4]/70 bg-[#D8B467]"
                      }`}
                    />
                    <span className="mt-0.5 text-[6.5px] font-semibold text-[#D8E0DC]">
                      {p.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Today Prayers Horizontal 6-Card Row */}
          <div>
            <div className="mb-1 flex items-center justify-between text-[7.5px]">
              <span className="font-bold text-[#F4EFE4]">
                {m.todayPrayersHeading}
              </span>
              <span className="font-latin rounded-full border border-[#2A8772]/45 bg-[#0D211B] px-2 py-[1px] text-[6.5px] font-bold text-[#6EE7B7]">
                {loggedCount} / 5 {m.prayersCountSuffix}
              </span>
            </div>

            <div className="grid grid-cols-6 gap-1">
              {prayerRows.map((p) => {
                const isLogged = Boolean(loggedPrayers[p.key]);
                return (
                  <div
                    key={p.key}
                    className={`flex flex-col items-center justify-between rounded-lg border px-1 py-1.5 text-center ${
                      p.isSunrise
                        ? "border-[#D8B467]/45 bg-[#12201A]"
                        : isLogged
                          ? "border-[#2A8772]/65 bg-[#0F2A22]"
                          : "border-[#D8B467]/20 bg-[#0C1713]"
                    }`}
                  >
                    <span className="text-[7px] font-semibold text-[#9EB0A7]">
                      {p.label}
                    </span>
                    <span className="font-latin mt-0.5 text-[7px] font-bold text-[#F4EFE4] tabular-nums">
                      {p.time}
                    </span>
                    {p.isSunrise ? (
                      <span className="mt-1 w-full rounded-sm bg-[#272213] py-[1px] text-[6px] font-bold text-[#E5C67E]">
                        {m.sunriseBadge}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePrayer(p.key);
                        }}
                        className={`mt-1 flex w-full items-center justify-center gap-0.5 rounded-sm py-[1px] text-[6px] font-bold transition-colors ${
                          isLogged
                            ? "bg-[#10B981]/20 text-[#6EE7B7]"
                            : "bg-[#11241E] text-[#84D8BE] hover:bg-[#16332A]"
                        }`}
                      >
                        {isLogged ? (
                          <Check className="h-2 w-2" />
                        ) : (
                          <Plus className="h-2 w-2" />
                        )}
                        <span>{isLogged ? m.loggedBadge : d.logAction}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5. 4 Quick Shortcuts Pill Strip */}
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { label: m.quickQibla, icon: Compass },
              { label: m.quickMosques, icon: MapPin },
              { label: m.quickLog, icon: Calendar },
              { label: m.quickTasbeeh, icon: RubElHizbMark },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-lg border border-[#D8B467]/20 bg-[#0B1612] px-2 py-1 text-[7.5px] font-semibold text-[#E8ECEA]"
                >
                  <span className="inline-flex items-center gap-1 truncate">
                    <Icon className="h-2.5 w-2.5 shrink-0 text-[#D8B467]" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <ChevronLeft className="h-2.5 w-2.5 shrink-0 text-[#8EA298]" />
                </div>
              );
            })}
          </div>

          {/* 6. Bottom Editorial Row (Completed Azkar + Uthmani Daily Wird) */}
          <div className="grid grid-cols-2 gap-1.5">
            <div className="rounded-lg border-t-2 border-x border-b border-t-[#10B981]/75 border-x-[#D8B467]/20 border-b-[#D8B467]/20 bg-[#0B1914] p-2">
              <div className="flex items-center justify-between text-[7.5px]">
                <span className="inline-flex items-center gap-1 font-bold text-[#6EE7B7]">
                  <Heart className="h-2.5 w-2.5" />
                  <span>{d.eveningAzkarTitle}</span>
                </span>
                <span className="rounded-sm bg-[#102921] px-1.5 py-[1px] text-[6.5px] font-bold text-[#6EE7B7]">
                  {d.azkarNowBadge}
                </span>
              </div>
              <p className="mt-1.5 text-[8px] font-bold text-[#6EE7B7]">
                ✓ {d.azkarCompleted}
              </p>
              <p className="mt-0.5 truncate text-[6.5px] text-[#8EA298]">
                {d.azkarCompletedSub}
              </p>
            </div>

            <div className="rounded-lg border border-[#D8B467]/25 bg-[#0A1511] p-2 text-center">
              <div className="flex items-center justify-between text-[7.5px]">
                <span className="font-bold text-[#E5C67E]">
                  {d.wirdCardTitle}
                </span>
                <span className="rounded-sm border border-[#D8B467]/25 px-1.5 py-[1px] text-[6.5px] text-[#D8B467]">
                  {d.wirdPageTag}
                </span>
              </div>
              <p
                dir="rtl"
                className="font-sacred mt-1.5 text-[10px] leading-relaxed text-[#F4EFE4]"
              >
                اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ
                عَلَيْهِمْ
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
