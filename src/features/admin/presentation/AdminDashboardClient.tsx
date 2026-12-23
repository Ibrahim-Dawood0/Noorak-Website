"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  AdminToast,
  ToastType,
  ToastViewport,
} from "@/features/admin/presentation/AdminUi";
import { LogsTab } from "@/features/admin/presentation/LogsTab";
import { AdminSectionId, OverviewTab } from "@/features/admin/presentation/OverviewTab";
import { SeoHealthTab } from "@/features/admin/presentation/SeoHealthTab";
import { TeamAccountTab } from "@/features/admin/presentation/TeamAccountTab";
import { VisitsTab } from "@/features/analytics/presentation/VisitsTab";
import { PostsTab } from "@/features/blog/presentation/PostsTab";
import { DownloadsTab } from "@/features/downloads/presentation/DownloadsTab";
import { FeedbackTab } from "@/features/feedback/presentation/FeedbackTab";
import { ReleasesTab } from "@/features/releases/presentation/ReleasesTab";
import { NoticesTab } from "@/features/site-settings/presentation/NoticesTab";
import { SettingsTab } from "@/features/site-settings/presentation/SettingsTab";
import type { GitHubReleaseSummaryItem } from "@/lib/github-release";
import type {
  AdminLogItem,
  AdminRole,
  AdminUserItem,
  AppReleaseItem,
  BlogPostItem,
  DownloadEventItem,
  DynamicSiteSettings,
  FeedbackItem,
  PageViewItem,
  SiteNoticeItem,
} from "@/shared/domain/entities";
import { createSupabaseBrowserClient } from "@/shared/infra/supabase/client";
import { AdminHeaderBar } from "./AdminHeaderBar";
import { AdminSidebar } from "./AdminSidebar";
import { buildAdminNavGroups, VALID_ADMIN_TAB_IDS } from "./admin-nav-config";
import { useAdminSidebarPrefs } from "./useAdminSidebarPrefs";

export interface AdminDashboardClientProps {
  serverRenderedAt: string;
  currentUserId: string;
  adminEmail: string;
  adminRole: AdminRole;
  hasServiceKey: boolean;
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

interface AdminWorkspaceProps {
  activeTab: AdminSectionId;
  onSelectTab: (tab: AdminSectionId) => void;
  onNotify: (type: ToastType, message: string) => void;
  onRefresh: () => void;
  refreshing: boolean;
  currentUserId: string;
  adminEmail: string;
  adminRole: AdminRole;
  hasServiceKey: boolean;
  initialFeedback: FeedbackItem[];
  initialPosts: BlogPostItem[];
  postsSchemaMissing: boolean;
  initialSiteSettings: DynamicSiteSettings;
  settingsSchemaMissing: boolean;
  initialReleases: AppReleaseItem[];
  initialNotices: SiteNoticeItem[];
  pageViews: PageViewItem[];
  totalSiteVisits: number;
  viewsSchemaMissing: boolean;
  downloadEvents: DownloadEventItem[];
  totalSiteDownloads: number;
  githubReleases: GitHubReleaseSummaryItem[];
  githubTotalDownloads: number;
  adminLogs: AdminLogItem[];
  initialAdmins: AdminUserItem[];
}

function AdminWorkspace({
  activeTab,
  onSelectTab,
  onNotify,
  onRefresh,
  refreshing,
  currentUserId,
  adminEmail,
  adminRole,
  hasServiceKey,
  initialFeedback,
  initialPosts,
  postsSchemaMissing,
  initialSiteSettings,
  settingsSchemaMissing,
  initialReleases,
  initialNotices,
  pageViews,
  totalSiteVisits,
  viewsSchemaMissing,
  downloadEvents,
  totalSiteDownloads,
  githubReleases,
  githubTotalDownloads,
  adminLogs,
  initialAdmins,
}: AdminWorkspaceProps) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const {
    sidebarCollapsed,
    collapsedGroups,
    toggleSidebarCollapsed,
    toggleGroup,
    expandGroup,
  } = useAdminSidebarPrefs();

