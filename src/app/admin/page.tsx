import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { siteConfig } from "@/config/site";
import { normalizeBlogPostRow } from "@/lib/blog";
import { getGitHubReleasesAggregate } from "@/lib/github-release";
import {
  AdminLogItem,
  AdminUserItem,
  AppReleaseItem,
  BlogPostItem,
  DownloadEventItem,
  DynamicSiteSettings,
  FeedbackItem,
  PageViewItem,
  SiteNoticeItem,
  hasServiceSupabaseEnv,
} from "@/lib/supabase/config";
import { getAdminAuthStatus } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authResult = await getAdminAuthStatus();
  if (authResult.status === "unauthenticated") {
    redirect("/admin/login");
  }
  if (authResult.status === "not_admin") {
    redirect("/admin/login?error=not_admin");
  }
  const auth = authResult;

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

  const feedbackItems = (feedbackRes.data ?? []) as FeedbackItem[];
  const postsSchemaMissing = Boolean(postsRes.error);
  const posts: BlogPostItem[] = (postsRes.data ?? []).map((row) =>
    normalizeBlogPostRow(row as Record<string, unknown>)
  );
  const settingsSchemaMissing = Boolean(settingsRes.error);
  const settingsMap: Record<string, string | null> = {};
  if (!settingsRes.error && Array.isArray(settingsRes.data)) {
    for (const row of settingsRes.data as Array<{
      key?: string;
      value?: string | null;
    }>) {
      if (row.key) settingsMap[row.key] = row.value ?? null;
    }
  }
  const siteSettings: DynamicSiteSettings = {
    downloadsBaseline:
      baselineRes.data && typeof baselineRes.data.value === "number"
        ? baselineRes.data.value
        : null,
    googlePlayUrl: settingsMap.google_play_url || siteConfig.googlePlayUrl,
    appStoreUrl: settingsMap.app_store_url || siteConfig.appStoreUrl,
    microsoftStoreUrl: settingsMap.microsoft_store_url || null,
    wingetCommand: settingsMap.winget_command || null,
    windowsSmartscreenHint:
      settingsMap.windows_smartscreen_hint === undefined
        ? true
        : settingsMap.windows_smartscreen_hint !== "false",
  };
  const releases = (releasesRes.data ?? []) as AppReleaseItem[];
  const notices = (noticesRes.data ?? []) as SiteNoticeItem[];
  const viewsSchemaMissing = Boolean(viewsRes.error);
  const pageViews = (viewsRes.data ?? []) as PageViewItem[];
  const totalSiteVisits =
    typeof viewsCountRes.count === "number"
      ? viewsCountRes.count
      : pageViews.length;
  const downloadEvents = (downloadsRes.data ?? []) as DownloadEventItem[];
  const totalSiteDownloads =
    typeof downloadsCountRes.count === "number"
      ? downloadsCountRes.count
      : downloadEvents.length;
  const adminLogs = (logsRes.data ?? []) as AdminLogItem[];
  const adminUsers = (adminsRes.data ?? [auth.admin]) as AdminUserItem[];

  return (
    <AdminDashboardClient
      serverRenderedAt={new Date().toISOString()}
      currentUserId={auth.admin.user_id}
      adminEmail={auth.admin.email}
      adminRole={auth.admin.role}
      hasServiceKey={hasServiceSupabaseEnv()}
      feedbackItems={feedbackItems}
      posts={posts}
      postsSchemaMissing={postsSchemaMissing}
      siteSettings={siteSettings}
      settingsSchemaMissing={settingsSchemaMissing}
      releases={releases}
      notices={notices}
      pageViews={pageViews}
      totalSiteVisits={totalSiteVisits}
      viewsSchemaMissing={viewsSchemaMissing}
      downloadEvents={downloadEvents}
      totalSiteDownloads={totalSiteDownloads}
      githubReleases={githubAggregate.releases}
      githubTotalDownloads={githubAggregate.totalApkDownloads}
      adminLogs={adminLogs}
      adminUsers={adminUsers}
    />
  );
}
