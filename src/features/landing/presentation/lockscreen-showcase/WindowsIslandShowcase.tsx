"use client";

import Image from "next/image";
import { Monitor, Volume2 } from "lucide-react";
import type { HomeMessages, Locale } from "@/lib/i18n";
import { ManuscriptCorners } from "@/shared/ui/GeometricMotifs";
import { SanctuaryIslandInteractive } from "../SanctuaryIslandInteractive";

interface WindowsIslandShowcaseProps {
  locale: Locale;
  t: HomeMessages["spotlight"];
  desktopMockup: HomeMessages["hero"]["desktopMockup"];
  mockup: HomeMessages["hero"]["mockup"];
}

export function WindowsIslandShowcase({
  locale,
  t,
  desktopMockup,
  mockup,
}: WindowsIslandShowcaseProps) {
  const isAr = locale === "ar";

  return (
    <div
      key="stage-island"
      className="animate-sanctuary-stage relative mx-auto w-full max-w-[490px] overflow-hidden rounded-2xl border border-[#D8B467]/45 bg-[#050C09]/95 shadow-[0_24px_60px_rgba(0,0,0,0.72)]"
    >
      <ManuscriptCorners color="rgba(224, 184, 102, 0.45)" />

      {/* Desktop Environment Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8B467]/15 bg-[#07110E] px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#F5DFA4]">
          <Monitor className="h-3.5 w-3.5 text-[#E0B866]" />
          <span>{t.islandStageTitle}</span>
        </div>
        <span className="font-latin rounded-sm border border-[#2A8772]/45 bg-[#0D211B] px-2 py-0.5 text-[10px] font-semibold text-[#8CD9C3]">
          {desktopMockup.trayLabel}
        </span>
      </div>

      {/* Simulated Windows Workspace Horizon (Dynamic Island Floating Over Work Window) */}
      <div className="relative p-4 sm:p-5">
        {/* Muted Background Work App Hint to visually prove WS_EX_NOACTIVATE */}
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto mb-2 w-full rounded-xl border border-white/6 bg-[#071410]/45 px-3 py-2 opacity-60"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D8B467]/40" />
              <span className="h-1.5 w-10 rounded-full bg-white/15" />
            </div>
            <span className="h-1.5 w-16 rounded-full bg-white/10" />
          </div>
        </div>

        {/* Floating Sanctuary Deck v3 */}
        <SanctuaryIslandInteractive
          locale={locale}
          prayers={mockup.prayers}
          checkinDoneBtn={mockup.checkinDoneBtn}
          desktop={desktopMockup}
          defaultMode="deck"
          variant="showcase"
          showModeToolbar
        />

        {/* Keycap Footnotes */}
        <div className="mt-4 rounded-xl border border-[#D8B467]/20 bg-[#081410]/90 p-3 text-center">
          <p className="text-[11px] leading-relaxed text-[#CBD5CE]">
            {t.islandStageSub}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
            {t.islandShortcuts.map((shortcut) => (
              <span
                key={shortcut}
                className="rounded-sm border border-[#D8B467]/25 bg-[#060E0B] px-2 py-0.5 text-[10px] font-semibold text-[#E5C67E]"
              >
                {shortcut}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Mini Windows 11 Taskbar & System Tray Anchor */}
      <div className="flex items-center justify-between border-t border-[#D8B467]/20 bg-[#040A08] px-3.5 py-2 text-[10px]">
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="grid h-4 w-4 grid-cols-2 gap-[1.5px] rounded-sm border border-white/15 bg-white/5 p-[2.5px]"
          >
            <span className="bg-[#D8B467]/70" />
            <span className="bg-[#D8B467]/50" />
            <span className="bg-[#D8B467]/50" />
            <span className="bg-[#D8B467]/70" />
          </span>
          <span className="h-1.5 w-6 rounded-sm bg-white/15" />
          <span className="h-1.5 w-4 rounded-sm bg-white/10" />
        </div>

        {/* System Tray Right/End Cluster featuring Noorak Tray Icon */}
        <div className="flex items-center gap-2 rounded-sm border border-[#D8B467]/30 bg-[#0A1813] px-2.5 py-1">
          <div className="relative flex items-center gap-1.5">
            <Image
              src="/images/app_logo.png"
              alt={isAr ? "أيقونة نُورَك في صينية النظام" : "Noorak tray icon"}
              width={14}
              height={14}
              className="rounded-sm object-contain"
            />
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#10B981]"
            />
            <span className="font-semibold text-[#F5DFA4]">
              {isAr ? "صينية النظام" : "System Tray"}
            </span>
          </div>
          <span className="h-3 w-px bg-[#D8B467]/20" />
          <Volume2 className="h-3 w-3 text-[#8EA298]" />
          <span className="font-latin font-bold text-[#DCE5E0] tabular-nums">
            19:03
          </span>
        </div>
      </div>
    </div>
  );
}
