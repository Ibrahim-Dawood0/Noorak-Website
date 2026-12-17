"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  ChevronDown,
  ExternalLink,
  Eye,
  GitBranch,
  Globe,
  KeyRound,
  LayoutDashboard,
  LogOut,
  LucideIcon,
  Menu,
  MessageSquare,
  PanelRightClose,
  PanelRightOpen,
  RefreshCw,
  Shield,
  Sliders,
  Users,
  X,
} from "lucide-react";
import { RubElHizbMark } from "@/components/GeometricMotifs";
import { GitHubReleaseSummaryItem } from "@/lib/github-release";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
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
} from "@/lib/supabase/config";
import {
  ADMIN_FOCUS_RING,
  ADMIN_SECONDARY_BTN,
  AdminToast,
  ToastType,
  ToastViewport,
} from "./AdminUi";
import { DownloadsTab } from "./DownloadsTab";
import { FeedbackTab } from "./FeedbackTab";
import { LogsTab } from "./LogsTab";
import { NoticesTab } from "./NoticesTab";
import { AdminSectionId, OverviewTab } from "./OverviewTab";
import { PostsTab } from "./PostsTab";
import { ReleasesTab } from "./ReleasesTab";
import { SeoHealthTab } from "./SeoHealthTab";
import { SettingsTab } from "./SettingsTab";
import { TeamAccountTab } from "./TeamAccountTab";
import { VisitsTab } from "./VisitsTab";

interface AdminDashboardClientProps {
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

interface NavItemConfig {
  id: AdminSectionId;
  label: string;
  icon: LucideIcon;
  badge?: number;
  badgeTone?: "gold" | "emerald" | "default";
}

interface NavGroupConfig {
  index: string;
  title: string;
  items: NavItemConfig[];
}

const VALID_TAB_IDS = new Set<AdminSectionId>([
  "overview",
  "visits",
  "feedback",
  "posts",
  "releases",
  "downloads",
  "notices",
  "seo",
  "settings",
  "logs",
  "team",
]);

const SIDEBAR_COLLAPSED_STORAGE_KEY = "noorak_admin_sidebar_collapsed";
const SIDEBAR_GROUPS_STORAGE_KEY = "noorak_admin_sidebar_collapsed_groups";
const STORAGE_CHANGE_EVENT = "noorak-admin-sidebar-storage";

function subscribeSidebarStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_CHANGE_EVENT, callback);
  };
}

function getCollapsedSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function getGroupsJsonSnapshot(): string {
  try {
    return window.localStorage.getItem(SIDEBAR_GROUPS_STORAGE_KEY) || "{}";
  } catch {
    return "{}";
  }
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
}: {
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
}) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarCollapsed = useSyncExternalStore(
    subscribeSidebarStorage,
    getCollapsedSnapshot,
    () => false
  );
  const collapsedGroupsJson = useSyncExternalStore(
    subscribeSidebarStorage,
    getGroupsJsonSnapshot,
    () => "{}"
  );
  const collapsedGroups = useMemo(() => {
    try {
      const parsed = JSON.parse(collapsedGroupsJson) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, boolean>;
      }
    } catch {
      // Ignore malformed storage
    }
    return {};
  }, [collapsedGroupsJson]);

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

  const writeCollapsedGroups = (next: Record<string, boolean>) => {
    try {
      window.localStorage.setItem(
        SIDEBAR_GROUPS_STORAGE_KEY,
        JSON.stringify(next)
      );
      window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
    } catch {
      // Ignore storage errors
    }
  };

  const toggleSidebarCollapsed = () => {
    const next = !sidebarCollapsed;
    try {
      window.localStorage.setItem(
        SIDEBAR_COLLAPSED_STORAGE_KEY,
        next ? "1" : "0"
      );
      window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
    } catch {
      // Ignore storage errors
    }
  };

  const toggleGroup = (index: string) => {
    writeCollapsedGroups({ ...collapsedGroups, [index]: !collapsedGroups[index] });
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  };

  const navGroups: NavGroupConfig[] = [
    {
      index: "01",
      title: "القيادة والقياس",
      items: [
        { id: "overview", label: "نظرة عامة", icon: LayoutDashboard },
        { id: "visits", label: "الزيارات والمشاهدات", icon: Eye },
        { id: "downloads", label: "إحصائيات التحميل", icon: BarChart3 },
      ],
    },
    {
      index: "02",
      title: "المحتوى والجمهور",
      items: [
        {
          id: "feedback",
          label: "البلاغات والشكاوى",
          icon: MessageSquare,
          badge: newFeedbackCount > 0 ? newFeedbackCount : undefined,
          badgeTone: "gold",
        },
        {
          id: "posts",
          label: "المقالات والمدونة",
          icon: BookOpen,
          badge: posts.length > 0 ? posts.length : undefined,
        },
        {
          id: "notices",
          label: "شريط التنبيهات",
          icon: Bell,
          badge: activeNoticesCount > 0 ? activeNoticesCount : undefined,
          badgeTone: "emerald",
        },
      ],
    },
    {
      index: "03",
      title: "التوزيع والظهور",
      items: [
        {
          id: "releases",
          label: "Timeline الإصدارات",
          icon: GitBranch,
          badge: releases.length > 0 ? releases.length : undefined,
        },
        { id: "seo", label: "صحة الـ SEO والروابط", icon: Globe },
      ],
    },
    {
      index: "04",
      title: "الإدارة والأمان",
      items: [
        ...(isOwner
          ? [
              {
                id: "settings" as AdminSectionId,
                label: "إعدادات المتاجر والعداد",
                icon: Sliders,
              },
            ]
          : []),
        {
          id: "logs",
          label: "سجل النشاطات",
          icon: Activity,
          badge: adminLogs.length > 0 ? adminLogs.length : undefined,
        },
        {
          id: "team",
          label: isOwner ? "فريق الإدارة والحساب" : "تغيير كلمة المرور",
          icon: isOwner ? Users : KeyRound,
        },
      ],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);
  const activeNav = allNavItems.find((item) => item.id === activeTab) ?? allNavItems[0];

  const handleSelectTab = (tab: AdminSectionId) => {
    const targetGroup = navGroups.find((g) =>
      g.items.some((item) => item.id === tab)
    );
    if (targetGroup && collapsedGroups[targetGroup.index]) {
      writeCollapsedGroups({ ...collapsedGroups, [targetGroup.index]: false });
    }
    onSelectTab(tab);
    setSidebarOpen(false);
  };

  const renderSidebarContent = (compact: boolean) => (
    <div
      className={`flex h-full flex-col justify-between overflow-y-auto ${
        compact ? "px-2.5 py-4" : "p-4"
      }`}
    >
      <div>
        {/* Brand Monument & Collapse Toggle */}
        <div
          className={`flex items-center border-b border-[#D8B467]/18 pb-4 ${
            compact ? "flex-col gap-2.5" : "justify-between gap-2"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#D8B467]/45 bg-[#0D1E18] p-0.5 shadow-[inset_0_1px_0_rgba(245,223,164,0.2)]">
              <Image
                src="/images/app_logo.png"
                alt="نُورَك"
                width={40}
                height={40}
                className="h-full w-full rounded-lg object-cover"
              />
            </div>
            {!compact && (
              <div>
                <p className="font-sacred text-base font-bold text-[#F4EFE4]">
                  نُورَك
                </p>
                <p className="text-[11px] font-medium text-[#D8B467]">
                  لوحة القيادة
                </p>
              </div>
            )}
          </div>

          {/* Desktop Icon-Rail Toggle */}
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            aria-expanded={!sidebarCollapsed}
            aria-label={
              compact
                ? "توسيع الشريط الجانبي"
                : "طي الشريط الجانبي للأيقونات فقط"
            }
            title={
              compact
                ? "توسيع الشريط الجانبي"
                : "طي الشريط الجانبي للأيقونات فقط"
            }
            className={`hidden min-h-9 min-w-9 items-center justify-center rounded-xl border border-[#D8B467]/25 bg-[#0D1915] text-[#D8B467] transition-colors hover:border-[#D8B467]/55 hover:bg-[#132922] lg:inline-flex ${ADMIN_FOCUS_RING}`}
          >
            {compact ? (
              <PanelRightOpen className="h-4 w-4" />
            ) : (
              <PanelRightClose className="h-4 w-4" />
            )}
          </button>

          {/* Mobile Drawer Close */}
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="إغلاق القائمة"
            className={`flex min-h-10 min-w-10 items-center justify-center rounded-xl text-[#92A49B] hover:bg-white/5 lg:hidden ${ADMIN_FOCUS_RING}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* User Role Card */}
        {compact ? (
          <div
            title={`${adminEmail} (${adminRole})`}
            className="mx-auto mt-3.5 flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8B467]/25 bg-[#07100D]"
          >
            <div className="relative">
              <Shield
                className={`h-4 w-4 ${
                  isOwner ? "text-[#D8B467]" : "text-[#8CD9C3]"
                }`}
              />
              <span className="absolute -top-0.5 -end-1 h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-[#D8B467]/20 bg-[#07100D] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Shield
                  className={`h-4 w-4 shrink-0 ${
                    isOwner ? "text-[#D8B467]" : "text-[#8CD9C3]"
                  }`}
                />
                <span
                  className={`rounded-sm px-1.5 py-0.5 font-latin text-[10px] font-bold uppercase ${
                    isOwner
                      ? "bg-[#D8B467]/18 text-[#F5DFA4]"
                      : "bg-[#2A8772]/25 text-[#8CD9C3]"
                  }`}
                >
                  {adminRole}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] text-[#8CD9C3]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                متصل
              </span>
            </div>
            <p
              dir="ltr"
              className="font-latin mt-1.5 truncate text-xs font-medium text-[#E2E8E5]"
            >
              {adminEmail}
            </p>
          </div>
        )}

        {/* Grouped Navigation (4 Numbered Collapsible Sections in Expanded Mode / Hairline-Separated Icons in Compact Rail) */}
        <nav
          aria-label="أقسام لوحة الإدارة"
          className={compact ? "mt-4 space-y-1.5" : "mt-5 space-y-3"}
        >
          {navGroups.map((group, groupIdx) => {
            const isGroupCollapsed = !compact && Boolean(collapsedGroups[group.index]);
            const alertCount = group.items.reduce((sum, item) => {
              if (item.badgeTone === "gold" || item.badgeTone === "emerald") {
                return sum + (item.badge ?? 0);
              }
              return sum;
            }, 0);

            return (
              <div key={group.index} className="space-y-1">
                {compact ? (
                  groupIdx > 0 && (
                    <div
                      aria-hidden="true"
                      className="mx-auto my-2 h-px w-8 bg-[#D8B467]/18"
                    />
                  )
                ) : (
                  <button
                    type="button"
                    aria-expanded={!isGroupCollapsed}
                    onClick={() => toggleGroup(group.index)}
                    className={`flex min-h-8 w-full items-center gap-2 rounded-lg px-2 py-1 text-start transition-colors hover:bg-white/[0.03] ${ADMIN_FOCUS_RING}`}
                  >
                    <span className="font-latin text-[10px] font-bold tracking-wider text-[#D8B467]/80 tabular-nums">
                      {group.index}
                    </span>
                    <span className="text-[10.5px] font-bold tracking-wide text-[#8EA298]">
                      {group.title}
                    </span>
                    <span className="h-px flex-1 bg-[#D8B467]/12" />
                    {isGroupCollapsed && alertCount > 0 && (
                      <span className="font-latin rounded-sm border border-[#D8B467]/35 bg-[#D8B467]/15 px-1.5 py-0.5 text-[9.5px] font-extrabold tabular-nums text-[#F5DFA4]">
                        {alertCount}
                      </span>
                    )}
                    <ChevronDown
                      className={`h-3.5 w-3.5 shrink-0 text-[#7D8F87] transition-transform duration-200 ${
                        isGroupCollapsed ? "rotate-90" : "rotate-0"
                      }`}
                    />
                  </button>
                )}

                {!isGroupCollapsed &&
                  group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    const itemTitle =
                      item.badge !== undefined
                        ? `${item.label} (${item.badge})`
                        : item.label;

                    if (compact) {
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-current={active ? "page" : undefined}
                          aria-label={itemTitle}
                          title={itemTitle}
                          onClick={() => handleSelectTab(item.id)}
                          className={`relative mx-auto flex h-11 w-11 items-center justify-center rounded-xl border transition-all ${ADMIN_FOCUS_RING} ${
                            active
                              ? "border-[#D8B467]/60 bg-gradient-to-b from-[#216E5C] to-[#13473B] text-[#F5DFA4] shadow-[inset_0_1px_0_rgba(245,223,164,0.22)]"
                              : "border-transparent text-[#9FB0A8] hover:border-[#D8B467]/25 hover:bg-white/[0.04] hover:text-[#F5DFA4]"
                          }`}
                        >
                          <Icon className="h-[18px] w-[18px]" />
                          {item.badge !== undefined && (
                            <span
                              className={`font-latin absolute -top-1 -end-1 flex h-4 min-w-4 items-center justify-center rounded-sm px-1 text-[9px] font-extrabold tabular-nums ${
                                item.badgeTone === "emerald"
                                  ? "border border-[#2A8772]/60 bg-[#0D261F] text-[#8CD9C3]"
                                  : "border border-[#D8B467]/60 bg-[#1B160B] text-[#F5DFA4]"
                              }`}
                            >
                              {item.badge > 99 ? "99+" : item.badge}
                            </span>
                          )}
                        </button>
                      );
                    }

                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-current={active ? "page" : undefined}
                        onClick={() => handleSelectTab(item.id)}
                        className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${ADMIN_FOCUS_RING} ${
                          active
                            ? "border-[#D8B467]/50 bg-gradient-to-b from-[#216E5C] to-[#13473B] text-[#F5DFA4] shadow-[inset_0_1px_0_rgba(245,223,164,0.22)]"
                            : "border-transparent text-[#9FB0A8] hover:border-[#D8B467]/20 hover:bg-white/[0.03] hover:text-[#F2EFE9]"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? "text-[#F5DFA4]" : "text-[#92A49B]"
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge !== undefined && (
                          <span
                            className={`font-latin shrink-0 rounded-sm px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                              active
                                ? "bg-black/30 text-[#F5DFA4]"
                                : item.badgeTone === "gold"
                                  ? "border border-[#D8B467]/35 bg-[#D8B467]/12 text-[#F5DFA4]"
                                  : item.badgeTone === "emerald"
                                    ? "border border-[#2A8772]/45 bg-[#112E25] text-[#8CD9C3]"
                                    : "bg-[#07100D] text-[#D8B467]"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Bottom Actions */}
      <div className="mt-6 space-y-2 border-t border-[#D8B467]/15 pt-4">
        {compact ? (
          <>
            <Link
              href="/"
              aria-label="العودة للموقع الرئيسي"
              title="العودة للموقع الرئيسي"
              className={`${ADMIN_SECONDARY_BTN} mx-auto h-11 w-11 px-0`}
            >
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              aria-label="تسجيل الخروج"
              title="تسجيل الخروج"
              className={`mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 text-[#FCA5A5] transition-colors hover:bg-[#EF4444]/20 ${ADMIN_FOCUS_RING}`}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </>
        ) : (
          <>
            <Link href="/" className={`${ADMIN_SECONDARY_BTN} w-full`}>
              <ArrowRight className="h-3.5 w-3.5" />
              <span>العودة للموقع الرئيسي</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className={`flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 text-xs font-semibold text-[#FCA5A5] transition-colors hover:bg-[#EF4444]/20 ${ADMIN_FOCUS_RING}`}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>تسجيل الخروج</span>
            </button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div dir="rtl" className="min-h-screen bg-[#07100D] text-[#F2EFE9] lg:flex">
      {/* Desktop Sticky Sidebar (Expandable <-> Icon-Only Rail) */}
      <aside
        className={`hidden shrink-0 border-e border-[#D8B467]/20 bg-[#060E0B] transition-[width] duration-200 lg:sticky lg:top-0 lg:block lg:h-screen ${
          sidebarCollapsed ? "w-[78px]" : "w-72"
        }`}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      {/* Mobile Sidebar Backdrop & Drawer (Always Full Width with Labels) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="h-full w-72 border-e border-[#D8B467]/25 bg-[#060E0B]"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="min-w-0 flex-1">
        {/* Crisp Obsidian Sticky Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#D8B467]/18 bg-[#060E0B]/96 px-5 py-3.5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="فتح قائمة الإدارة"
              className={`flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#D8B467]/30 bg-[#0D1915] text-[#E5C67E] lg:hidden ${ADMIN_FOCUS_RING}`}
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex min-w-0 items-center gap-2.5">
              <RubElHizbMark className="h-3.5 w-3.5 shrink-0 text-[#D8B467]" />
              <h1 className="font-sacred truncate text-xl font-bold text-[#F4EFE4] sm:text-2xl">
                {activeNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {newFeedbackCount > 0 && activeTab !== "feedback" && (
              <button
                type="button"
                onClick={() => onSelectTab("feedback")}
                className={`hidden min-h-10 items-center gap-1.5 rounded-xl border border-[#D8B467]/40 bg-[#D8B467]/12 px-3 text-xs font-semibold text-[#F5DFA4] transition-colors hover:bg-[#D8B467]/20 sm:inline-flex ${ADMIN_FOCUS_RING}`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>
                  <strong className="font-latin tabular-nums">{newFeedbackCount}</strong>{" "}
                  بلاغ جديد
                </span>
              </button>
            )}

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className={`${ADMIN_SECONDARY_BTN} hidden sm:inline-flex`}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>معاينة الموقع</span>
            </a>

            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className={`${ADMIN_SECONDARY_BTN} min-h-10 px-3`}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">تحديث</span>
            </button>
          </div>
        </header>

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
      if (param && VALID_TAB_IDS.has(param as AdminSectionId)) {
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
