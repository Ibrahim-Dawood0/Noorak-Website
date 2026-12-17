import type { ReactNode } from "react";

interface SanctuaryPhoneFrameProps {
  children: ReactNode;
  screenClassName?: string;
}

/**
 * Clean flagship smartphone hardware bezel crafted with realistic proportions,
 * slim matte titanium-emerald chassis, side keys, minimal status bar, and
 * gesture home indicator — zero overlapping stickers or clutter.
 */
export function SanctuaryPhoneFrame({
  children,
  screenClassName = "bg-[#060E0B]",
}: SanctuaryPhoneFrameProps) {
  return (
    <div className="relative w-full">
      {/* Subtle Architectural Glow Behind Hardware */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[56px] bg-gradient-to-b from-[#1B5E4F]/22 via-[#D8B467]/8 to-transparent blur-2xl"
      />

      {/* Side Hardware Buttons (Volume Rocker + Power Key) */}
      <span
        aria-hidden="true"
        className="absolute -left-[2.5px] top-28 h-10 w-[3px] rounded-l-sm bg-gradient-to-b from-[#3A4D45] via-[#24322C] to-[#1A2621]"
      />
      <span
        aria-hidden="true"
        className="absolute -left-[2.5px] top-42 h-10 w-[3px] rounded-l-sm bg-gradient-to-b from-[#3A4D45] via-[#24322C] to-[#1A2621]"
      />
      <span
        aria-hidden="true"
        className="absolute -right-[2.5px] top-34 h-14 w-[3px] rounded-r-sm bg-gradient-to-b from-[#44594F] via-[#283831] to-[#1A2621]"
      />

      {/* Outer Titanium-Obsidian Metallic Chassis */}
      <div className="relative rounded-[44px] bg-gradient-to-b from-[#384B42] via-[#1C2823] to-[#27362F] p-[2px] shadow-[0_32px_80px_-18px_rgba(0,0,0,0.85),0_0_0_1px_rgba(216,180,103,0.16)] sm:rounded-[46px]">
        {/* Inner Matte Black Glass Bezel */}
        <div className="rounded-[42px] bg-[#040706] p-[7px] sm:rounded-[44px] sm:p-[8px]">
          {/* Active Full-Height Display */}
          <div
            className={`relative flex min-h-[556px] flex-col overflow-hidden rounded-[35px] border border-white/[0.06] text-white sm:min-h-[590px] xl:min-h-[608px] 2xl:min-h-[626px] ${screenClassName}`}
          >
            {/* Clean Minimal Android Status Bar + Punch-Hole Camera */}
            <div
              dir="ltr"
              className="relative z-20 flex items-center justify-between px-5 pt-2.5 pb-1.5 text-[10px] font-semibold tracking-tight text-[#E5ECE8]/90"
            >
              <span className="font-latin">10:28</span>

              {/* Subtle Centered Punch-Hole Camera */}
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-full border border-white/10 bg-[#020403] shadow-inner"
              />

              {/* Clean Signal, Wi-Fi & Battery Cluster */}
              <div className="flex items-center gap-1.5">
                <svg
                  aria-hidden="true"
                  className="h-2.5 w-3.5 text-[#E5ECE8]/85"
                  viewBox="0 0 16 12"
                  fill="currentColor"
                >
                  <rect x="0" y="8" width="2.5" height="4" rx="0.8" />
                  <rect x="4" y="5.5" width="2.5" height="6.5" rx="0.8" />
                  <rect x="8" y="3" width="2.5" height="9" rx="0.8" />
                  <rect x="12" y="0.5" width="2.5" height="11.5" rx="0.8" />
                </svg>
                <div className="flex items-center gap-0.5">
                  <div className="h-2.5 w-5 rounded-[3px] border border-white/55 p-[1.5px]">
                    <div className="h-full w-[82%] rounded-[1.5px] bg-[#E5ECE8]" />
                  </div>
                  <span className="h-1 w-[1.5px] rounded-r-xs bg-white/55" />
                </div>
              </div>
            </div>

            {/* Screen Body */}
            <div className="relative flex flex-1 flex-col">{children}</div>

            {/* Bottom System Gesture Pill */}
            <div className="relative z-20 flex justify-center pt-1.5 pb-2">
              <span
                aria-hidden="true"
                className="h-1 w-24 rounded-full bg-white/25"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
