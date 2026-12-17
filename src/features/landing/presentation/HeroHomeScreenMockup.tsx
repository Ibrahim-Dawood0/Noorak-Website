"use client";

import Image from "next/image";
import {
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  CircleDot,
  CloudSun,
  Compass,
  HandHeart,
  Hourglass,
  Landmark,
  MapPin,
  ScrollText,
  Settings,
  Sun,
  Sunrise,
} from "lucide-react";
import { HomeMessages } from "@/lib/i18n";
import { ManuscriptCorners, RubElHizbMark } from "@/shared/ui/GeometricMotifs";

interface HeroHomeScreenMockupProps {
  brandName: string;
  messages: HomeMessages["hero"]["mockup"];
  dhuhrLogged: boolean;
  onToggleDhuhr: () => void;
  salawatCount: number;
  onIncrementSalawat: () => void;
}

/**
 * Full-height, pixel-faithful interactive replica of the real Noorak
 * Home screen (App Bar, Kaaba Atmospheric Hero Card + Daily Dock, Today's
 * Prayers Cards, 4 Octagonal Quick Actions, and floating MorphingNavBar).
 */
export function HeroHomeScreenMockup({
  brandName,
  messages: m,
  dhuhrLogged,
  onToggleDhuhr,
  salawatCount,
  onIncrementSalawat,
}: HeroHomeScreenMockupProps) {
  const loggedPrayers = dhuhrLogged ? 2 : 1;

  const quickActions = [
    { id: "qibla", label: m.quickQibla, icon: Compass },
    { id: "mosques", label: m.quickMosques, icon: MapPin },
    { id: "log", label: m.quickLog, icon: ScrollText },
    { id: "tasbeeh", label: m.quickTasbeeh, icon: CircleDot },
  ];

  return (
    <div className="flex flex-1 flex-col justify-between bg-[#070E0C] px-3.5 pt-1 pb-2 text-start">
      {/* 1. Real Sanctuary App Bar */}
      <div>
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2">
            <div className="relative h-7 w-7 overflow-hidden rounded-lg border border-[#D8B467]/50 bg-[#0E241E] p-0.5">
              <Image
                src="/images/app_logo.png"
                alt={brandName}
                width={26}
                height={26}
                className="h-full w-full rounded-[6px] object-cover"
              />
            </div>
            <span className="font-sacred text-base font-bold text-[#F4EFE4]">
              {brandName}
            </span>
          </div>
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#D8B467]"
          >
            <Settings className="h-4 w-4" />
          </span>
        </div>

        {/* Hairline with Central Gold Keystone */}
        <div className="relative my-1.5 h-px w-full bg-gradient-to-r from-transparent via-[#D8B467]/35 to-transparent">
          <span
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D8B467] bg-[#070E0C]"
          />
        </div>

        {/* 2. Kaaba Atmospheric Hero Card (Faithful to Real App) */}
        <div className="relative mt-2 overflow-hidden rounded-2xl border border-[#D8B467]/35 bg-gradient-to-br from-[#133A30] via-[#102E26] to-[#0B201A] p-3 shadow-inner">
          <ManuscriptCorners color="rgba(216, 180, 103, 0.45)" />

          {/* Subtle Architectural Dome Lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 -left-8 h-32 w-32 rounded-full border border-[#D8B467]/12"
          />

          {/* Top Meta Row: Location + Occasion vs Hijri + Gregorian */}
          <div className="relative flex items-start justify-between gap-2">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1 rounded-full border border-[#D8B467]/30 bg-[#0A1D18]/75 px-2 py-0.5 text-[9.5px] font-semibold text-[#F2EFE9]">
                <MapPin className="h-2.5 w-2.5 text-[#E0B866]" />
                <span>{m.locationLabel}</span>
                <ChevronDown className="h-2.5 w-2.5 text-[#9BB0A6]" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#D8B467]/30 bg-[#0F2A22]/85 px-2 py-0.5 text-[8.5px] font-bold text-[#E5C67E]">
                  <RubElHizbMark className="h-2 w-2 text-[#E5C67E]" />
                  <span>{m.occasionPill}</span>
                </span>
              </div>
            </div>

            <div className="text-end">
              <div className="inline-flex items-center gap-1 text-[9.5px] font-bold text-[#E5C67E]">
                <span>{m.hijriDate}</span>
                <Calendar className="h-2.5 w-2.5" />
              </div>
              <p className="mt-0.5 text-[8.5px] text-[#9BB0A6]">
                {m.gregorianDate}
              </p>
            </div>
          </div>

          {/* Middle Prayer Row + Countdown Box */}
          <div className="relative mt-2.5 flex items-center justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#2A8772]/45 bg-[#194D3F]/80 px-2 py-0.5 text-[8.5px] font-bold text-[#DDF7EE]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E5C67E]" />
                  <span>{m.nextPrayerLabel}</span>
                </span>
                <span className="text-[8.5px] text-[#B8CBC2]">
                  {m.timeOfDayLabel}
                </span>
              </div>

              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-sacred text-lg font-bold text-[#FBF7EE]">
                  {m.nextPrayerFull}
                </span>
                <span className="font-latin text-sm font-extrabold text-[#F5DFA4]">
                  {m.nextPrayerTime}
                </span>
              </div>
              <p className="text-[8.5px] text-[#9EB3A9]">{m.sunriseMeta}</p>
            </div>

            {/* Countdown Box */}
            <div className="shrink-0 rounded-xl border border-[#D8B467]/35 bg-[#0A1E19]/85 px-2.5 py-2 text-center">
              <div className="flex items-center justify-center gap-1 text-[8.5px] text-[#B8CBC2]">
                <Hourglass className="h-2.5 w-2.5 text-[#E0B866]" />
                <span>{m.countdownPrefix}</span>
              </div>
              <span className="font-latin mt-0.5 block text-[11px] font-extrabold tracking-wide text-[#F5DFA4]">
                {m.nextPrayerCountdown}
              </span>
            </div>
          </div>

          {/* Progress Track with Gold Thumb */}
          <div className="relative mt-2.5">
            <div className="mb-1 flex justify-end text-[8.5px] font-bold text-[#E5C67E]">
              <span>{m.progressLabel}</span>
            </div>
            <div className="relative flex h-1.5 items-center rounded-full bg-black/35">
              <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#C8A151] to-[#F5DFA4]" />
              <span className="h-2.5 w-2.5 -ms-1.5 rounded-full border border-[#D8B467] bg-[#FBF7EE] shadow-[0_0_6px_rgba(245,223,164,0.8)]" />
            </div>
          </div>

          {/* 3-Column Daily Worship Dock (With Live +1 Salawat!) */}
          <div className="relative mt-3 grid grid-cols-3 divide-x divide-x-reverse divide-[#D8B467]/20 rounded-xl border border-[#D8B467]/25 bg-[#091A16]/75 py-2 text-center">
            <div className="px-1">
              <span className="block text-[8px] text-[#A8BCB3]">
                {m.dockPrayers}
              </span>
              <span className="font-latin mt-0.5 block text-[11px] font-extrabold text-[#FBF7EE]">
                {loggedPrayers} / 5
              </span>
            </div>

            <div className="px-1">
              <span className="block text-[8px] text-[#E5C67E]">
                {m.dockSalawat}
              </span>
              <div className="mt-0.5 flex items-center justify-center gap-1">
                <span className="font-latin text-[11px] font-extrabold text-[#F5DFA4]">
                  {salawatCount}
                </span>
                <button
                  type="button"
                  onClick={onIncrementSalawat}
                  aria-label={`${m.dockSalawat} +1`}
                  className="font-latin rounded-md border border-[#D8B467]/50 bg-[#D8B467]/20 px-1.5 py-0.5 text-[8.5px] font-extrabold text-[#F5DFA4] transition-transform hover:bg-[#D8B467]/35 active:scale-90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D8B467]"
                >
                  +1
                </button>
              </div>
            </div>

            <div className="px-1">
              <span className="block text-[8px] text-[#A8BCB3]">
                {m.dockWird}
              </span>
              <span className="mt-0.5 block text-[10.5px] font-bold text-[#FBF7EE]">
                {m.dockWirdValue}
              </span>
            </div>
          </div>
        </div>

        {/* 3. Today's Prayers Section Header */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <RubElHizbMark className="h-3 w-3 text-[#D8B467]" />
            <span className="text-xs font-bold text-[#F4EFE4]">
              {m.todayPrayersHeading}
            </span>
          </div>
          <span className="rounded-full border border-[#2A8772]/45 bg-[#0D211B] px-2.5 py-0.5 text-[9px] font-bold text-[#8FE3C4]">
            {loggedPrayers} / 5 {m.prayersCountSuffix}
          </span>
        </div>

        {/* 3 Tall Prayer Cards (Matching Real App Horizontal Deck) */}
        <div className="mt-2 grid grid-cols-3 gap-2">
          {/* Sunrise Card */}
          <div className="flex flex-col items-center rounded-2xl border border-white/10 bg-[#0D1614] px-2 py-2.5 text-center">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.04] text-[#D8B467]">
              <Sunrise className="h-3.5 w-3.5" />
            </span>
            <span className="mt-1.5 text-[10px] font-bold text-[#B8C7C0]">
              {m.prayers.sunrise}
            </span>
            <span className="font-latin mt-0.5 text-[10px] font-semibold text-[#92A49B]">
              06:37
            </span>
            <span className="mt-2 w-full rounded-full border border-[#D8B467]/20 bg-[#15211D] py-0.5 text-[8.5px] font-semibold text-[#D8B467]">
              {m.sunriseBadge}
            </span>
          </div>

          {/* Active Next Prayer Card (Dhuhr — Interactive Toggle!) */}
          <button
            type="button"
            onClick={onToggleDhuhr}
            className={`relative flex flex-col items-center overflow-hidden rounded-2xl border px-2 py-2.5 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
              dhuhrLogged
                ? "border-[#10B981]/65 bg-gradient-to-b from-[#14473A] to-[#0D2B23]"
                : "border-[#E5C67E]/60 bg-gradient-to-b from-[#1D5E4E] to-[#123A30]"
            }`}
          >
            {/* Signature Top Gold Highlight Bar */}
            <span
              aria-hidden="true"
              className="absolute inset-x-4 top-0 h-[2.5px] rounded-b-full bg-gradient-to-r from-[#C8A151] via-[#F6E2A8] to-[#C8A151]"
            />
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-white/12 text-[#F5DFA4]">
              {dhuhrLogged ? (
                <Check className="h-3.5 w-3.5 text-[#6EE7B7]" />
              ) : (
                <Sun className="h-3.5 w-3.5" />
              )}
            </span>
            <span className="mt-1.5 text-[10.5px] font-bold text-[#FBF7EE]">
              {m.prayers.dhuhr}
            </span>
            <span className="font-latin mt-0.5 text-[10px] font-extrabold text-[#F5DFA4]">
              11:45
            </span>
            <span
              className={`mt-2 w-full rounded-full border py-0.5 text-[8.5px] font-bold ${
                dhuhrLogged
                  ? "border-[#10B981]/50 bg-[#10B981]/25 text-[#A7F3D0]"
                  : "border-white/20 bg-white/12 text-[#FBF7EE]"
              }`}
            >
              {dhuhrLogged ? m.loggedBadge : `● ${m.nextBadge}`}
            </span>
          </button>

          {/* Upcoming Asr Card */}
          <div className="flex flex-col items-center rounded-2xl border border-white/10 bg-[#0D1614] px-2 py-2.5 text-center">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.04] text-[#D8B467]">
              <CloudSun className="h-3.5 w-3.5" />
            </span>
            <span className="mt-1.5 text-[10px] font-bold text-[#B8C7C0]">
              {m.prayers.asr}
            </span>
            <span className="font-latin mt-0.5 text-[10px] font-semibold text-[#92A49B]">
              02:32
            </span>
            <span className="mt-2 w-full rounded-full border border-white/10 bg-white/[0.04] py-0.5 text-[8.5px] font-semibold text-[#8EA298]">
              {m.upcomingBadge}
            </span>
          </div>
        </div>

        {/* 4. Four Octagonal Quick Actions (Exact Classic Style) */}
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {quickActions.map((qa) => {
            const Icon = qa.icon;
            return (
              <div
                key={qa.id}
                className="flex flex-col items-center rounded-2xl border border-white/10 bg-[#0D1714] px-1 py-2.5 text-center"
              >
                <div className="relative flex h-8 w-8 items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0.5 rotate-45 rounded-md border border-[#D8B467]/35 bg-[#132520]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0.5 rounded-md border border-[#D8B467]/25"
                  />
                  <Icon className="relative h-3.5 w-3.5 text-[#E5C67E]" />
                </div>
                <span className="mt-1.5 text-[9px] font-semibold text-[#C8D4CE]">
                  {qa.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Floating Sanctuary MorphingNavBar */}
      <div className="mt-3 flex items-center justify-between rounded-full border border-[#D8B467]/30 bg-[#0B1714]/95 px-2.5 py-1.5 shadow-lg">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B467]/45 bg-gradient-to-b from-[#1E5D4E] to-[#123D33] px-3 py-1.5 text-[10px] font-bold text-[#F5DFA4]">
          <Landmark className="h-3.5 w-3.5 text-[#F5DFA4]" />
          <span>{m.navHome}</span>
        </div>
        <BookOpen className="h-4 w-4 text-[#7F948A]" />
        <HandHeart className="h-4 w-4 text-[#7F948A]" />
        <RubElHizbMark className="me-1.5 h-4 w-4 text-[#7F948A]" />
      </div>
    </div>
  );
}
