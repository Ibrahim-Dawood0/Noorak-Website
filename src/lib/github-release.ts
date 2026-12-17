import { siteConfig } from "@/config/site";
import {
  APK_ARCH_ORDER,
  ApkVariant,
  inferArchFromAssetName,
} from "@/features/downloads/domain/device-apk";

export interface WindowsReleaseInfo {
  downloadUrl: string;
  releasesPageUrl: string;
  checksumsFileUrl: string;
  version: string;
  fileName: string | null;
  fileSizeMb: string | null;
  sha256: string | null;
  publishedAt: string | null;
  hasDirectInstaller: boolean;
}

export interface ReleaseDownloadInfo {
  downloadUrl: string;
  releasesPageUrl: string;
  checksumsFileUrl: string;
  version: string;
  fileName: string | null;
  fileSizeMb: string | null;
  sha256: string | null;
  publishedAt: string | null;
  releaseNotes: string | null;
  hasDirectApk: boolean;
  variants: ApkVariant[];
  windowsRelease: WindowsReleaseInfo;
}

export interface GitHubReleaseSummaryItem {
  version: string;
  name: string;
  publishedAt: string | null;
  htmlUrl: string;
  apkUrl: string | null;
  fileName: string | null;
  downloadCount: number;
  notes: string | null;
  variants: ApkVariant[];
}

export interface GitHubReleasesAggregate {
  totalApkDownloads: number;
  releases: GitHubReleaseSummaryItem[];
}

interface GitHubAsset {
  name?: string;
  size?: number;
  digest?: string | null;
  download_count?: number;
  browser_download_url?: string;
}

interface GitHubReleaseResponse {
  tag_name?: string;
  name?: string;
  html_url?: string;
  published_at?: string;
  body?: string;
  assets?: GitHubAsset[];
}

function normalizeSha256Digest(digest: string | null | undefined): string | null {
  if (typeof digest !== "string") return null;
  const trimmed = digest.trim().toLowerCase();
  const hex = trimmed.startsWith("sha256:") ? trimmed.slice(7) : trimmed;
  return /^[a-f0-9]{64}$/.test(hex) ? hex : null;
}

