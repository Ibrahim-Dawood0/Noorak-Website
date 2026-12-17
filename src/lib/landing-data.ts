import { siteConfig } from "@/config/site";
import { computePublicDownloadTotal } from "@/features/downloads/domain/download-rules";
import {
  isNoticeCurrentlyActive,
  mapSettingsRowsToDynamicSiteSettings,
} from "@/features/site-settings/domain/settings-rules";
import { getGitHubReleasesAggregate } from "./github-release";
import type {
  AppReleaseItem,
  DynamicSiteSettings,
  ReleaseHighlight,
  SiteNoticeItem,
} from "@/shared/domain/entities";
import { createSupabasePublicClient } from "@/shared/infra/supabase/server";

export interface LandingDynamicData {
  downloadCount: number;
  siteDownloadCount: number;
  githubDownloadCount: number;
  activeNotice: SiteNoticeItem | null;
  releasesTimeline: AppReleaseItem[];
  siteSettings: DynamicSiteSettings;
}

function normalizeHighlights(raw: unknown): ReleaseHighlight[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === "string") {
        return { type: "feature" as const, text: item };
      }
      if (item && typeof item === "object") {
        const obj = item as { type?: unknown; text?: unknown };
        const text = typeof obj.text === "string" ? obj.text.trim() : "";
        if (!text) return null;
        const type =
          obj.type === "fix" || obj.type === "improvement" || obj.type === "feature"
            ? obj.type
            : "feature";
        return { type, text };
      }
      return null;
    })
    .filter((item): item is ReleaseHighlight => item !== null);
}

export async function getLandingDynamicData(): Promise<LandingDynamicData> {
  const supabase = createSupabasePublicClient();

  const [githubAggregate, supabaseData] = await Promise.all([
    getGitHubReleasesAggregate(),
    (async () => {
      if (!supabase) {
        return {
          siteDownloadCount: 0,
          downloadsBaseline: null as number | null,
          activeNotice: null as SiteNoticeItem | null,
          releasesTimeline: [] as AppReleaseItem[],
          settingsMap: {} as Record<string, string | null>,
        };
      }

      try {
        const [countRes, baselineRes, noticeRes, releasesRes, settingsRes] =
          await Promise.all([
            supabase.rpc("get_public_download_count"),
            supabase
              .from("site_counters")
              .select("value")
              .eq("key", "downloads_baseline")
              .maybeSingle(),
            supabase
              .from("site_notices")
              .select("*")
              .eq("is_active", true)
              .order("created_at", { ascending: false })
              .limit(1)
              .maybeSingle(),
            supabase
              .from("app_releases")
              .select("*")
              .eq("is_published", true)
              .order("released_at", { ascending: false })
              .limit(12),
            supabase.from("site_settings").select("key, value"),
          ]);

        const rawCount =
          typeof countRes.data === "number"
            ? countRes.data
            : Number(countRes.data ?? 0);
        const siteDownloadCount =
          Number.isFinite(rawCount) && rawCount > 0 ? rawCount : 0;

        const downloadsBaseline =
          baselineRes.data && typeof baselineRes.data.value === "number"
            ? baselineRes.data.value
            : null;

        let activeNotice: SiteNoticeItem | null = null;
        if (noticeRes.data) {
          const candidate = noticeRes.data as SiteNoticeItem;
          if (isNoticeCurrentlyActive(candidate)) {
            activeNotice = candidate;
          }
        }

        const releasesTimeline: AppReleaseItem[] = Array.isArray(releasesRes.data)
          ? (releasesRes.data as AppReleaseItem[]).map((item) => ({
              ...item,
              highlights_ar: normalizeHighlights(item.highlights_ar),
              highlights_en: normalizeHighlights(item.highlights_en),
            }))
          : [];

        const settingsMap: Record<string, string | null> = {};
        if (!settingsRes.error && Array.isArray(settingsRes.data)) {
          for (const row of settingsRes.data as Array<{
            key?: string;
            value?: string | null;
          }>) {
            if (row.key) settingsMap[row.key] = row.value ?? null;
          }
        }

        return {
          siteDownloadCount,
          downloadsBaseline,
          activeNotice,
          releasesTimeline,
          settingsMap,
        };
      } catch {
        return {
          siteDownloadCount: 0,
          downloadsBaseline: null as number | null,
          activeNotice: null as SiteNoticeItem | null,
          releasesTimeline: [] as AppReleaseItem[],
          settingsMap: {} as Record<string, string | null>,
        };
      }
    })(),
  ]);

  const githubDownloadCount = githubAggregate.totalApkDownloads;
  const siteDownloadCount = supabaseData.siteDownloadCount;
  const baseline = supabaseData.downloadsBaseline;

  const downloadCount = computePublicDownloadTotal({
    baseline,
    siteDownloadCount,
    githubDownloadCount,
  });

  const siteSettings = mapSettingsRowsToDynamicSiteSettings({
    settingsMap: supabaseData.settingsMap,
    downloadsBaseline: baseline,
    defaultGooglePlayUrl: siteConfig.googlePlayUrl,
    defaultAppStoreUrl: siteConfig.appStoreUrl,
  });

  return {
    downloadCount,
    siteDownloadCount,
    githubDownloadCount,
    activeNotice: supabaseData.activeNotice,
    releasesTimeline: supabaseData.releasesTimeline,
    siteSettings,
  };
}
