"use client";

import Image from "next/image";
import { useState } from "react";
import { BellRing, Check, RotateCcw, Volume2 } from "lucide-react";
import { appScreenshots } from "@/config/screenshots";
import { POST_ADHAN_DUAA } from "@/data/islamic-data";
import { HomeMessages } from "@/lib/i18n";
import { BreathingRosette, RubElHizbMark } from "@/shared/ui/GeometricMotifs";
import { HeroHomeScreenMockup } from "./HeroHomeScreenMockup";
import { SanctuaryPhoneFrame } from "@/shared/ui/SanctuaryPhoneFrame";

type HeroScene = "home" | "checkin" | "lockscreen";
type CheckinDemoState = "pending" | "logged" | "snoozed";

interface HeroInteractivePhoneProps {
  brandName: string;
  messages: HomeMessages["hero"]["mockup"];
  lockscreenAlt: string;
}

export function HeroInteractivePhone({
  brandName,
  messages: m,
  lockscreenAlt,
}: HeroInteractivePhoneProps) {
  const [scene, setScene] = useState<HeroScene>("home");
  const [checkinState, setCheckinState] =
    useState<CheckinDemoState>("pending");
  const [salawatCount, setSalawatCount] = useState(6);

  const dhuhrLogged = checkinState === "logged";
  const loggedCount = dhuhrLogged ? 2 : 1;

  const sceneTabs: Array<{ id: HeroScene; label: string }> = [
    { id: "home", label: m.sceneHome },
    { id: "checkin", label: m.sceneCheckin },
    { id: "lockscreen", label: m.sceneLockscreen },
  ];

  const screenBg =
    scene === "lockscreen"
      ? "bg-gradient-to-b from-[#07141A] via-[#0D2530] to-[#154050]"
      : scene === "checkin"
        ? "bg-gradient-to-b from-[#06110E] via-[#0A1E19] to-[#07100D]"
        : "bg-[#070E0C]";

  return (
    <div className="mx-auto flex w-full max-w-[322px] flex-col items-center sm:max-w-[336px]">
      {/* Full-Height Luxury Smartphone Bezel */}
      <SanctuaryPhoneFrame screenClassName={screenBg}>
        {/* Scene 1: Pixel-Faithful Real Home Screen */}
        {scene === "home" && (
          <HeroHomeScreenMockup
            brandName={brandName}
            messages={m}
            dhuhrLogged={dhuhrLogged}
            onToggleDhuhr={() =>
              setCheckinState((prev) =>
                prev === "logged" ? "pending" : "logged"
              )
            }
            salawatCount={salawatCount}
            onIncrementSalawat={() => setSalawatCount((c) => c + 1)}
          />
        )}

        {/* Scene 2: Authentic Full-Height Lockscreen Notification Check-In */}
        {scene === "checkin" && (
          <div className="flex flex-1 flex-col justify-between px-4 pt-8 pb-5 text-start">
            {/* Lockscreen Clock Header */}
            <div className="text-center">
              <p className="font-latin text-5xl font-light tracking-tight text-[#FBF7EE]">
                12:15
              </p>
              <p className="mt-1.5 text-xs font-semibold text-[#E0B866]">
                {m.hijriDate} • {m.gregorianDate}
              </p>
            </div>

            {/* Elevated Sanctuary Android Notification Card */}
            <div className="my-6 overflow-hidden rounded-2xl border border-[#D8B467]/40 bg-[#0D1E19]/95 shadow-xl">
              <div className="p-4">
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 overflow-hidden rounded-md border border-[#D8B467]/50 bg-[#12382F] p-0.5">
                      <Image
                        src="/images/app_logo.png"
                        alt={brandName}
                        width={18}
                        height={18}
                        className="h-full w-full rounded-[3px] object-cover"
                      />
                    </div>
                    <span className="font-bold text-[#F4EFE4]">
                      {brandName}
                    </span>
                    <span className="text-[#92A49B]">• {m.checkinBadge}</span>
                  </div>
                  <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#E0B866]" />
                </div>

                <p className="mt-3 text-sm font-bold text-[#FBF7EE]">
                  {m.checkinTitle}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#A3B6AD]">
                  {m.checkinBody}
                </p>
              </div>

              {checkinState === "pending" ? (
                <div className="grid grid-cols-2 divide-x divide-x-reverse divide-[#D8B467]/20 border-t border-[#D8B467]/20 bg-[#091512]">
                  <button
                    type="button"
                    onClick={() => setCheckinState("logged")}
                    className="min-h-11 px-2 py-2.5 text-xs font-bold text-[#6EE7B7] transition-colors hover:bg-[#10B981]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                  >
                    {m.checkinDoneBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckinState("snoozed")}
                    className="min-h-11 px-2 py-2.5 text-[11px] font-bold text-[#E5C67E] transition-colors hover:bg-[#D8B467]/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                  >
                    {m.checkinSnoozeBtn}
                  </button>
                </div>
              ) : (
                <div className="border-t border-[#D8B467]/20 bg-[#091512] px-4 py-3">
                  <div
                    className={`flex items-center gap-2 text-xs font-semibold ${
                      checkinState === "logged"
                        ? "text-[#6EE7B7]"
                        : "text-[#F5DFA4]"
                    }`}
                  >
                    {checkinState === "logged" ? (
                      <Check className="h-4 w-4 shrink-0" />
                    ) : (
                      <BellRing className="h-4 w-4 shrink-0" />
                    )}
                    <span>
                      {checkinState === "logged"
                        ? m.checkinLoggedState
                        : m.checkinSnoozedState}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckinState("pending")}
                    className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#92A49B] hover:text-[#E5C67E]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>{m.checkinReset}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Synced Worship Progress Card at Bottom */}
            <div className="rounded-2xl border border-[#D8B467]/25 bg-[#0A1814]/90 p-3.5">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="text-[#9DB0A7]">{m.checkinProgressLabel}</span>
                <span className="font-latin font-bold text-[#E5C67E]">
                  {loggedCount} / 5
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-5 gap-1.5">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <div
                    key={idx}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx < loggedCount ? "bg-[#10B981]" : "bg-white/15"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Scene 3: Full-Height Native Lockscreen Adhan */}
        {scene === "lockscreen" && (
          <div className="flex flex-1 flex-col justify-between px-4 pt-5 pb-4 text-center">
            {appScreenshots.heroLockscreen ? (
              <Image
                src={appScreenshots.heroLockscreen}
                alt={lockscreenAlt}
                width={320}
                height={640}
                priority
                className="h-auto w-full rounded-2xl object-cover"
              />
            ) : (
              <>
                <div className="flex flex-col items-center">
                  <span className="rounded-full border border-[#E0B866]/35 bg-white/10 px-3.5 py-1 text-[10.5px] font-semibold text-[#FBF7EE]">
                    {m.fajrStatus}
                  </span>

                  <div className="my-2 scale-90">
                    <BreathingRosette isPlaying />
                  </div>

                  <p className="font-sacred text-2xl font-bold text-[#FBF7EE]">
                    {m.fajrTitle}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#E0B866]">
                    {m.muezzinName}
                  </p>
                </div>

                <div className="my-3 w-full rounded-2xl border border-[#E0B866]/30 bg-black/25 p-3.5 text-center">
                  <p
                    dir="rtl"
                    className="font-sacred text-xs leading-[1.95] text-[#FBF7EE]/95"
                  >
                    {POST_ADHAN_DUAA}
                  </p>
                </div>

                <div className="w-full space-y-2">
                  <div className="w-full rounded-full bg-[#B91C1C] py-2.5 text-xs font-bold text-white shadow-md">
                    {m.stopAdhan}
                  </div>
                  <div className="grid w-full grid-cols-2 gap-2 text-[10.5px] font-semibold text-white/90">
                    <span className="rounded-full border border-white/15 bg-white/5 py-2">
                      {m.qiblaBtn}
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/5 py-2">
                      {m.openAppBtn}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </SanctuaryPhoneFrame>

      {/* Subtle Scene Switcher Docked Neatly Beneath Phone */}
      <div
        role="tablist"
        aria-label={m.nativeBadge}
        onClick={(e) => e.stopPropagation()}
        className="mt-2.5 inline-flex w-full max-w-[290px] items-center rounded-full border border-[#D8B467]/25 bg-[#0A1511]/95 p-0.5 shadow-sm"
      >
        {sceneTabs.map((tab) => {
          const active = scene === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setScene(tab.id)}
              className={`inline-flex min-h-8 flex-1 items-center justify-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                active
                  ? "bg-gradient-to-b from-[#216E5C] to-[#13473B] text-[#F5DFA4]"
                  : "text-[#92A49B] hover:text-[#E5C67E]"
              }`}
            >
              {active && <RubElHizbMark className="h-2 w-2 shrink-0" />}
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
