"use client";

import { useMemo, useState } from "react";
import { Download, Monitor, Smartphone } from "lucide-react";
import { downloadCsv } from "@/lib/admin-csv";
import { GitHubReleaseSummaryItem } from "@/lib/github-release";
import { DownloadEventItem, DownloadPlacement } from "@/lib/supabase/config";
import {
  ADMIN_SECONDARY_BTN,
  AdminFilterPills,
  AdminPanel,
  AdminStatPlaque,
  DailyDownloadsChart,
  ToastType,
} from "./AdminUi";

interface DownloadsTabProps {
  totalSiteDownloads: number;
  events: DownloadEventItem[];
  githubReleases: GitHubReleaseSummaryItem[];
  githubTotalDownloads: number;
  onNotify: (type: ToastType, message: string) => void;
}

type RangeFilter = "today" | "7d" | "30d" | "all";

const RANGE_LABELS: Record<RangeFilter, string> = {
  today: "اليوم",
  "7d": "آخر 7 أيام",
  "30d": "آخر 30 يوم",
  all: "الكل",
};

const PLACEMENT_LABELS: Record<DownloadPlacement, string> = {
  hero: "قسم البداية (Hero)",
  download_section: "مركز التحميل السفلي",
  sticky_cta: "الشريط العائم للجوال",
  qr: "مسح رمز QR",
  timeline: "Timeline الإصدارات",
  unknown: "غير محدد",
};

