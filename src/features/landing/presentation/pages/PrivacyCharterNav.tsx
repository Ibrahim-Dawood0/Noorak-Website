"use client";

import { useEffect, useState } from "react";
import { Laptop, Lock, Smartphone } from "lucide-react";
import { RubElHizbMark } from "@/shared/ui/GeometricMotifs";

interface PrivacyCharterNavProps {
  items: ReadonlyArray<{
    id: "app-privacy" | "web-privacy" | "rights";
    numeral: string;
    label: string;
  }>;
  ariaLabel: string;
}

const ICONS = {
  "app-privacy": Smartphone,
  "web-privacy": Laptop,
  rights: Lock,
} as const;

/**
 * Sticky Privacy Charter navigation bar with live Scroll-Spy tracking
 * for App Privacy, Web Privacy, and User Rights sections.
 */
export function PrivacyCharterNav({
  items,
  ariaLabel,
}: PrivacyCharterNavProps) {
  const [activeId, setActiveId] = useState<string>(
    items[0]?.id ?? "app-privacy"
  );

  useEffect(() => {
    const ids = items.map((item) => item.id);
    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;

      if (scrollY + winHeight >= docHeight - 100) {
        setActiveId(ids[ids.length - 1] ?? "rights");
        return;
      }

      const thresholdY = winHeight * 0.38;
      let current = ids[0] ?? "app-privacy";

      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= thresholdY) {
          current = id;
        }
      }

      setActiveId(current);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  const handleJump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    target.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });

    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, "", `#${id}`);
    }
    setActiveId(id);
  };

  return (
    <div className="sticky top-[60px] z-30 border-y border-[#D8B467]/20 bg-[#07100D]/96 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
      <nav
        aria-label={ariaLabel}
        className="sanctuary-container flex flex-wrap items-center justify-center gap-2.5"
      >
        {items.map((item) => {
          const Icon = ICONS[item.id];
          const isActive = activeId === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={isActive ? "location" : undefined}
              onClick={(e) => handleJump(e, item.id)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                isActive
                  ? "border-[#D8B467]/65 bg-gradient-to-b from-[#1B5E4F] to-[#124035] text-[#F6E2A8]"
                  : "border-[var(--sanctuary-border)] bg-[#0D1915] text-[#98ABA2] hover:border-[#D8B467]/40 hover:text-[#F2EFE9]"
              }`}
            >
              {isActive && (
                <RubElHizbMark className="h-2.5 w-2.5 shrink-0 text-[#E5C67E]" />
              )}
              <span className="font-latin text-[10px] font-bold opacity-80">
                {item.numeral}
              </span>
              <Icon className="h-3.5 w-3.5 shrink-0 text-[#D8B467]" />
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}
