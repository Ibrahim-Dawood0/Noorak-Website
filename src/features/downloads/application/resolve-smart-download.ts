import {
  type ApkArch,
  detectDeviceApkArchFromHeaders,
  isValidApkArch,
  resolveApkVariant,
} from "../domain/device-apk.ts";
import {
  type DownloadsRepository,
  type ReleaseDownloadCandidate,
  type ReleaseSummaryCandidate,
  isAllowedGithubDownloadTarget,
  normalizeDownloadPlacement,
} from "../domain/download-rules.ts";

export interface ResolveSmartDownloadInput {
  source?: string | null;
  locale?: string | null;
  platform?: string | null;
  version?: string | null;
  target?: string | null;
  arch?: string | null;
}

export interface ResolveSmartDownloadResult {
  targetUrl: string;
  fileName: string | null;
  version: string;
  recorded: boolean;
}

export async function resolveSmartDownloadUseCase(params: {
  input: ResolveSmartDownloadInput;
  headers: Headers;
  githubOwner: string;
  githubRepo: string;
  getLatestRelease: () => Promise<ReleaseDownloadCandidate>;
  getReleasesAggregate: () => Promise<{
    totalApkDownloads: number;
    releases: ReleaseSummaryCandidate[];
  }>;
  repo: DownloadsRepository | null;
}): Promise<ResolveSmartDownloadResult> {
  const placement = normalizeDownloadPlacement(params.input.source);
  const locale = params.input.locale === "en" ? "en" : "ar";
  const requestedPlatform =
    params.input.platform === "windows" ? "windows" : "android";
  const requestedVersion = params.input.version?.trim().slice(0, 40) || null;
  const requestedTarget = params.input.target?.trim() || null;
  const rawArch = params.input.arch?.trim() || null;

  const preferredArch: ApkArch = isValidApkArch(rawArch)
    ? rawArch
    : detectDeviceApkArchFromHeaders(params.headers).arch;

  const [latest, agg] = await Promise.all([
    params.getLatestRelease(),
    requestedVersion && requestedPlatform !== "windows"
      ? params.getReleasesAggregate()
      : Promise.resolve(null),
  ]);

  const version =
    requestedPlatform === "windows"
      ? requestedVersion || latest.windowsRelease.version
      : requestedVersion || latest.version;

  let targetUrl =
    requestedPlatform === "windows"
      ? latest.windowsRelease.downloadUrl
      : latest.downloadUrl;
  let fileName =
    requestedPlatform === "windows"
      ? latest.windowsRelease.fileName ??
        `noorak-windows-${latest.windowsRelease.version}`
      : latest.fileName;

  const validRequestedTarget =
    requestedTarget &&
    isAllowedGithubDownloadTarget(
      requestedTarget,
      params.githubOwner,
      params.githubRepo
    )
      ? requestedTarget
      : null;

  if (requestedPlatform === "windows") {
    if (validRequestedTarget) {
      targetUrl = validRequestedTarget;
    }
  } else if (validRequestedTarget) {
    targetUrl = validRequestedTarget;
    const lastSegment = validRequestedTarget.split("/").pop()?.split("?")[0] ?? null;
    if (lastSegment && lastSegment.toLowerCase().endsWith(".apk")) {
      fileName = lastSegment;
    }

    if (
      latest.variants.length > 0 &&
      version.toLowerCase() === latest.version.toLowerCase()
    ) {
      const matched = resolveApkVariant(latest.variants, preferredArch);
      if (matched) {
        targetUrl = matched.url;
        fileName = matched.fileName;
      }
    } else if (requestedVersion && agg) {
      const matchingRelease = agg.releases.find(
        (r) => r.version.toLowerCase() === requestedVersion.toLowerCase()
      );
      if (matchingRelease && matchingRelease.variants.length > 0) {
        const matched = resolveApkVariant(matchingRelease.variants, preferredArch);
        if (matched) {
          targetUrl = matched.url;
          fileName = matched.fileName;
        }
      }
    }
  } else {
    const matched = resolveApkVariant(latest.variants, preferredArch);
    if (matched) {
      targetUrl = matched.url;
      fileName = matched.fileName;
    }
  }

  let recorded = false;
  if (params.repo) {
    try {
      const hasBaseline = await params.repo.hasDownloadsBaseline();
      if (!hasBaseline) {
        const [existingSiteCount, githubAgg] = await Promise.all([
          params.repo.countSiteDownloads(),
          agg ? Promise.resolve(agg) : params.getReleasesAggregate(),
        ]);
        const baselineVal = Math.max(
          0,
          githubAgg.totalApkDownloads - existingSiteCount
        );
        await params.repo.seedBaselineIfAbsent(baselineVal);
      }

      recorded = await params.repo.insertDownloadEvent({
        version,
        file_name: fileName,
        placement,
        locale,
      });
    } catch (err) {
      console.error("[/api/download] unexpected error:", err);
    }
  }

  return { targetUrl, fileName, version, recorded };
}
