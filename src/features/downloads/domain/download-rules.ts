import type { Locale } from "@/lib/i18n";
import type { DownloadPlacement } from "@/shared/domain/entities";
import type { ApkArch, ApkVariant } from "./device-apk.ts";

export interface ReleaseDownloadCandidate {
  version: string;
  downloadUrl: string;
  fileName: string | null;
  variants: ApkVariant[];
  windowsRelease: {
    version: string;
    downloadUrl: string;
    fileName: string | null;
  };
}

export interface ReleaseSummaryCandidate {
  version: string;
  variants: ApkVariant[];
}

export interface DownloadsRepository {
  hasDownloadsBaseline(): Promise<boolean>;
  countSiteDownloads(): Promise<number>;
  seedBaselineIfAbsent(value: number): Promise<void>;
  insertDownloadEvent(event: {
    version: string;
    file_name: string | null;
    placement: DownloadPlacement;
    locale: "ar" | "en";
  }): Promise<boolean>;
}

const VALID_PLACEMENTS = new Set<DownloadPlacement>([
  "hero",
  "download_section",
  "sticky_cta",
  "qr",
  "timeline",
  "unknown",
]);

export function normalizeDownloadPlacement(
  rawSource: string | null | undefined
): DownloadPlacement {
  if (!rawSource) return "unknown";
  return VALID_PLACEMENTS.has(rawSource as DownloadPlacement)
    ? (rawSource as DownloadPlacement)
    : "unknown";
}

export function isAllowedGithubDownloadTarget(
  candidate: string,
  githubOwner: string,
  githubRepo: string
): boolean {
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return false;
    const allowedPrefix = `/${githubOwner}/${githubRepo}/`;
    const isGithubWeb =
      parsed.hostname === "github.com" &&
      parsed.pathname.toLowerCase().startsWith(allowedPrefix.toLowerCase());
    const isGithubAssets =
      parsed.hostname === "objects.githubusercontent.com" ||
      parsed.hostname === "release-assets.githubusercontent.com";
    return isGithubWeb || isGithubAssets;
  } catch {
    return false;
  }
}

export function computePublicDownloadTotal(params: {
  baseline: number | null;
  siteDownloadCount: number;
  githubDownloadCount: number;
}): number {
  const { baseline, siteDownloadCount, githubDownloadCount } = params;
  return baseline !== null
    ? Math.max(githubDownloadCount, baseline + siteDownloadCount)
    : Math.max(githubDownloadCount, siteDownloadCount);
}

export function buildTrackedDownloadPath(params: {
  source: DownloadPlacement;
  locale: Locale;
  version?: string;
  target?: string | null;
  arch?: ApkArch | null;
  platform?: "android" | "windows";
}): string {
  const query = new URLSearchParams({
    source: params.source,
    locale: params.locale,
  });
  if (params.version) {
    query.set("version", params.version);
  }
  if (params.platform && params.platform !== "android") {
    query.set("platform", params.platform);
  }
  if (params.arch) {
    query.set("arch", params.arch);
  }
  if (params.target) {
    query.set("target", params.target);
  }
  return `/api/download?${query.toString()}`;
}