async function fetchSha256SumsMap(
  checksumsUrl: string | undefined
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  if (!checksumsUrl || !checksumsUrl.startsWith("https://")) return result;
  try {
    const res = await fetch(checksumsUrl, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return result;
    const text = await res.text();
    for (const line of text.split(/\r?\n/)) {
      const match = line.trim().match(/^([a-fA-F0-9]{64})\s+\*?(.+)$/);
      if (match) {
        const fileName = match[2].trim().split("/").pop()?.toLowerCase();
        if (fileName) {
          result.set(fileName, match[1].toLowerCase());
        }
      }
    }
  } catch {
    // Checksum file unavailable; continue safely with asset digest fallback
  }
  return result;
}

function pickPrimaryApkAsset(
  assets: GitHubAsset[] | undefined,
  sha256Map?: Map<string, string>
) {
  const apkAssets = (assets ?? []).filter(
    (a): a is GitHubAsset & { name: string; browser_download_url: string } =>
      typeof a.name === "string" &&
      a.name.toLowerCase().endsWith(".apk") &&
      typeof a.browser_download_url === "string"
  );

  const variantMap = new Map<string, ApkVariant>();
  for (const asset of apkAssets) {
    const arch = inferArchFromAssetName(asset.name);
    if (!variantMap.has(arch)) {
      const sha256 =
        normalizeSha256Digest(asset.digest) ??
        sha256Map?.get(asset.name.toLowerCase()) ??
        null;
      variantMap.set(arch, {
        arch,
        url: asset.browser_download_url,
        fileName: asset.name,
        sizeMb:
          asset.size && asset.size > 0
            ? (asset.size / (1024 * 1024)).toFixed(1)
            : null,
        downloadCount:
          typeof asset.download_count === "number" ? asset.download_count : 0,
        sha256,
      });
    }
  }

  const variants: ApkVariant[] = [];
  for (const arch of APK_ARCH_ORDER) {
    const found = variantMap.get(arch);
    if (found) variants.push(found);
  }

  const primary =
    apkAssets.find((a) => a.name.toLowerCase().includes("universal")) ??
    apkAssets.find((a) => a.name.toLowerCase().includes("arm64")) ??
    apkAssets[0];

  const totalDownloadCount = apkAssets.reduce(
    (sum, a) => sum + (typeof a.download_count === "number" ? a.download_count : 0),
    0
  );

  return { primary, variants, totalDownloadCount };
}

function pickWindowsAsset(
  assets: GitHubAsset[] | undefined,
  sha256Map?: Map<string, string>
) {
  const winAssets = (assets ?? []).filter(
    (a): a is GitHubAsset & { name: string; browser_download_url: string } => {
      if (typeof a.name !== "string" || typeof a.browser_download_url !== "string") {
        return false;
      }
      const lower = a.name.toLowerCase();
      return (
        lower.endsWith(".exe") ||
        lower.endsWith(".msix") ||
        lower.endsWith(".msixbundle") ||
        lower.endsWith(".msi") ||
        (lower.endsWith(".zip") && (lower.includes("win") || lower.includes("desktop")))
      );
    }
  );

  const primary =
    winAssets.find((a) => a.name.toLowerCase().endsWith(".exe")) ??
    winAssets.find((a) => a.name.toLowerCase().endsWith(".msix")) ??
    winAssets.find((a) => a.name.toLowerCase().endsWith(".msi")) ??
    winAssets[0] ??
    null;

  if (!primary) return null;

  return {
    asset: primary,
    sha256:
      normalizeSha256Digest(primary.digest) ??
      sha256Map?.get(primary.name.toLowerCase()) ??
      null,
    sizeMb:
      primary.size && primary.size > 0
        ? (primary.size / (1024 * 1024)).toFixed(1)
        : null,
  };
}

export async function getLatestReleaseInfo(): Promise<ReleaseDownloadInfo> {
  const windowsFallback: WindowsReleaseInfo = {
    downloadUrl: siteConfig.githubAllReleasesUrl,
    releasesPageUrl: siteConfig.githubAllReleasesUrl,
    checksumsFileUrl: siteConfig.githubAllReleasesUrl,
    version: siteConfig.windowsBetaVersion,
    fileName: null,
    fileSizeMb: null,
    sha256: null,
    publishedAt: null,
    hasDirectInstaller: false,
  };

  const fallback: ReleaseDownloadInfo = {
    downloadUrl: siteConfig.githubReleasesUrl,
    releasesPageUrl: siteConfig.githubAllReleasesUrl,
    checksumsFileUrl: siteConfig.githubReleasesUrl,
    version: siteConfig.defaultVersion,
    fileName: null,
    fileSizeMb: null,
    sha256: null,
    publishedAt: null,
    releaseNotes: null,
    hasDirectApk: false,
    variants: [],
    windowsRelease: windowsFallback,
  };

  try {
    const [latestRes, listRes] = await Promise.all([
      fetch(
        `https://api.github.com/repos/${siteConfig.githubOwner}/${siteConfig.githubRepo}/releases/latest`,
        {
          headers: { Accept: "application/vnd.github+json" },
          next: { revalidate: 600 },
        }
      ),
      fetch(
        `https://api.github.com/repos/${siteConfig.githubOwner}/${siteConfig.githubRepo}/releases?per_page=15`,
        {
          headers: { Accept: "application/vnd.github+json" },
          next: { revalidate: 600 },
        }
      ).catch(() => null),
    ]);

    const releaseList: GitHubReleaseResponse[] =
      listRes && listRes.ok ? ((await listRes.json()) as GitHubReleaseResponse[]) : [];

    // Locate latest Windows release (including pre-releases such as v0.1.0-beta.1)
    let windowsRelease: WindowsReleaseInfo = windowsFallback;
    if (Array.isArray(releaseList)) {
      const winCandidate =
        releaseList.find((r) => pickWindowsAsset(r.assets) !== null) ??
        releaseList.find((r) => {
          const tag = (r.tag_name ?? "").toLowerCase();
          const title = (r.name ?? "").toLowerCase();
          return (
            tag.includes("beta") ||
            tag.includes("win") ||
            title.includes("windows") ||
            title.includes("desktop")
          );
        });

      if (winCandidate) {
        const winChecksumAsset = (winCandidate.assets ?? []).find(
          (a) =>
            typeof a.name === "string" &&
            a.name.toUpperCase() === "SHA256SUMS.TXT" &&
            typeof a.browser_download_url === "string"
        );
        const picked = pickWindowsAsset(winCandidate.assets);
        const winShaMap =
          picked && !picked.sha256 && winChecksumAsset?.browser_download_url
            ? await fetchSha256SumsMap(winChecksumAsset.browser_download_url)
            : undefined;
        const winWithHash = picked
          ? {
              ...picked,
              sha256:
                picked.sha256 ??
                winShaMap?.get(picked.asset.name.toLowerCase()) ??
                null,
            }
          : null;

        windowsRelease = {
          downloadUrl:
            winWithHash?.asset.browser_download_url ??
            winCandidate.html_url ??
            windowsFallback.downloadUrl,
          releasesPageUrl: winCandidate.html_url ?? windowsFallback.releasesPageUrl,
          checksumsFileUrl:
            winChecksumAsset?.browser_download_url ??
            winCandidate.html_url ??
            windowsFallback.checksumsFileUrl,
          version: winCandidate.tag_name ?? siteConfig.windowsBetaVersion,
          fileName: winWithHash?.asset.name ?? null,
          fileSizeMb: winWithHash?.sizeMb ?? null,
          sha256: winWithHash?.sha256 ?? null,
          publishedAt: winCandidate.published_at ?? null,
          hasDirectInstaller: Boolean(winWithHash?.asset.browser_download_url),
        };
      }
    }

    if (!latestRes.ok) {
      return { ...fallback, windowsRelease };
    }

    const data = (await latestRes.json()) as GitHubReleaseResponse;
    const checksumAsset = (data.assets ?? []).find(
      (a) =>
        typeof a.name === "string" &&
        a.name.toUpperCase() === "SHA256SUMS.TXT" &&
        typeof a.browser_download_url === "string"
    );

    const hasAllDigests = (data.assets ?? [])
      .filter((a) => typeof a.name === "string" && a.name.toLowerCase().endsWith(".apk"))
      .every((a) => normalizeSha256Digest(a.digest) !== null);

    const sha256Map =
      !hasAllDigests && checksumAsset?.browser_download_url
        ? await fetchSha256SumsMap(checksumAsset.browser_download_url)
        : undefined;

    const { primary: apkAsset, variants } = pickPrimaryApkAsset(data.assets, sha256Map);
    const primaryVariant = apkAsset
      ? variants.find((v) => v.fileName === apkAsset.name)
      : variants[0];

    const sizeMb =
      apkAsset?.size && apkAsset.size > 0
        ? (apkAsset.size / (1024 * 1024)).toFixed(1)
        : null;

    const cleanNotes =
      typeof data.body === "string" && data.body.trim().length > 0
        ? data.body.trim()
        : null;

    return {
      downloadUrl: apkAsset?.browser_download_url ?? data.html_url ?? fallback.downloadUrl,
      releasesPageUrl: data.html_url ?? fallback.releasesPageUrl,
      checksumsFileUrl:
        checksumAsset?.browser_download_url ?? data.html_url ?? fallback.checksumsFileUrl,
      version: data.tag_name ?? siteConfig.defaultVersion,
      fileName: apkAsset?.name ?? null,
      fileSizeMb: sizeMb,
      sha256: primaryVariant?.sha256 ?? normalizeSha256Digest(apkAsset?.digest),
      publishedAt: data.published_at ?? null,
      releaseNotes: cleanNotes,
      hasDirectApk: Boolean(apkAsset?.browser_download_url),
      variants,
      windowsRelease,
    };
  } catch {
    return fallback;
  }
}

export async function getGitHubReleasesAggregate(): Promise<GitHubReleasesAggregate> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${siteConfig.githubOwner}/${siteConfig.githubRepo}/releases?per_page=20`,
      {
        headers: {
          Accept: "application/vnd.github+json",
        },
        next: { revalidate: 60 },
      }
    );

    if (!res.ok) {
      return { totalApkDownloads: 0, releases: [] };
    }

    const list = (await res.json()) as GitHubReleaseResponse[];
    if (!Array.isArray(list)) {
      return { totalApkDownloads: 0, releases: [] };
    }

    let totalApkDownloads = 0;
    const releases: GitHubReleaseSummaryItem[] = list
      .filter((item) => typeof item.tag_name === "string")
      .map((item) => {
        const { primary, variants, totalDownloadCount } = pickPrimaryApkAsset(item.assets);
        totalApkDownloads += totalDownloadCount;
        return {
          version: item.tag_name as string,
          name: (item.name || item.tag_name) as string,
          publishedAt: item.published_at ?? null,
          htmlUrl: item.html_url ?? siteConfig.githubAllReleasesUrl,
          apkUrl: primary?.browser_download_url ?? null,
          fileName: primary?.name ?? null,
          downloadCount: totalDownloadCount,
          notes:
            typeof item.body === "string" && item.body.trim().length > 0
              ? item.body.trim()
              : null,
          variants,
        };
      });

    return { totalApkDownloads, releases };
  } catch {
    return { totalApkDownloads: 0, releases: [] };
  }
}
