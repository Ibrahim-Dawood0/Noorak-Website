import "server-only";

import { siteConfig } from "@/config/site";
import {
  buildIndexNowPayload,
  INDEXNOW_ENDPOINT,
  PUBLIC_SITEMAP_ROUTES,
} from "@/shared/lib/indexnow";

export interface IndexNowSubmissionResult {
  ok: boolean;
  status: number | null;
  submittedCount: number;
  host: string | null;
  keyLocation: string | null;
  reason?: string;
}

/**
 * Best-effort server-side ping to IndexNow (Bing / Yandex / participating engines).
 * Never throws so content publishing and release workflows remain resilient.
 */
export async function submitUrlsToIndexNow(
  pathsOrUrls: readonly string[]
): Promise<IndexNowSubmissionResult> {
  const built = buildIndexNowPayload({
    siteUrl: siteConfig.siteUrl,
    key: siteConfig.indexNowKey,
    pathsOrUrls,
  });

  if (!built.ok) {
    return {
      ok: false,
      status: null,
      submittedCount: 0,
      host: null,
      keyLocation: null,
      reason: built.reason,
    };
  }

  try {
    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify(built.payload),
      signal: AbortSignal.timeout(4500),
      cache: "no-store",
    });

    const ok = res.status >= 200 && res.status < 300;
    return {
      ok,
      status: res.status,
      submittedCount: built.payload.urlList.length,
      host: built.payload.host,
      keyLocation: built.payload.keyLocation,
      reason: ok ? undefined : `HTTP ${res.status}`,
    };
  } catch (error) {
    return {
      ok: false,
      status: null,
      submittedCount: 0,
      host: built.payload.host,
      keyLocation: built.payload.keyLocation,
      reason: error instanceof Error ? error.message : "Network error",
    };
  }
}

export function buildAllSitePaths(publishedPostSlugs: readonly string[]): string[] {
  const paths: string[] = [];

  for (const route of PUBLIC_SITEMAP_ROUTES) {
    paths.push(route);
    paths.push(route === "/" ? "/en" : `/en${route}`);
  }

  for (const slug of publishedPostSlugs) {
    const cleanSlug = slug.trim();
    if (!cleanSlug) continue;
    paths.push(`/blog/${cleanSlug}`);
    paths.push(`/en/blog/${cleanSlug}`);
  }

  return paths;
}
