import type { PageViewDeviceType } from "@/shared/domain/entities";

export type HeaderSource =
  | Headers
  | Record<string, string | null | undefined>;

export interface NewPageView {
  path: string;
  locale: "ar" | "en";
  device_type: PageViewDeviceType;
  referrer_host: string;
  country: string | null;
}

export interface PageViewsRepository {
  insertPageView(view: NewPageView): Promise<"inserted" | "stateless">;
}

const STATIC_OR_EXCLUDED_EXT_RE =
  /\.(?:png|jpe?g|webp|gif|svg|ico|xml|txt|json|css|js|mjs|cjs|map|woff2?|ttf|eot|mp3|wav|ogg|mp4|webm|apk|exe|msix|zip)$/i;

const EXCLUDED_PATH_PREFIXES = ["/admin", "/api", "/_next", "/.well-known"];

const BOT_UA_RE =
  /(bot|crawler|spider|slurp|archiver|scrap|headless|lighthouse|pagespeed|chrome-lighthouse|ptst|gtmetrix|pingdom|uptimerobot|statuscake|curl\/|wget\/|python-requests|python-urllib|axios\/|node-fetch|undici|go-http-client|okhttp|facebookexternalhit|twitterbot|whatsapp|telegrambot|discordbot|linkedinbot|applebot|googlebot|bingbot|bingpreview|yandex|baiduspider|duckduckbot|gptbot|oai-searchbot|chatgpt-user|claudebot|anthropic-ai|perplexitybot|bytespider|semrush|ahrefs|mj12bot|dotbot|petalbot)/i;

const TABLET_UA_RE =
  /(ipad|tablet|kindle|silk|playbook|nexus\s?(?:7|9|10)|sm-t|lenovo.*tab)/i;

const MOBILE_UA_RE =
  /(iphone|ipod|windows phone|blackberry|opera mini|iemobile|mobi)/i;

function readHeader(source: HeaderSource, key: string): string {
  if (typeof (source as Headers).get === "function") {
    return ((source as Headers).get(key) ?? "").trim();
  }
  const record = source as Record<string, string | null | undefined>;
  const lowerKey = key.toLowerCase();
  for (const [k, v] of Object.entries(record)) {
    if (k.toLowerCase() === lowerKey && typeof v === "string") {
      return v.trim();
    }
  }
  return "";
}

/**
 * Normalizes a tracked URL pathname into a locale-agnostic canonical path
 * (e.g. `/ar` -> `/`, `/en/features?ref=1#top` -> `/features`) and rejects
 * internal, API, admin, and static asset paths.
 */
export function normalizeTrackedPath(
  rawPath: string | null | undefined
): string | null {
  if (typeof rawPath !== "string") return null;
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed.length > 512) return null;

  if (trimmed.includes("://") || trimmed.startsWith("//")) {
    return null;
  }

  const withoutQueryOrHash = trimmed.split(/[?#]/, 1)[0] ?? "";
  let path = withoutQueryOrHash.startsWith("/")
    ? withoutQueryOrHash
    : `/${withoutQueryOrHash}`;

  path = path.replace(/\/{2,}/g, "/");
  if (path.length > 1 && path.endsWith("/")) {
    path = path.slice(0, -1);
  }

  if (STATIC_OR_EXCLUDED_EXT_RE.test(path)) {
    return null;
  }

  const lower = path.toLowerCase();
  if (
    EXCLUDED_PATH_PREFIXES.some(
      (prefix) => lower === prefix || lower.startsWith(`${prefix}/`)
    )
  ) {
    return null;
  }

  if (lower === "/ar" || lower === "/en") {
    path = "/";
  } else if (lower.startsWith("/ar/") || lower.startsWith("/en/")) {
    path = path.slice(3) || "/";
  }

  const normalizedLower = path.toLowerCase();
  if (
    EXCLUDED_PATH_PREFIXES.some(
      (prefix) =>
        normalizedLower === prefix || normalizedLower.startsWith(`${prefix}/`)
    )
  ) {
    return null;
  }

  if (!/^\/[^\s<>"'`\\]*$/.test(path)) {
    return null;
  }

  return path.slice(0, 180);
}

/**
 * Strips referrer URLs down to bare hostname (removing all path/query PII),
 * collapsing empty or same-site referrers into `"direct"`.
 */
export function normalizeReferrerHost(
  rawReferrer: string | null | undefined,
  currentHost?: string | null,
  ownSiteUrl?: string | null
): string {
  if (typeof rawReferrer !== "string") return "direct";
  const trimmed = rawReferrer.trim();
  if (!trimmed) return "direct";

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return "direct";
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return "direct";
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  if (!host) return "direct";

  let ownSiteHost = "";
  if (ownSiteUrl) {
    try {
      ownSiteHost = new URL(ownSiteUrl).hostname
        .toLowerCase()
        .replace(/^www\./, "");
    } catch {
      ownSiteHost = "";
    }
  }

  const normalizedCurrent = (currentHost ?? "")
    .split(":", 1)[0]
    .toLowerCase()
    .replace(/^www\./, "");

  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    (ownSiteHost && host === ownSiteHost) ||
    (normalizedCurrent && host === normalizedCurrent)
  ) {
    return "direct";
  }

  return host.slice(0, 120);
}

/**
 * Filters automated crawlers, headless audits, and framework prefetch requests
 * without persisting any User-Agent string.
 */
export function isBotOrPrefetch(headers: HeaderSource): boolean {
  const middlewarePrefetch = readHeader(headers, "x-middleware-prefetch");
  const nextPrefetch = readHeader(headers, "next-router-prefetch");
  const purpose = readHeader(headers, "purpose").toLowerCase();
  const secPurpose = readHeader(headers, "sec-purpose").toLowerCase();

  if (
    middlewarePrefetch === "1" ||
    nextPrefetch === "1" ||
    purpose === "prefetch" ||
    secPurpose.includes("prefetch")
  ) {
    return true;
  }

  const ua = readHeader(headers, "user-agent");
  if (!ua) return true;
  return BOT_UA_RE.test(ua);
}

/**
 * Classifies coarse device category in memory from Client Hints / User-Agent
 * without ever saving raw device identifiers.
 */
export function detectDeviceCategoryFromHeaders(
  headers: HeaderSource
): PageViewDeviceType {
  const ua = readHeader(headers, "user-agent");
  const lowerUa = ua.toLowerCase();
  const mobileHint = readHeader(headers, "sec-ch-ua-mobile");

  if (TABLET_UA_RE.test(lowerUa)) {
    return "tablet";
  }

  if (lowerUa.includes("android") && !lowerUa.includes("mobile")) {
    return "tablet";
  }

  if (
    mobileHint === "?1" ||
    lowerUa.includes("android") ||
    MOBILE_UA_RE.test(lowerUa)
  ) {
    return "mobile";
  }

  return "desktop";
}

/**
 * Reads coarse 2-letter ISO country code forwarded by edge CDN headers without
 * inspecting or storing IP addresses.
 */
export function extractCoarseCountry(headers: HeaderSource): string | null {
  const raw =
    readHeader(headers, "x-vercel-ip-country") ||
    readHeader(headers, "cf-ipcountry");
  const code = raw.toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || code === "XX" || code === "T1") {
    return null;
  }
  return code;
}

export function getHeaderValue(headers: HeaderSource, key: string): string | null {
  const val = readHeader(headers, key);
  return val || null;
}
