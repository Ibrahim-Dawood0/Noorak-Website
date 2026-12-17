import { normalizeBlogPostRow } from "@/features/blog/domain/blog-rules";
import { mapSettingsRowsToDynamicSiteSettings } from "@/features/site-settings/domain/settings-rules";
import type { GitHubReleaseSummaryItem } from "@/lib/github-release";
import type {
  AdminLogItem,
  AdminUserItem,
  AppReleaseItem,
  BlogPostItem,
  DownloadEventItem,
  DynamicSiteSettings,
  FeedbackItem,
  PageViewItem,
  SiteNoticeItem,
} from "@/shared/domain/entities";

export interface AdminDashboardSnapshot {
  serverRenderedAt: string;
  feedbackItems: FeedbackItem[];
  posts: BlogPostItem[];
  postsSchemaMissing: boolean;
  siteSettings: DynamicSiteSettings;
  settingsSchemaMissing: boolean;
  releases: AppReleaseItem[];
  notices: SiteNoticeItem[];
  pageViews: PageViewItem[];
  totalSiteVisits: number;
  viewsSchemaMissing: boolean;
  downloadEvents: DownloadEventItem[];
  totalSiteDownloads: number;
  githubReleases: GitHubReleaseSummaryItem[];
  githubTotalDownloads: number;
  adminLogs: AdminLogItem[];
  adminUsers: AdminUserItem[];
}

export interface RawAdminDashboardData {
  feedbackRows: FeedbackItem[];
  postRows: Record<string, unknown>[];
  postsSchemaMissing: boolean;
  downloadsBaseline: number | null;
  settingsRows: Array<{ key?: string; value?: string | null }>;
  settingsSchemaMissing: boolean;
  releases: AppReleaseItem[];
  notices: SiteNoticeItem[];
  pageViews: PageViewItem[];
  totalSiteVisitsCount: number | null;
  viewsSchemaMissing: boolean;
  downloadEvents: DownloadEventItem[];
  totalSiteDownloadsCount: number | null;
  githubReleases: GitHubReleaseSummaryItem[];
  githubTotalDownloads: number;
  adminLogs: AdminLogItem[];
  adminUsers: AdminUserItem[];
}

export function buildAdminDashboardSnapshot(params: {
  raw: RawAdminDashboardData;
  defaultGooglePlayUrl: string | null;
  defaultAppStoreUrl: string | null;
  nowIso?: string;
}): AdminDashboardSnapshot {
  const { raw } = params;
  const posts = raw.postRows.map((row) => normalizeBlogPostRow(row));

  const settingsMap: Record<string, string | null> = {};
  if (!raw.settingsSchemaMissing && Array.isArray(raw.settingsRows)) {
    for (const row of raw.settingsRows) {
      if (row.key) settingsMap[row.key] = row.value ?? null;
    }
  }

  const siteSettings = mapSettingsRowsToDynamicSiteSettings({
    settingsMap,
    downloadsBaseline: raw.downloadsBaseline,
    defaultGooglePlayUrl: params.defaultGooglePlayUrl,
    defaultAppStoreUrl: params.defaultAppStoreUrl,
  });

  return {
    serverRenderedAt: params.nowIso ?? new Date().toISOString(),
    feedbackItems: raw.feedbackRows,
    posts,
    postsSchemaMissing: raw.postsSchemaMissing,
    siteSettings,
    settingsSchemaMissing: raw.settingsSchemaMissing,
    releases: raw.releases,
    notices: raw.notices,
    pageViews: raw.pageViews,
    totalSiteVisits:
      typeof raw.totalSiteVisitsCount === "number"
        ? raw.totalSiteVisitsCount
        : raw.pageViews.length,
    viewsSchemaMissing: raw.viewsSchemaMissing,
    downloadEvents: raw.downloadEvents,
    totalSiteDownloads:
      typeof raw.totalSiteDownloadsCount === "number"
        ? raw.totalSiteDownloadsCount
        : raw.downloadEvents.length,
    githubReleases: raw.githubReleases,
    githubTotalDownloads: raw.githubTotalDownloads,
    adminLogs: raw.adminLogs,
    adminUsers: raw.adminUsers,
  };
}
