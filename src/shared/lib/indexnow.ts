export const PUBLIC_SITEMAP_ROUTES = [
  "/",
  "/features",
  "/blog",
  "/prayer-times-adhan",
  "/hadith-prophetic-sunnah",
  "/quran-islamic-tools",
  "/guide",
  "/about",
  "/privacy",
] as const;

export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

export interface IndexNowPayload {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
}

export type BuildIndexNowPayloadResult =
  | { ok: true; payload: IndexNowPayload }
  | { ok: false; reason: "missing_key" | "local_host" | "no_urls" | "invalid_site_url" };

function isLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "0.0.0.0" ||
    lower.endsWith(".local")
  );
}

/**
 * Pure IndexNow payload builder: normalizes relative paths against `siteUrl`,
 * enforces matching host, deduplicates, and caps submissions at 10,000 URLs.
 */
export function buildIndexNowPayload(params: {
  siteUrl: string;
  key: string;
  pathsOrUrls: readonly string[];
  allowLocalHost?: boolean;
}): BuildIndexNowPayloadResult {
  const cleanKey = params.key.trim();
  if (!cleanKey) {
    return { ok: false, reason: "missing_key" };
  }

  let parsedBase: URL;
  try {
    parsedBase = new URL(params.siteUrl);
  } catch {
    return { ok: false, reason: "invalid_site_url" };
  }

  if (!params.allowLocalHost && isLocalHostname(parsedBase.hostname)) {
    return { ok: false, reason: "local_host" };
  }

  const baseOrigin = parsedBase.origin;
  const normalizedUrls = new Set<string>();

  for (const rawEntry of params.pathsOrUrls) {
    const trimmed = rawEntry.trim();
    if (!trimmed) continue;

    try {
      const resolved = trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? new URL(trimmed)
        : new URL(trimmed.startsWith("/") ? trimmed : `/${trimmed}`, baseOrigin);

      if (resolved.hostname.toLowerCase() !== parsedBase.hostname.toLowerCase()) {
        continue;
      }

      // Normalize trailing slash on non-root paths while preserving root "/"
      let normalized = resolved.toString();
      if (resolved.pathname !== "/" && normalized.endsWith("/")) {
        normalized = normalized.slice(0, -1);
      }
      normalizedUrls.add(normalized);
      if (normalizedUrls.size >= 10_000) break;
    } catch {
      // Ignore malformed URL entries
    }
  }

  const urlList = Array.from(normalizedUrls);
  if (urlList.length === 0) {
    return { ok: false, reason: "no_urls" };
  }

  return {
    ok: true,
    payload: {
      host: parsedBase.hostname,
      key: cleanKey,
      keyLocation: `${baseOrigin}/${cleanKey}.txt`,
      urlList,
    },
  };
}
