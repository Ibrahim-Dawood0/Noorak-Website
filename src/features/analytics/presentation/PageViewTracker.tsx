"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Locale } from "@/lib/i18n";

interface PageViewTrackerProps {
  locale: Locale;
}

const SESSION_PREFIX = "noorak_pv:";

export function PageViewTracker({ locale }: PageViewTrackerProps) {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || typeof window === "undefined") return;
    if (typeof navigator !== "undefined" && navigator.webdriver) return;
    if (pathname.startsWith("/admin") || pathname.startsWith("/api")) return;

    const cleanPath =
      pathname.length > 1 && pathname.endsWith("/")
        ? pathname.slice(0, -1)
        : pathname;
    const storageKey = `${SESSION_PREFIX}${cleanPath}`;

    try {
      if (window.sessionStorage.getItem(storageKey)) {
        return;
      }
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // Ignore sessionStorage restrictions in privacy-hardened browsers
    }

    const payload = JSON.stringify({
      path: cleanPath,
      locale,
      referrer: typeof document !== "undefined" ? document.referrer || "" : "",
    });

    try {
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.sendBeacon === "function"
      ) {
        const blob = new Blob([payload], { type: "application/json" });
        const queued = navigator.sendBeacon("/api/analytics", blob);
        if (queued) return;
      }

      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Non-blocking telemetry
    }
  }, [pathname, locale]);

  return null;
}
