import { siteConfig } from "@/config/site";
import { getGitHubReleasesAggregate } from "@/lib/github-release";
import type {
  AdminLogItem,
  AdminUserItem,
  AppReleaseItem,
  DownloadEventItem,
  FeedbackItem,
  PageViewItem,
  SiteNoticeItem,
} from "@/shared/domain/entities";
import type { AdminAuthResult } from "@/shared/infra/supabase/server";
import {
  AdminDashboardSnapshot,
  buildAdminDashboardSnapshot,
} from "../application/get-admin-dashboard-snapshot";

type AuthorizedAdmin = Extract<AdminAuthResult, { status: "authorized" }>;

export async function getAdminDashboardSnapshot(
  auth: AuthorizedAdmin
): Promise<AdminDashboardSnapshot> {
  const isOwner = auth.admin.role === "owner";

  const [
    feedbackRes,
    postsRes,
    baselineRes,
    settingsRes,
    releasesRes,
    noticesRes,
    viewsRes,
    viewsCountRes,
    downloadsRes,
    downloadsCountRes,
    githubAggregate,
    logsRes,
    adminsRes,
  ] = await Promise.all([
    auth.supabase
      .from("feedback")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200),
    auth.supabase
      .from("blog_posts")
      .select("*")
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(100),
    auth.supabase
      .from("site_counters")
      .select("value")
      .eq("key", "downloads_baseline")
      .maybeSingle(),
    auth.supabase.from("site_settings").select("key, value"),
    auth.supabase
      .from("app_releases")
      .select("*")
      .order("released_at", { ascending: false })
      .limit(100),
    auth.supabase
      .from("site_notices")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
    auth.supabase
      .from("page_views")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5000),
    auth.supabase
      .from("page_views")
      .select("*", { count: "exact", head: true }),
    auth.supabase
      .from("download_events")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000),
    auth.supabase
      .from("download_events")
      .select("*", { count: "exact", head: true }),
    getGitHubReleasesAggregate(),
    auth.supabase
      .from("admin_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200),
    isOwner
      ? auth.supabase
          .from("admin_users")
          .select("user_id, email, role, created_at")
          .order("created_at", { ascending: true })
      : Promise.resolve({ data: [auth.admin] }),
  ]);

  return buildAdminDashboardSnapshot({
    raw: {
      feedbackRows: (feedbackRes.data ?? []) as FeedbackItem[],
      postRows: (postsRes.data ?? []) as Record<string, unknown>[],
      postsSchemaMissing: Boolean(postsRes.error),
      downloadsBaseline:
        baselineRes.data && typeof baselineRes.data.value === "number"
          ? baselineRes.data.value
          : null,
      settingsRows: (settingsRes.data ?? []) as Array<{
        key?: string;
        value?: string | null;
      }>,
      settingsSchemaMissing: Boolean(settingsRes.error),
      releases: (releasesRes.data ?? []) as AppReleaseItem[],
      notices: (noticesRes.data ?? []) as SiteNoticeItem[],
      pageViews: (viewsRes.data ?? []) as PageViewItem[],
      totalSiteVisitsCount: viewsCountRes.count ?? null,
      viewsSchemaMissing: Boolean(viewsRes.error),
      downloadEvents: (downloadsRes.data ?? []) as DownloadEventItem[],
      totalSiteDownloadsCount: downloadsCountRes.count ?? null,
      githubReleases: githubAggregate.releases,
      githubTotalDownloads: githubAggregate.totalApkDownloads,
      adminLogs: (logsRes.data ?? []) as AdminLogItem[],
      adminUsers: (adminsRes.data ?? [auth.admin]) as AdminUserItem[],
    },
    defaultGooglePlayUrl: siteConfig.googlePlayUrl,
    defaultAppStoreUrl: siteConfig.appStoreUrl,
  });
}
