"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpLeft,
  Bell,
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  GitBranch,
  Globe,
  MessageSquare,
} from "lucide-react";
import {
  RubElHizbMark,
  SANCTUARY_PRIMARY_CTA,
} from "@/shared/ui/GeometricMotifs";
import { GitHubReleaseSummaryItem } from "@/lib/github-release";
import {
  AdminLogItem,
  AppReleaseItem,
  BlogPostItem,
  DownloadEventItem,
  FeedbackItem,
  PageViewItem,
  SiteNoticeItem,
} from "@/shared/domain/entities";
import {
  ADMIN_FOCUS_RING,
  ADMIN_SECONDARY_BTN,
  AdminFilterPills,
  AdminPanel,
  AdminStatPlaque,
  DailyMetricChart,
} from "./AdminUi";

export type AdminSectionId =
  | "overview"
  | "visits"
  | "feedback"
  | "posts"
  | "releases"
  | "downloads"
  | "notices"
  | "seo"
  | "settings"
  | "logs"
  | "team";

interface OverviewTabProps {
  adminEmail: string;
  feedbackItems: FeedbackItem[];
  posts: BlogPostItem[];
  releases: AppReleaseItem[];
  notices: SiteNoticeItem[];
  pageViews: PageViewItem[];
  totalSiteVisits: number;
  downloadEvents: DownloadEventItem[];
  totalSiteDownloads: number;
  githubReleases: GitHubReleaseSummaryItem[];
  githubTotalDownloads: number;
  adminLogs: AdminLogItem[];
  onNavigate: (tab: AdminSectionId) => void;
}

type PulseMode = "visits" | "downloads" | "both";

const FEEDBACK_STATUS_AR: Record<FeedbackItem["status"], string> = {
  new: "جديد",
  reviewing: "قيد المراجعة",
  resolved: "تم الحل",
  archived: "مؤرشف",
};

const FEEDBACK_CATEGORY_AR: Record<FeedbackItem["category"], string> = {
  bug: "عطل",
  suggestion: "اقتراح",
  adhan_times: "المواقيت",
  other: "أخرى",
};

