"use client";

import { useState } from "react";
import {
  ArrowLeftRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Sun,
} from "lucide-react";
import { HomeMessages, Locale } from "@/lib/i18n";
import { ManuscriptCorners, RubElHizbMark } from "@/shared/ui/GeometricMotifs";

export type SanctuaryIslandMode = "deck" | "pill" | "orb";

const TASBEEH_FORMULAS = [
  "سبحان الله",
  "الحمد لله",
  "الله أكبر",
  "لا إله إلا الله",
] as const;

interface SanctuaryIslandInteractiveProps {
  locale: Locale;
  prayers: HomeMessages["hero"]["mockup"]["prayers"];
  checkinDoneBtn: string;
  desktop: HomeMessages["hero"]["desktopMockup"];
  defaultMode?: SanctuaryIslandMode;
  variant?: "compact" | "showcase";
  showModeToolbar?: boolean;
}

/**
 * Reusable Win32/Direct2D Sanctuary Deck v3 interactive Dynamic Island simulator.
 * Supports 3 hardware states (Always Open Deck, Slim Countdown Pill, Mini Rub el-Hizb Orb)
 * across both the compact Hero mockup and the enlarged Lockscreen showcase stage.
 */
export function SanctuaryIslandInteractive({
  locale,
  prayers,
  checkinDoneBtn,
  desktop: d,
  defaultMode = "pill",
  variant = "compact",
  showModeToolbar = false,
}: SanctuaryIslandInteractiveProps) {
  const [islandMode, setIslandMode] = useState<SanctuaryIslandMode>(defaultMode);
  const [streamIdx, setStreamIdx] = useState(0);
  const [tasbeehCount, setTasbeehCount] = useState(0);
  const [formulaIdx, setFormulaIdx] = useState(0);
  const [prayedIshaUrgent, setPrayedIshaUrgent] = useState(false);
  const [wirdDone, setWirdDone] = useState(false);

  const isAr = locale === "ar";
  const isShowcase = variant === "showcase";
  const currentStream = d.streamItems[streamIdx] ?? d.streamItems[0];
  const isTasbeehSlide = streamIdx === 1;

  const handleCycleStream = (dir: 1 | -1) => {
    setStreamIdx((prev) => {
      const len = d.streamItems.length;
      return (prev + dir + len) % len;
    });
  };

  return (
    <div className="flex w-full flex-col items-center">
      {showModeToolbar && (
        <div className="mb-4 flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[#D8B467]/25 bg-[#081511]/90 p-1">
          {(
            [
              { id: "deck", label: d.islandModeDeck },
              { id: "pill", label: d.islandModePill },
              { id: "orb", label: d.islandModeOrb },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setIslandMode(opt.id)}
              className={`min-h-8 rounded-lg px-3 py-1 text-[11px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                islandMode === opt.id
                  ? "bg-gradient-to-b from-[#E5C67E] to-[#C8A151] text-[#07141A]"
                  : "text-[#D7DED9] hover:text-[#F5DFA4]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {islandMode === "orb" ? (
        <div
          className={`flex items-center justify-center gap-2.5 ${
            isShowcase ? "py-3" : "py-0.5"
          }`}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIslandMode("pill");
            }}
            aria-label={d.islandName}
            className={`flex items-center justify-center rounded-full border border-[#D8B467]/70 bg-gradient-to-b from-[#133329] to-[#081A14] shadow-[0_6px_18px_rgba(0,0,0,0.65)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
              isShowcase ? "h-12 w-12" : "h-8 w-8"
            }`}
          >
            <RubElHizbMark
              className={`text-[#F5DFA4] ${isShowcase ? "h-6 w-6" : "h-4 w-4"}`}
            />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIslandMode("deck");
            }}
            className={`rounded-full border border-[#D8B467]/35 bg-[#08120E] font-bold text-[#E5C67E] hover:border-[#D8B467]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
              isShowcase ? "px-3 py-1 text-[11px]" : "px-2 py-0.5 text-[8.5px]"
            }`}
          >
            {d.islandModeDeck}
          </button>
        </div>
      ) : (
        <div
          className={`relative w-full overflow-hidden border border-[#D8B467]/50 bg-gradient-to-b from-[#0E261E] via-[#0B1E18] to-[#081511] shadow-[0_10px_28px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(245,223,164,0.16)] transition-all duration-300 ${
            islandMode === "pill"
              ? isShowcase
                ? "max-w-[330px] rounded-full px-3 py-1.5"
                : "max-w-[260px] rounded-full px-2 py-0.5"
              : isShowcase
                ? "max-w-[460px] rounded-2xl p-3.5"
                : "max-w-[330px] rounded-2xl p-2"
          }`}
        >
          {/* Compact Header Strip */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIslandMode("orb");
              }}
              aria-label={d.islandModeOrb}
              title={d.islandModeOrb}
              className={`flex shrink-0 items-center justify-center rounded-md text-[#E0B866] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                isShowcase ? "h-7 w-7" : "h-5 w-5"
              }`}
            >
              <RubElHizbMark className={isShowcase ? "h-4 w-4" : "h-3.5 w-3.5"} />
            </button>

            <div className="flex items-center gap-2">
              <span
                className={`font-bold text-[#F7F3EA] ${
                  isShowcase ? "text-xs" : "text-[9.5px]"
                }`}
              >
                {prayers.fajr} • {isAr ? "05:09 ص" : "05:09 AM"}
              </span>
              <span
                className={`font-latin rounded-full border border-[#D8B467]/45 bg-[#05100C] font-extrabold text-[#F5DFA4] tabular-nums ${
                  isShowcase
                    ? "px-2.5 py-0.5 text-[11px]"
                    : "px-2 py-[1px] text-[9px]"
                }`}
              >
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
                className={`flex items-center justify-center rounded-full border border-[#D8B467]/35 bg-[#0A1A14] text-[#D8B467] hover:border-[#D8B467]/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                  isShowcase ? "h-6 w-6" : "h-5 w-5"
                }`}
              >
                {islandMode === "deck" ? (
                  <ChevronUp className={isShowcase ? "h-3.5 w-3.5" : "h-2.5 w-2.5"} />
                ) : (
                  <ChevronDown className={isShowcase ? "h-3.5 w-3.5" : "h-2.5 w-2.5"} />
                )}
              </button>
              <span
                className={`flex items-center justify-center rounded-full border border-[#D8B467]/35 bg-[#0A1A14] text-[#E0B866] ${
                  isShowcase ? "h-6 w-6" : "h-5 w-5"
                }`}
              >
                <Sun className={isShowcase ? "h-3.5 w-3.5" : "h-2.5 w-2.5"} />
              </span>
            </div>
          </div>

          <div
            className={`relative h-[1px] w-full bg-[#D8B467]/20 ${
              isShowcase ? "mt-2" : "mt-1"
            }`}
          >
            <span className="absolute inset-y-0 start-0 w-4 rounded-full bg-[#F5DFA4]" />
          </div>

          {islandMode === "deck" && (
            <div className={isShowcase ? "mt-2.5 space-y-2.5" : "mt-1.5 space-y-1.5"}>
              {streamIdx === 0 && (
                <div
                  className={`flex items-center justify-between gap-2 rounded-full border border-[#D8B467]/30 bg-[#071611] ${
                    isShowcase ? "px-3 py-1" : "px-2 py-0.5"
                  }`}
                >
                  <span
                    className={`font-bold text-[#E5C67E] ${
                      isShowcase ? "text-[11px]" : "text-[8.5px]"
                    }`}
                  >
                    {d.urgentCheckinText}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPrayedIshaUrgent((v) => !v);
                    }}
                    className={`inline-flex items-center gap-1 rounded-full border font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                      isShowcase ? "px-2.5 py-0.5 text-[10px]" : "px-2 py-[1px] text-[8px]"
                    } ${
                      prayedIshaUrgent
                        ? "border-[#10B981] bg-[#165947] text-[#FBF7EE]"
                        : "border-[#2A8772] bg-[#144437] text-[#D7F5EB] hover:bg-[#195646]"
                    }`}
                  >
                    <Check className={isShowcase ? "h-3 w-3" : "h-2 w-2"} />
                    <span>{checkinDoneBtn}</span>
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-bold text-[#E0B866] ${
                    isShowcase ? "text-[11px]" : "text-[9px]"
                  }`}
                >
                  {currentStream.tag}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCycleStream(-1);
                    }}
                    aria-label="Previous"
                    className={`flex items-center justify-center rounded-full border border-[#D8B467]/35 bg-[#081511] text-[#D8B467] hover:border-[#D8B467] ${
                      isShowcase ? "h-5 w-5" : "h-4 w-4"
                    }`}
                  >
                    {isAr ? (
                      <ChevronRight className={isShowcase ? "h-3 w-3" : "h-2.5 w-2.5"} />
                    ) : (
                      <ChevronLeft className={isShowcase ? "h-3 w-3" : "h-2.5 w-2.5"} />
                    )}
                  </button>

                  <div className="flex items-center gap-1">
                    {d.streamItems.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Slide ${idx + 1}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setStreamIdx(idx);
                        }}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === streamIdx
                            ? isShowcase
                              ? "w-4 bg-[#E0B866]"
                              : "w-3 bg-[#E0B866]"
                            : "w-1.5 bg-[#D8B467]/35 hover:bg-[#D8B467]/60"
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
                    className={`flex items-center justify-center rounded-full border border-[#D8B467]/35 bg-[#081511] text-[#D8B467] hover:border-[#D8B467] ${
                      isShowcase ? "h-5 w-5" : "h-4 w-4"
                    }`}
                  >
                    {isAr ? (
                      <ChevronLeft className={isShowcase ? "h-3 w-3" : "h-2.5 w-2.5"} />
                    ) : (
                      <ChevronRight className={isShowcase ? "h-3 w-3" : "h-2.5 w-2.5"} />
                    )}
                  </button>
                </div>
              </div>

              <div
                className={`relative rounded-xl border border-[#D8B467]/30 bg-[#06130F]/90 ${
                  isShowcase ? "px-4 py-3" : "px-2.5 py-1.5"
                }`}
              >
                <ManuscriptCorners color="rgba(216, 180, 103, 0.35)" />

                {isTasbeehSlide ? (
                  <div className="text-start">
                    <p
                      className={`font-sacred font-bold text-[#FBF7EE] ${
                        isShowcase ? "text-base" : "text-xs"
                      }`}
                    >
                      {TASBEEH_FORMULAS[formulaIdx]}
                    </p>
                    <div
                      className={`mt-1.5 flex items-center justify-between font-bold text-[#E5C67E] ${
                        isShowcase ? "text-[11px]" : "text-[8.5px]"
                      }`}
                    >
                      <span className="font-latin tabular-nums">
                        {tasbeehCount} / 33
                      </span>
                    </div>
                    <div className="mt-1.5 h-[2px] w-full overflow-hidden rounded-full bg-[#D8B467]/15">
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
                    className={`font-sacred text-center leading-[1.8] text-[#FBF7EE] ${
                      isShowcase ? "text-sm sm:text-base" : "text-[10px]"
                    }`}
                  >
                    {currentStream.text}
                  </p>
                )}
              </div>

              {isTasbeehSlide ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTasbeehCount((c) => c + 1);
                    }}
                    className={`flex items-center justify-center gap-1 rounded-full border border-[#2A8772] bg-[#164A3D] font-bold text-[#FBF7EE] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                      isShowcase ? "py-1.5 text-xs" : "py-0.5 text-[8.5px]"
                    }`}
                  >
                    <span>{d.tasbeehPlusAction}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFormulaIdx((i) => (i + 1) % TASBEEH_FORMULAS.length);
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-full border border-[#D8B467]/30 bg-[#081511] font-bold text-[#E8ECEA] hover:border-[#D8B467]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                      isShowcase ? "py-1.5 text-xs" : "py-0.5 text-[8.5px]"
                    }`}
                  >
                    <ArrowLeftRight
                      className={`text-[#D8B467] ${isShowcase ? "h-3.5 w-3.5" : "h-2.5 w-2.5"}`}
                    />
                    <span>{d.switchFormulaLabel}</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setWirdDone((v) => !v);
                    }}
                    className={`flex flex-1 items-center justify-center gap-1 rounded-full border font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                      isShowcase ? "py-1.5 text-[11px]" : "py-0.5 text-[8.5px]"
                    } ${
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

                  <span
                    className={`flex flex-1 items-center justify-center rounded-full border border-[#D8B467]/30 bg-[#081511] font-bold text-[#E8ECEA] ${
                      isShowcase ? "py-1.5 text-[11px]" : "py-0.5 text-[8.5px]"
                    }`}
                  >
                    {d.openAppLabel}
                  </span>

                  <div
                    className={`flex items-center gap-1 rounded-full border border-[#D8B467]/25 bg-[#07130F] font-latin font-bold text-[#E5C67E] ${
                      isShowcase ? "px-2.5 py-1 text-[10px]" : "px-1.5 py-0.5 text-[8px]"
                    }`}
                  >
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
  );
}
