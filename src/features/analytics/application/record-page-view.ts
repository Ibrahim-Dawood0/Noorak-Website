import {
  type HeaderSource,
  type PageViewsRepository,
  detectDeviceCategoryFromHeaders,
  extractCoarseCountry,
  getHeaderValue,
  isBotOrPrefetch,
  normalizeReferrerHost,
  normalizeTrackedPath,
} from "../domain/analytics-rules.ts";

export interface RecordPageViewInput {
  path?: string;
  locale?: string;
  referrer?: string;
}

export type RecordPageViewResult =
  | { ok: true; skipped: true }
  | { ok: true; skipped: false; mode: "inserted" | "stateless" };

export async function recordPageViewUseCase(params: {
  input: RecordPageViewInput;
  headers: HeaderSource;
  ownSiteUrl: string;
  repo: PageViewsRepository;
}): Promise<RecordPageViewResult> {
  if (isBotOrPrefetch(params.headers)) {
    return { ok: true, skipped: true };
  }

  const normalizedPath = normalizeTrackedPath(params.input.path);
  if (!normalizedPath) {
    return { ok: true, skipped: true };
  }

  const locale = params.input.locale === "en" ? "en" : "ar";
  const deviceType = detectDeviceCategoryFromHeaders(params.headers);
  const referrerHost = normalizeReferrerHost(
    params.input.referrer ?? getHeaderValue(params.headers, "referer"),
    getHeaderValue(params.headers, "host"),
    params.ownSiteUrl
  );
  const country = extractCoarseCountry(params.headers);

  const mode = await params.repo.insertPageView({
    path: normalizedPath,
    locale,
    device_type: deviceType,
    referrer_host: referrerHost,
    country,
  });

  return { ok: true, skipped: false, mode };
}