export function DownloadsTab({
  totalSiteDownloads,
  events,
  githubReleases,
  githubTotalDownloads,
  onNotify,
}: DownloadsTabProps) {
  const [range, setRange] = useState<RangeFilter>("30d");

  const filteredEvents = useMemo(() => {
    if (range === "all") return events;
    const now = new Date();
    const start = new Date(now);
    if (range === "today") {
      start.setHours(0, 0, 0, 0);
    } else if (range === "7d") {
      start.setDate(now.getDate() - 7);
    } else if (range === "30d") {
      start.setDate(now.getDate() - 30);
    }
    const minMs = start.getTime();
    return events.filter((ev) => new Date(ev.created_at).getTime() >= minMs);
  }, [events, range]);

  const byPlacement = filteredEvents.reduce<Record<string, number>>((acc, ev) => {
    acc[ev.placement] = (acc[ev.placement] ?? 0) + 1;
    return acc;
  }, {});

  const byVersion = filteredEvents.reduce<Record<string, number>>((acc, ev) => {
    acc[ev.version] = (acc[ev.version] ?? 0) + 1;
    return acc;
  }, {});

  const arCount = filteredEvents.filter((ev) => ev.locale === "ar").length;
  const enCount = filteredEvents.filter((ev) => ev.locale === "en").length;
  const localeTotal = Math.max(1, arCount + enCount);
  const arPct = Math.round((arCount / localeTotal) * 100);

  const maxPlacement = Math.max(1, ...Object.values(byPlacement));

  const platformBreakdown = useMemo(() => {
    let windows = 0;
    let android = 0;
    const archs: Record<"arm64-v8a" | "armeabi-v7a" | "x86_64" | "universal", number> = {
      "arm64-v8a": 0,
      "armeabi-v7a": 0,
      x86_64: 0,
      universal: 0,
    };

    for (const ev of filteredEvents) {
      const fn = (ev.file_name ?? "").toLowerCase();
      if (
        fn.endsWith(".exe") ||
        fn.endsWith(".msix") ||
        fn.includes("windows") ||
        fn.includes("desktop")
      ) {
        windows += 1;
      } else {
        android += 1;
        if (fn.includes("arm64")) archs["arm64-v8a"] += 1;
        else if (fn.includes("armeabi")) archs["armeabi-v7a"] += 1;
        else if (fn.includes("x86_64")) archs.x86_64 += 1;
        else if (fn.includes("universal")) archs.universal += 1;
      }
    }

    const total = Math.max(1, windows + android);
    return {
      windows,
      android,
      windowsPct: Math.round((windows / total) * 100),
      androidPct: Math.round((android / total) * 100),
      archs,
    };
  }, [filteredEvents]);

  const handleExportCsv = () => {
    downloadCsv(
      `noorak-downloads-${range}-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ID", "Version", "Placement", "Locale", "File Name", "Created At"],
      filteredEvents.map((ev) => [
        ev.id,
        ev.version,
        ev.placement,
        ev.locale,
        ev.file_name,
        ev.created_at,
      ])
    );
    onNotify("info", `تم تصدير ${filteredEvents.length} عملية تحميل إلى CSV.`);
  };

  return (
    <div className="space-y-6">
      {/* Range Filter + Export */}
      <AdminPanel className="p-4 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <AdminFilterPills<RangeFilter>
            ariaLabel="تصفية التحميلات حسب الفترة"
            value={range}
            onChange={setRange}
            options={(Object.keys(RANGE_LABELS) as RangeFilter[]).map((r) => ({
              value: r,
              label: RANGE_LABELS[r],
            }))}
          />

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredEvents.length === 0}
            className={ADMIN_SECONDARY_BTN}
          >
            <Download className="h-3.5 w-3.5" />
            <span>تصدير CSV</span>
          </button>
        </div>
      </AdminPanel>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatPlaque
          label="التحميلات في النطاق المحدد"
          value={filteredEvents.length.toLocaleString("en-US")}
          accent="gold"
          subtext={
            <>
              الإجمالي الكلي بالموقع:{" "}
              <strong className="font-latin text-[#E5C67E]">
                {totalSiteDownloads.toLocaleString("en-US")}
              </strong>
            </>
          }
        />

        <AdminStatPlaque
          label="إجمالي تحميلات GitHub APK"
          value={githubTotalDownloads.toLocaleString("en-US")}
          accent="emerald"
          subtext="مجموع download_count من GitHub API"
        />

        <div className="rounded-xl border border-[#D8B467]/20 bg-[#0A1410] p-4">
          <p className="text-xs text-[#92A49B]">توزيع الواجهة (عربي / إنجليزي)</p>
          <div className="mt-2 flex items-baseline justify-between text-xs">
            <span className="font-bold text-[#F5DFA4]">
              عربي: <span className="font-latin tabular-nums">{arCount}</span> ({arPct}%)
            </span>
            <span className="font-bold text-[#8CD9C3]">
              EN: <span className="font-latin tabular-nums">{enCount}</span> ({100 - arPct}%)
            </span>
          </div>
          <div className="mt-2.5 flex h-2.5 overflow-hidden rounded-full bg-[#07100D]">
            <div
              className="bg-[#D8B467]"
              style={{ width: `${arPct}%` }}
            />
            <div
              className="bg-[#2A8772]"
              style={{ width: `${100 - arPct}%` }}
            />
          </div>
        </div>

        <AdminStatPlaque
          label="عدد الإصدارات على GitHub"
          value={githubReleases.length}
          subtext="آخر 20 إصدار متاح في المستودع"
        />
      </div>

      {/* Daily Chart */}
      <DailyDownloadsChart
        events={filteredEvents}
        days={range === "7d" ? 7 : range === "today" ? 7 : 14}
        title={
          range === "7d"
            ? "معدل التحميل اليومي (آخر 7 أيام)"
            : "معدل التحميل اليومي (آخر 14 يوم)"
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Platform Breakdown (Android vs Windows Desktop + Android CPU Archs) */}
        <div className="rounded-2xl border border-[var(--sanctuary-border)] bg-[#0D1915] p-5">
          <h3 className="text-sm font-bold text-[#F4EFE4]">
            توزيع المنصات ومعماريات Android ({RANGE_LABELS[range]})
          </h3>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#2A8772]/35 bg-[#07100D] p-3.5">
              <div className="flex items-center justify-between text-xs text-[#9FB0A8]">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#6EE7B7]">
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Android (APK)</span>
                </span>
                <span className="font-latin font-bold text-[#E5C67E]">
                  {platformBreakdown.androidPct}%
                </span>
              </div>
              <p className="font-latin mt-1.5 text-2xl font-extrabold text-[#F4EFE4] tabular-nums">
                {platformBreakdown.android}
              </p>
            </div>

            <div className="rounded-xl border border-[#D8B467]/30 bg-[#07100D] p-3.5">
              <div className="flex items-center justify-between text-xs text-[#9FB0A8]">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#F5DFA4]">
                  <Monitor className="h-3.5 w-3.5" />
                  <span>Windows Desktop</span>
                </span>
                <span className="font-latin font-bold text-[#E5C67E]">
                  {platformBreakdown.windowsPct}%
                </span>
              </div>
              <p className="font-latin mt-1.5 text-2xl font-extrabold text-[#F4EFE4] tabular-nums">
                {platformBreakdown.windows}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2 border-t border-white/5 pt-3.5">
            <p className="text-[11px] font-semibold text-[#92A49B]">
              توزيع معماريات أندرويد المسجّلة:
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(["arm64-v8a", "armeabi-v7a", "x86_64", "universal"] as const).map(
                (arch) => (
                  <div
                    key={arch}
                    className="rounded-lg border border-[#D8B467]/15 bg-[#07100D] px-2.5 py-2 text-center"
                  >
                    <span className="font-latin block text-[10px] font-bold text-[#D8B467]">
                      {arch}
                    </span>
                    <span className="font-latin mt-0.5 block text-sm font-extrabold text-[#F2EFE9] tabular-nums">
                      {platformBreakdown.archs[arch]}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>

        {/* Placement Breakdown */}
        <div className="rounded-2xl border border-[var(--sanctuary-border)] bg-[#0D1915] p-5">
          <h3 className="text-sm font-bold text-[#F4EFE4]">
            توزيع التحميلات حسب مكان الزر ({RANGE_LABELS[range]})
          </h3>
          <div className="mt-4 space-y-3">
            {(Object.keys(PLACEMENT_LABELS) as DownloadPlacement[]).map((key) => {
              const count = byPlacement[key] ?? 0;
              const pct = Math.round((count / maxPlacement) * 100);
              return (
                <div key={key}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-[#D7E0DC]">{PLACEMENT_LABELS[key]}</span>
                    <span className="font-latin font-bold text-[#E5C67E]">
                      {count}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#07100D]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#1B5E4F] to-[#D8B467]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Version Comparison */}
      <div className="rounded-2xl border border-[var(--sanctuary-border)] bg-[#0D1915] p-5">
        <h3 className="text-sm font-bold text-[#F4EFE4]">
          التحميلات حسب الإصدار (الموقع vs GitHub)
        </h3>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {githubReleases.length === 0 && Object.keys(byVersion).length === 0 ? (
            <p className="text-xs text-[#92A49B]">لا توجد بيانات تحميلات بعد.</p>
          ) : (
            githubReleases.map((gh) => (
              <div
                key={gh.version}
                className="flex items-center justify-between rounded-xl border border-white/5 bg-[#07100D] px-3.5 py-2.5 text-xs"
              >
                <span className="font-latin font-bold text-[#F2D184]">
                  {gh.version}
                </span>
                <div className="flex items-center gap-4">
                  <span className="text-[#92A49B]">
                    الموقع:{" "}
                    <strong className="font-latin text-white">
                      {byVersion[gh.version] ?? 0}
                    </strong>
                  </span>
                  <span className="text-[#6EE7B7]">
                    GitHub:{" "}
                    <strong className="font-latin">{gh.downloadCount}</strong>
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent Events Table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--sanctuary-border)] bg-[#0D1915]">
        <div className="border-b border-white/5 px-5 py-3.5">
          <h3 className="text-sm font-bold text-[#F4EFE4]">
            أحدث عمليات التحميل ({RANGE_LABELS[range]})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-[#07100D] text-[#92A49B]">
              <tr>
                <th className="px-4 py-2.5 text-start">الإصدار</th>
                <th className="px-4 py-2.5 text-start">الموضع</th>
                <th className="px-4 py-2.5 text-start">اللغة</th>
                <th className="px-4 py-2.5 text-start">الملف</th>
                <th className="px-4 py-2.5 text-start">الوقت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-[#D7E0DC]">
              {filteredEvents.slice(0, 30).map((ev) => (
                <tr key={ev.id}>
                  <td className="font-latin px-4 py-2.5 font-semibold text-[#F2D184]">
                    {ev.version}
                  </td>
                  <td className="px-4 py-2.5">
                    {PLACEMENT_LABELS[ev.placement] ?? ev.placement}
                  </td>
                  <td className="font-latin px-4 py-2.5 uppercase">{ev.locale}</td>
                  <td className="font-latin px-4 py-2.5 text-[#92A49B]">
                    {ev.file_name ?? "—"}
                  </td>
                  <td className="px-4 py-2.5 text-[#92A49B]">
                    {new Date(ev.created_at).toLocaleString("ar-EG")}
                  </td>
                </tr>
              ))}
              {filteredEvents.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-[#92A49B]"
                  >
                    لا توجد تحميلات في هذا النطاق الزمني.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
