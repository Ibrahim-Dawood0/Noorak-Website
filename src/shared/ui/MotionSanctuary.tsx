"use client";

import { useEffect, useRef, useState } from "react";
import { formatNumber, parseFormattedInteger } from "@/shared/lib/format";
import { Locale } from "@/lib/i18n";

/**
 * Subtle continuous gold progress thread pinned along the top edge of the viewport.
 * Driven solely by GPU `scaleX` transforms inside `requestAnimationFrame`.
 */
export function ScrollProgressThread({ locale }: { locale: Locale }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio =
        maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      setProgress(ratio);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
    >
      <div
        className="h-full w-full bg-gradient-to-r from-[#2A8772] via-[#E0B866] to-[#F5DFA4] transition-transform duration-75 ease-out"
        style={{
          transform: `scaleX(${progress})`,
          transformOrigin: locale === "ar" ? "right center" : "left center",
        }}
      />
    </div>
  );
}

/**
 * Progressive scroll-reveal wrapper using a single one-shot IntersectionObserver.
 * SSR content renders visible immediately; elements below the fold animate cleanly into view.
 */
export function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
  variant = "up",
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: "up" | "side" | "line";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<
    "visible" | "hidden" | "hidden-side"
  >("visible");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const rect = el.getBoundingClientRect();
    // Only stage elements genuinely below the initial viewport so Hero/LCP stays instant
    if (rect.top <= window.innerHeight * 0.94) {
      return;
    }

    const hiddenState =
      variant === "side" ? "hidden-side" : ("hidden" as const);
    let observer: IntersectionObserver | null = null;
    const rafInit = window.requestAnimationFrame(() => {
      setState(hiddenState);

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setState("visible");
              observer?.disconnect();
              break;
            }
          }
        },
        {
          rootMargin: "0px 0px -6% 0px",
          threshold: 0.08,
        }
      );

      observer.observe(el);
    });

    return () => {
      window.cancelAnimationFrame(rafInit);
      observer?.disconnect();
    };
  }, [variant]);

  const baseClass =
    variant === "line" ? "sanctuary-line-draw" : "sanctuary-reveal";

  return (
    <div
      ref={ref}
      data-reveal={state}
      style={
        delayMs > 0
          ? { transitionDelay: `${delayMs}ms` }
          : undefined
      }
      className={`${baseClass} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Lightweight GPU-only vertical drift wrapper triggered only near the viewport.
 */
export function ParallaxWatermark({
  children,
  speed = 0.09,
  className = "",
}: {
  children: React.ReactNode;
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < -120 || rect.top > vh + 120) return;

      const centerOffset = rect.top + rect.height / 2 - vh / 2;
      const shift = Math.max(-28, Math.min(28, centerOffset * speed));
      el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, [speed]);

  return (
    <div
      ref={ref}
      className={className}
      style={{ willChange: "transform" }}
    >
      {children}
    </div>
  );
}

/**
 * Smooth numeric count-up preserving formatted initial text in SSR HTML.
 */
export function CountUpMetric({
  value,
  locale = "en",
  className = "",
}: {
  value: string;
  locale?: Locale;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const parsedTarget = parseFormattedInteger(value);
  const hasDigits = parsedTarget !== null && parsedTarget > 0;
  const target = parsedTarget ?? 0;
  const [display, setDisplay] = useState(value);
  const animatedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !hasDigits || target <= 0 || animatedRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const startAnimation = () => {
      if (animatedRef.current) return;
      animatedRef.current = true;
      const duration = target > 1000 ? 900 : 520;
      const start = performance.now();

      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(eased * target);
        setDisplay(formatNumber(current, locale));
        if (t < 1) {
          window.requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };

      window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasDigits, locale, target, value]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}

/**
 * Vertical gold spine that illuminates progressively as the user scrolls down a section.
 * Uses direct GPU `scaleY` and `translate3d` mutations inside `requestAnimationFrame`
 * so scrolling triggers zero React re-renders.
 */
export function ScrollProgressSpine({
  className = "",
  triggerRatio = 0.62,
}: {
  className?: string;
  triggerRatio?: number;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const fill = fillRef.current;
    const tip = tipRef.current;
    if (!track || !fill) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fill.style.transform = "scaleY(1)";
      if (tip) tip.style.opacity = "0";
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = track.getBoundingClientRect();
      if (rect.height <= 0) return;
      const vh = window.innerHeight;
      const triggerY = vh * triggerRatio;
      const raw = (triggerY - rect.top) / rect.height;
      const progress = Math.min(1, Math.max(0, raw));

      fill.style.transform = `scaleY(${progress.toFixed(4)})`;
      if (tip) {
        const yPx = progress * rect.height;
        tip.style.transform = `translate3d(-50%, ${yPx.toFixed(1)}px, 0)`;
        tip.style.opacity = progress > 0.015 && progress < 0.995 ? "1" : "0";
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [triggerRatio]);

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className={`pointer-events-none w-px bg-[#D8B467]/18 ${className}`}
    >
      <div
        ref={fillRef}
        className="h-full w-full origin-top bg-gradient-to-b from-[#2A8772] via-[#D8B467] to-[#F5DFA4]"
        style={{
          transform: "scaleY(0.12)",
          willChange: "transform",
        }}
      />
      <span
        ref={tipRef}
        className="absolute top-0 left-1/2 h-2.5 w-2.5 rounded-full border border-[#F5DFA4] bg-[#D8B467] shadow-[0_0_12px_rgba(216,180,103,0.85)] transition-opacity duration-200"
        style={{
          opacity: 0,
          transform: "translate3d(-50%, 0px, 0)",
          willChange: "transform, opacity",
        }}
      />
    </div>
  );
}