  const [feedbackItems, setFeedbackItems] = useState<FeedbackItem[]>(initialFeedback);
  const [posts, setPosts] = useState<BlogPostItem[]>(initialPosts);
  const [editPostRequest, setEditPostRequest] = useState<{
    post: BlogPostItem;
    nonce: number;
  } | null>(null);
  const [siteSettings, setSiteSettings] =
    useState<DynamicSiteSettings>(initialSiteSettings);
  const [releases, setReleases] = useState<AppReleaseItem[]>(initialReleases);
  const [notices, setNotices] = useState<SiteNoticeItem[]>(initialNotices);
  const [admins, setAdmins] = useState<AdminUserItem[]>(initialAdmins);

  const isOwner = adminRole === "owner";
  const newFeedbackCount = feedbackItems.filter((f) => f.status === "new").length;
  const activeNoticesCount = notices.filter((n) => n.is_active).length;

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  };

  const navGroups = buildAdminNavGroups({
    isOwner,
    newFeedbackCount,
    postsCount: posts.length,
    activeNoticesCount,
    releasesCount: releases.length,
    logsCount: adminLogs.length,
  });

  const allNavItems = navGroups.flatMap((g) => g.items);
  const activeNav = allNavItems.find((item) => item.id === activeTab) ?? allNavItems[0];

  const handleSelectTab = (tab: AdminSectionId) => {
    const targetGroup = navGroups.find((g) =>
      g.items.some((item) => item.id === tab)
    );
    if (targetGroup) {
      expandGroup(targetGroup.index);
    }
    onSelectTab(tab);
    setSidebarOpen(false);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#07100D] text-[#F2EFE9] lg:flex">
      <AdminSidebar
        activeTab={activeTab}
        navGroups={navGroups}
        adminEmail={adminEmail}
        adminRole={adminRole}
        isOwner={isOwner}
        sidebarOpen={sidebarOpen}
        sidebarCollapsed={sidebarCollapsed}
        collapsedGroups={collapsedGroups}
        onCloseMobile={() => setSidebarOpen(false)}
        onToggleCollapsed={toggleSidebarCollapsed}
        onToggleGroup={toggleGroup}
        onSelectTab={handleSelectTab}
        onSignOut={handleSignOut}
      />

      {/* Main Content Area */}
      <div className="min-w-0 flex-1">
        <AdminHeaderBar
          activeLabel={activeNav.label}
          activeTab={activeTab}
          newFeedbackCount={newFeedbackCount}
          refreshing={refreshing}
          onOpenMobileMenu={() => setSidebarOpen(true)}
          onSelectTab={onSelectTab}
          onRefresh={onRefresh}
        />

        <main className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
          {activeTab === "overview" && (
            <OverviewTab
              adminEmail={adminEmail}
              feedbackItems={feedbackItems}
              posts={posts}
              releases={releases}
              notices={notices}
              pageViews={pageViews}
              totalSiteVisits={totalSiteVisits}
              downloadEvents={downloadEvents}
              totalSiteDownloads={totalSiteDownloads}
              githubReleases={githubReleases}
              githubTotalDownloads={githubTotalDownloads}
              adminLogs={adminLogs}
              onNavigate={onSelectTab}
            />
          )}
          {activeTab === "visits" && (
            <VisitsTab
              pageViews={pageViews}
              totalSiteVisits={totalSiteVisits}
              downloadEvents={downloadEvents}
              schemaMissing={viewsSchemaMissing}
              onNotify={onNotify}
            />
          )}
          {activeTab === "feedback" && (
            <FeedbackTab
              items={feedbackItems}
              onItemsChange={setFeedbackItems}
              onNotify={onNotify}
            />
          )}
          {activeTab === "posts" && (
            <PostsTab
              key={
                editPostRequest
                  ? `${editPostRequest.post.id}-${editPostRequest.nonce}`
                  : "default"
              }
              posts={posts}
              schemaMissing={postsSchemaMissing}
              initialPostToEdit={editPostRequest?.post ?? null}
              onPostsChange={setPosts}
              onNotify={onNotify}
            />
          )}
          {activeTab === "releases" && (
            <ReleasesTab
              releases={releases}
              githubReleases={githubReleases}
              onReleasesChange={setReleases}
              onNotify={onNotify}
            />
          )}
          {activeTab === "downloads" && (
            <DownloadsTab
              totalSiteDownloads={totalSiteDownloads}
              events={downloadEvents}
              githubReleases={githubReleases}
              githubTotalDownloads={githubTotalDownloads}
              onNotify={onNotify}
            />
          )}
          {activeTab === "notices" && (
            <NoticesTab
              notices={notices}
              onNoticesChange={setNotices}
              onNotify={onNotify}
            />
          )}
          {activeTab === "seo" && (
            <SeoHealthTab
              posts={posts}
              onNotify={onNotify}
              onEditPost={(post) => {
                setEditPostRequest({ post, nonce: Date.now() });
                onSelectTab("posts");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          )}
          {activeTab === "settings" && isOwner && (
            <SettingsTab
              settings={siteSettings}
              schemaMissing={settingsSchemaMissing}
              onSettingsChange={setSiteSettings}
              onNotify={onNotify}
            />
          )}
          {activeTab === "logs" && (
            <LogsTab logs={adminLogs} currentRole={adminRole} />
          )}
          {activeTab === "team" && (
            <TeamAccountTab
              currentUserId={currentUserId}
              currentEmail={adminEmail}
              currentRole={adminRole}
              admins={admins}
              hasServiceKey={hasServiceKey}
              onAdminsChange={setAdmins}
              onNotify={onNotify}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export function AdminDashboardClient(props: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminSectionId>("overview");
  const [toasts, setToasts] = useState<AdminToast[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Sync URL ?tab=... without causing SSR hydration mismatch
  useEffect(() => {
    const syncFromLocation = () => {
      const param = new URLSearchParams(window.location.search).get("tab");
      if (param && VALID_ADMIN_TAB_IDS.has(param as AdminSectionId)) {
        const candidate = param as AdminSectionId;
        if (candidate === "settings" && props.adminRole !== "owner") {
          setActiveTab("overview");
        } else {
          setActiveTab(candidate);
        }
      }
    };
    syncFromLocation();
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, [props.adminRole]);

  const selectTab = useCallback((next: AdminSectionId) => {
    setActiveTab(next);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (next === "overview") {
        url.searchParams.delete("tab");
      } else {
        url.searchParams.set("tab", next);
      }
      window.history.replaceState(null, "", url.toString());
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((type: ToastType, message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => {
      setRefreshing(false);
      notify("info", "تم تحديث بيانات اللوحة.");
    }, 600);
  }, [router, notify]);

  return (
    <>
      <AdminWorkspace
        key={props.serverRenderedAt}
        activeTab={activeTab}
        onSelectTab={selectTab}
        onNotify={notify}
        onRefresh={handleRefresh}
        refreshing={refreshing}
        currentUserId={props.currentUserId}
        adminEmail={props.adminEmail}
        adminRole={props.adminRole}
        hasServiceKey={props.hasServiceKey}
        initialFeedback={props.feedbackItems}
        initialPosts={props.posts}
        postsSchemaMissing={props.postsSchemaMissing}
        initialSiteSettings={props.siteSettings}
        settingsSchemaMissing={props.settingsSchemaMissing}
        initialReleases={props.releases}
        initialNotices={props.notices}
        pageViews={props.pageViews}
        totalSiteVisits={props.totalSiteVisits}
        viewsSchemaMissing={props.viewsSchemaMissing}
        downloadEvents={props.downloadEvents}
        totalSiteDownloads={props.totalSiteDownloads}
        githubReleases={props.githubReleases}
        githubTotalDownloads={props.githubTotalDownloads}
        adminLogs={props.adminLogs}
        initialAdmins={props.adminUsers}
      />
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