export function OverviewTab({
  adminEmail,
  feedbackItems,
  posts,
  releases,
  notices,
  pageViews,
  totalSiteVisits,
  downloadEvents,
  totalSiteDownloads,
  githubReleases,
  githubTotalDownloads,
  adminLogs,
  onNavigate,
}: OverviewTabProps) {
  const [pulseMode, setPulseMode] = useState<PulseMode>("visits");

  const newFeedback = feedbackItems.filter((f) => f.status === "new");
  const resolvedCount = feedbackItems.filter((f) => f.status === "resolved").length;
  const publishedPosts = posts.filter((p) => p.status === "published");
  const draftOrIncompletePosts = posts.filter(
    (p) => p.status !== "published" || !p.title_en?.trim() || !p.content_md_en?.trim()
  );
  const publishedReleases = releases.filter((r) => r.is_published);
  const activeNotice = notices.find((n) => n.is_active) ?? null;

  const existingVersions = new Set(
    releases.map((r) => r.version.trim().toLowerCase())
  );
  const missingGithubReleases = githubReleases.filter(
    (gh) => !existingVersions.has(gh.version.trim().toLowerCase())
  );

  const recentFeedback = [...feedbackItems]
    .sort((a, b) => (a.status === "new" && b.status !== "new" ? -1 : 0))
    .slice(0, 4);

  const conversionPct =
    totalSiteVisits > 0
      ? `${((totalSiteDownloads / totalSiteVisits) * 100).toFixed(1)}%`
      : "—";

  return (
    <div className="space-y-6">
      {/* 01 Sanctuary Command Strip (Flagship Plaque) */}
      <AdminPanel corners tone="flagship">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-sm border border-[#D8B467]/35 bg-[#07100D]/80 px-2.5 py-1 text-[11px] font-bold text-[#F5DFA4]">
              <RubElHizbMark className="h-3 w-3" />
              <span>مركز قيادة نُورَك</span>
            </div>
            <h2 className="font-sacred mt-3 text-2xl font-bold text-[#F4EFE4] sm:text-3xl">
              مرحباً بك في لوحة الإدارة
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#92A49B]">
              مسجّل الدخول كـ{" "}
              <span dir="ltr" className="font-latin text-[#E5C67E]">
                {adminEmail}
              </span>
              {activeNotice ? (
                <span>
                  {" "}
                  • التنبيه النشط الآن:{" "}
                  <strong className="text-[#8CD9C3]">
                    {activeNotice.title_ar.slice(0, 45)}
                    {activeNotice.title_ar.length > 45 ? "..." : ""}
                  </strong>
                </span>
              ) : (
                <span> • لا يوجد تنبيه نشط أعلى الموقع حالياً</span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate("posts")}
              className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-xs font-bold ${SANCTUARY_PRIMARY_CTA} ${ADMIN_FOCUS_RING}`}
            >
              <BookOpen className="h-3.5 w-3.5 text-[#F5DFA4]" />
              <span>كتابة مقال ({publishedPosts.length})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("releases")}
              className={ADMIN_SECONDARY_BTN}
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>إدارة الـ Timeline</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("notices")}
              className={ADMIN_SECONDARY_BTN}
            >
              <Bell className="h-3.5 w-3.5" />
              <span>{activeNotice ? "تعديل التنبيه النشط" : "إضافة تنبيه"}</span>
            </button>
          </div>
        </div>
      </AdminPanel>

      {/* 02 Core KPI Matrix (3x2 balanced plaques) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AdminStatPlaque
          label="زيارات الموقع المسجّلة"
          value={totalSiteVisits.toLocaleString("en-US")}
          icon={Eye}
          accent="gold"
          onClick={() => onNavigate("visits")}
          subtext={
            <>
              تحويل التحميل:{" "}
              <strong className="font-latin text-[#8CD9C3]">{conversionPct}</strong>
            </>
          }
        />

        <AdminStatPlaque
          label="إجمالي تحميلات GitHub"
          value={githubTotalDownloads.toLocaleString("en-US")}
          icon={Download}
          accent="emerald"
          onClick={() => onNavigate("downloads")}
          subtext={
            <>
              ضغطات الموقع:{" "}
              <strong className="font-latin text-[#E5C67E]">
                {totalSiteDownloads.toLocaleString("en-US")}
              </strong>
            </>
          }
        />

        <AdminStatPlaque
          label="بلاغات بانتظار المراجعة"
          value={newFeedback.length}
          icon={MessageSquare}
          accent={newFeedback.length > 0 ? "gold" : "default"}
          onClick={() => onNavigate("feedback")}
          subtext={`تم حل ${resolvedCount} من إجمالي ${feedbackItems.length} بلاغ`}
        />

        <AdminStatPlaque
          label="إصدارات الـ Timeline المنشورة"
          value={publishedReleases.length}
          icon={GitBranch}
          onClick={() => onNavigate("releases")}
          subtext={
            missingGithubReleases.length > 0
              ? `${missingGithubReleases.length} إصدار على GitHub غير مضاف`
              : "متزامن بالكامل مع GitHub"
          }
        />

        <AdminStatPlaque
          label="مقالات المدونة المنشورة"
          value={publishedPosts.length}
          icon={BookOpen}
          onClick={() => onNavigate("posts")}
          subtext={`إجمالي المسودات والمنشور: ${posts.length} مقال`}
        />

        <AdminStatPlaque
          label="سجلات النشاط المرئية"
          value={adminLogs.length}
          icon={Activity}
          onClick={() => onNavigate("logs")}
          subtext={adminLogs[0]?.summary ?? "لا توجد نشاطات مسجلة بعد"}
        />
      </div>

      {/* 03 Asymmetric 62/38 Command Pulse + Urgent Action Queue */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#F4EFE4]">
              النبض اليومي والتحويل (آخر 14 يوم)
            </h3>
            <AdminFilterPills<PulseMode>
              ariaLabel="تبديل الرسم البياني"
              value={pulseMode}
              onChange={setPulseMode}
              options={[
                { value: "visits", label: "الزيارات" },
                { value: "downloads", label: "التحميلات" },
                { value: "both", label: "عرض مزدوج" },
              ]}
            />
          </div>

          {pulseMode !== "downloads" && (
            <DailyMetricChart
              events={pageViews}
              days={14}
              title="معدل الزيارات اليومي (آخر 14 يوم)"
              unitLabel="زيارة مسجّلة"
            />
          )}

          {pulseMode !== "visits" && (
            <DailyMetricChart
              events={downloadEvents}
              days={14}
              title="معدل التحميل اليومي (آخر 14 يوم)"
              unitLabel="تحميل من الموقع"
            />
          )}
        </div>

        {/* Urgent Attention Queue (38%) */}
        <AdminPanel tone="ledger" className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RubElHizbMark className="h-3.5 w-3.5 text-[#D8B467]" />
                <h3 className="text-sm font-bold text-[#F4EFE4]">
                  ما يحتاج انتباهاً الآن
                </h3>
              </div>
              <span className="font-latin rounded-sm border border-[#D8B467]/25 bg-[#07100D] px-2 py-0.5 text-[10px] font-bold text-[#E5C67E]">
                TRIAGE
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => onNavigate("feedback")}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-start transition-colors ${ADMIN_FOCUS_RING} ${
                  newFeedback.length > 0
                    ? "border-[#F59E0B]/35 bg-[#F59E0B]/8 hover:border-[#F59E0B]/60"
                    : "border-[#D8B467]/15 bg-[#07100D] hover:border-[#D8B467]/35"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <MessageSquare
                    className={`h-4 w-4 shrink-0 ${
                      newFeedback.length > 0 ? "text-[#FCD34D]" : "text-[#8CD9C3]"
                    }`}
                  />
                  <div>
                    <p className="text-xs font-bold text-[#F2EFE9]">
                      بلاغات جديدة بانتظار الفرز
                    </p>
                    <p className="text-[11px] text-[#92A49B]">
                      {newFeedback.length > 0
                        ? "اضغط لمراجعة البلاغات وتصنيفها"
                        : "لا توجد بلاغات معلّقة"}
                    </p>
                  </div>
                </div>
                <span className="font-latin rounded-sm bg-[#07100D] px-2 py-0.5 text-xs font-extrabold tabular-nums text-[#F5DFA4]">
                  {newFeedback.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate("releases")}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-start transition-colors ${ADMIN_FOCUS_RING} ${
                  missingGithubReleases.length > 0
                    ? "border-[#D8B467]/35 bg-[#D8B467]/8 hover:border-[#D8B467]/60"
                    : "border-[#D8B467]/15 bg-[#07100D] hover:border-[#D8B467]/35"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {missingGithubReleases.length > 0 ? (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-[#F5DFA4]" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#8CD9C3]" />
                  )}
                  <div>
                    <p className="text-xs font-bold text-[#F2EFE9]">
                      مزامنة إصدارات GitHub
                    </p>
                    <p className="text-[11px] text-[#92A49B]">
                      {missingGithubReleases.length > 0
                        ? `${missingGithubReleases.length} إصدار يحتاج إضافة للـ Timeline`
                        : "كافة الإصدارات منشورة بالـ Timeline"}
                    </p>
                  </div>
                </div>
                <span className="font-latin rounded-sm bg-[#07100D] px-2 py-0.5 text-xs font-extrabold tabular-nums text-[#E5C67E]">
                  {missingGithubReleases.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate("seo")}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border border-[#D8B467]/15 bg-[#07100D] px-3.5 py-3 text-start transition-colors hover:border-[#D8B467]/40 ${ADMIN_FOCUS_RING}`}
              >
                <div className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 shrink-0 text-[#D8B467]" />
                  <div>
                    <p className="text-xs font-bold text-[#F2EFE9]">
                      تدقيق صحة الـ SEO والمقالات
                    </p>
                    <p className="text-[11px] text-[#92A49B]">
                      {draftOrIncompletePosts.length > 0
                        ? `${draftOrIncompletePosts.length} مقال كمسودة أو تنقصه ترجمة EN`
                        : "كافة المقالات مكتملة بالعربية والإنجليزية"}
                    </p>
                  </div>
                </div>
                <span className="font-latin rounded-sm bg-[#0D1915] px-2 py-0.5 text-xs font-extrabold tabular-nums text-[#8CD9C3]">
                  {draftOrIncompletePosts.length}
                </span>
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-[#D8B467]/18 bg-[#07100D] px-3.5 py-2.5 text-[11px]">
            <span className="text-[#92A49B]">مسار التحويل (زيارة ← تحميل)</span>
            <strong className="font-latin font-bold tabular-nums text-[#F5DFA4]">
              {conversionPct}
            </strong>
          </div>
        </AdminPanel>
      </div>

      {/* 04 Operational Feeds (3 Ruled Panels) */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Recent Feedback */}
        <AdminPanel>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F4EFE4]">أحدث البلاغات</h3>
            <button
              type="button"
              onClick={() => onNavigate("feedback")}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#D8B467] hover:underline ${ADMIN_FOCUS_RING}`}
            >
              <span>عرض الكل</span>
              <ArrowUpLeft className="h-3 w-3" />
            </button>
          </div>
          <div className="mt-3.5 space-y-2.5">
            {recentFeedback.length === 0 ? (
              <p className="text-xs text-[#92A49B]">لا توجد بلاغات بعد.</p>
            ) : (
              recentFeedback.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#D8B467]/12 bg-[#07100D] p-3"
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-[#E5C67E]">
                      {FEEDBACK_CATEGORY_AR[item.category]}
                    </span>
                    <span
                      className={`rounded-sm px-1.5 py-0.5 font-bold ${
                        item.status === "new"
                          ? "bg-[#F59E0B]/15 text-[#FCD34D]"
                          : item.status === "reviewing"
                            ? "bg-[#D8B467]/15 text-[#F5DFA4]"
                            : "bg-[#2A8772]/20 text-[#8CD9C3]"
                      }`}
                    >
                      {FEEDBACK_STATUS_AR[item.status]}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#D7E0DC]">
                    {item.message}
                  </p>
                </div>
              ))
            )}
          </div>
        </AdminPanel>

        {/* Missing GitHub Releases */}
        <AdminPanel>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F4EFE4]">
              إصدارات GitHub غير المضافة
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("releases")}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#D8B467] hover:underline ${ADMIN_FOCUS_RING}`}
            >
              <span>فتح المحرر</span>
              <ArrowUpLeft className="h-3 w-3" />
            </button>
          </div>
          <div className="mt-3.5 space-y-2.5">
            {missingGithubReleases.length === 0 ? (
              <div className="rounded-xl border border-[#2A8772]/35 bg-[#112E25]/60 p-3.5 text-xs text-[#8CD9C3]">
                جميع إصدارات GitHub الأخيرة موجودة بالفعل في Timeline الموقع.
              </div>
            ) : (
              missingGithubReleases.slice(0, 4).map((gh) => (
                <div
                  key={gh.version}
                  className="flex items-center justify-between rounded-xl border border-[#D8B467]/20 bg-[#07100D] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-latin font-bold text-[#F5DFA4]">
                      {gh.version}
                    </span>
                    <p className="font-latin text-[10px] tabular-nums text-[#92A49B]">
                      {gh.downloadCount} تحميل على GitHub
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate("releases")}
                    className={`rounded-lg border border-[#D8B467]/35 bg-[#132922] px-2.5 py-1.5 text-[11px] font-semibold text-[#F6E2A8] hover:brightness-110 ${ADMIN_FOCUS_RING}`}
                  >
                    إضافة للـ Timeline
                  </button>
                </div>
              ))
            )}
          </div>
        </AdminPanel>

        {/* Recent Logs */}
        <AdminPanel>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F4EFE4]">أحدث النشاطات</h3>
            <button
              type="button"
              onClick={() => onNavigate("logs")}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#D8B467] hover:underline ${ADMIN_FOCUS_RING}`}
            >
              <span>السجل الكامل</span>
              <ArrowUpLeft className="h-3 w-3" />
            </button>
          </div>
          <div className="mt-3.5 space-y-2.5">
            {adminLogs.length === 0 ? (
              <p className="text-xs text-[#92A49B]">لا توجد نشاطات مسجلة بعد.</p>
            ) : (
              adminLogs.slice(0, 4).map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-[#D8B467]/12 bg-[#07100D] p-3"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-latin font-semibold text-[#D8B467]">
                      {log.action}
                    </span>
                    <span className="font-latin tabular-nums text-[#7D8F87]">
                      {new Date(log.created_at).toLocaleDateString("ar-EG")}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-[#D7E0DC]">
                    {log.summary}
                  </p>
                </div>
              ))
            )}
          </div>
        </AdminPanel>
      </div>
    </div>
  );
}
