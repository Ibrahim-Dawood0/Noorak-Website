"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Download,
  Eye,
  Globe2,
  Monitor,
  Smartphone,
  Tablet,
  TrendingUp,
} from "lucide-react";
import { downloadCsv } from "@/lib/admin-csv";
import {
  DownloadEventItem,
  PageViewDeviceType,
  PageViewItem,
} from "@/lib/supabase/config";
import {
  ADMIN_SECONDARY_BTN,
  AdminFilterPills,
  AdminPanel,
  AdminStatPlaque,
  DailyMetricChart,
  ToastType,
} from "./AdminUi";

interface VisitsTabProps {
  pageViews: PageViewItem[];
  totalSiteVisits: number;
  downloadEvents: DownloadEventItem[];
  schemaMissing: boolean;
  onNotify: (type: ToastType, message: string) => void;
}

type RangeFilter = "today" | "7d" | "30d" | "all";

const RANGE_LABELS: Record<RangeFilter, string> = {
  today: "اليوم",
  "7d": "آخر 7 أيام",
  "30d": "آخر 30 يوم",
  all: "الكل",
};

const ROUTE_LABELS: Record<string, string> = {
  "/": "الصفحة الرئيسية",
  "/features": "جميع المميزات",
  "/guide": "دليل ضبط الأذان",
  "/blog": "المدونة والأدلة",
  "/about": "عن نُورَك",
  "/privacy": "سياسة الخصوصية",
  "/prayer-times-adhan": "محور: مواقيت الصلاة والأذان",
  "/quran-islamic-tools": "محور: القرآن والأذكار والقبلة",
  "/hadith-prophetic-sunnah": "محور: الحديث والسنة النبوية",
};

const DEVICE_LABELS: Record<PageViewDeviceType, string> = {
  mobile: "هواتف محمولة",
  tablet: "أجهزة لوحية",
  desktop: "أجهزة كمبيوتر",
};

function formatRouteLabel(path: string): string {
  if (ROUTE_LABELS[path]) return ROUTE_LABELS[path];
  if (path.startsWith("/blog/")) {
    return `مقال: ${path.slice(6)}`;
  }
  return path;
}

function formatReferrerLabel(host: string): string {
  if (host === "direct") return "زيارة مباشرة / إشارة مرجعية";
  if (host.includes("google.")) return `بحث Google (${host})`;
  if (host.includes("bing.com")) return "بحث Bing";
  if (host.includes("github.com")) return "GitHub";
  if (host === "t.co" || host.includes("twitter.com") || host.includes("x.com")) {
    return "منصة X";
  }
  return host;
}

function formatCountryName(code: string): string {
  try {
    const regionNames = new Intl.DisplayNames(["ar"], { type: "region" });
    const name = regionNames.of(code);
    return name ? `${name} (${code})` : code;
  } catch {
    return code;
  }
}

function filterByRange<T extends { created_at: string }>(
  items: T[],
  range: RangeFilter
): T[] {
  if (range === "all") return items;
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
  return items.filter((item) => new Date(item.created_at).getTime() >= minMs);
}

function tallyTop(
  values: string[],
  limit = 10
): Array<{ key: string; count: number }> {
  const counts = new Map<string, number>();
  for (const val of values) {
    counts.set(val, (counts.get(val) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function VisitsTab({
  pageViews,
  totalSiteVisits,
  downloadEvents,
  schemaMissing,
  onNotify,
}: VisitsTabProps) {
  const [range, setRange] = useState<RangeFilter>("30d");

  const filteredViews = useMemo(
    () => filterByRange(pageViews, range),
    [pageViews, range]
  );

  const filteredDownloads = useMemo(
    () => filterByRange(downloadEvents, range),
    [downloadEvents, range]
  );

  const conversionRate = useMemo(() => {
    if (filteredViews.length === 0) return null;
    return ((filteredDownloads.length / filteredViews.length) * 100).toFixed(1);
  }, [filteredViews.length, filteredDownloads.length]);

  const topPages = useMemo(
    () => tallyTop(filteredViews.map((v) => v.path), 10),
    [filteredViews]
  );
  const maxPageCount = Math.max(1, topPages[0]?.count ?? 1);

  const topReferrers = useMemo(
    () => tallyTop(filteredViews.map((v) => v.referrer_host || "direct"), 8),
    [filteredViews]
  );
  const maxReferrerCount = Math.max(1, topReferrers[0]?.count ?? 1);

  const topCountries = useMemo(
    () =>
      tallyTop(
        filteredViews
          .map((v) => v.country)
          .filter((c): c is string => Boolean(c)),
        8
      ),
    [filteredViews]
  );

  const deviceStats = useMemo(() => {
    const counts: Record<PageViewDeviceType, number> = {
      mobile: 0,
      desktop: 0,
      tablet: 0,
    };
    let arCount = 0;
    let enCount = 0;

    for (const v of filteredViews) {
      counts[v.device_type] = (counts[v.device_type] ?? 0) + 1;
      if (v.locale === "en") enCount += 1;
      else arCount += 1;
    }

    const total = Math.max(1, filteredViews.length);
    return {
      counts,
      mobilePct: Math.round((counts.mobile / total) * 100),
      desktopPct: Math.round((counts.desktop / total) * 100),
      tabletPct: Math.round((counts.tablet / total) * 100),
      arCount,
      enCount,
      arPct: Math.round((arCount / total) * 100),
    };
  }, [filteredViews]);

  const handleExportCsv = () => {
    downloadCsv(
      `noorak-visits-${range}-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ID", "Path", "Locale", "Device Type", "Referrer Host", "Country", "Created At"],
      filteredViews.map((v) => [
        v.id,
        v.path,
        v.locale,
        v.device_type,
        v.referrer_host,
        v.country ?? "",
        v.created_at,
      ])
    );
    onNotify("info", `تم تصدير ${filteredViews.length} زيارة إلى CSV.`);
  };

  return (
    <div className="space-y-6">
      {schemaMissing && (
        <div className="rounded-2xl border border-[#F59E0B]/45 bg-[#241A08] p-4 text-xs text-[#FDE68A]">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
            <div className="space-y-1">
              <p className="font-bold">
                جدول <code>public.page_views</code> غير مفعّل في Supabase بعد
              </p>
              <p className="text-[#E5C97B]">
                لتفعيل تسجيل الزيارات، نفّذ القسم{" "}
                <strong>9. Page Views</strong> الموجود في نهاية ملف{" "}
                <code className="font-latin">supabase_schema.sql</code> داخل
                Supabase SQL Editor.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Range Filter + CSV Export */}
      <AdminPanel className="p-4 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <AdminFilterPills<RangeFilter>
            ariaLabel="تصفية الزيارات حسب الفترة"
            value={range}
            onChange={setRange}
            options={(Object.keys(RANGE_LABELS) as RangeFilter[]).map((key) => ({
              value: key,
              label: RANGE_LABELS[key],
            }))}
          />

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredViews.length === 0}
            className={ADMIN_SECONDARY_BTN}
          >
            <Download className="h-3.5 w-3.5" />
            <span>تصدير CSV ({filteredViews.length})</span>
          </button>
        </div>
      </AdminPanel>

      {/* Privacy Guarantee Pill */}
      <div className="rounded-xl border border-[#2A8772]/35 bg-[#0A1A14] px-4 py-2.5 text-[11px] text-[#8CD9C3]">
        عدّاد زيارات داخلي (First-Party) يحترم الخصوصية بالكامل: بلا Cookies تتبع، بلا حفظ لعناوين IP أو User-Agent، مع استبعاد الزحافات الآلية وتكرار نفس الصفحة داخل الجلسة الواحدة.
      </div>

      {/* 4 Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatPlaque
          label="إجمالي الزيارات المسجّلة"
          value={totalSiteVisits.toLocaleString("en-US")}
          icon={Eye}
          accent="gold"
          subtext="ضمن نطاق العينة الأخيرة (حتى 5,000 سجل)"
        />

        <AdminStatPlaque
          label={`زيارات ${RANGE_LABELS[range]}`}
          value={filteredViews.length.toLocaleString("en-US")}
          icon={TrendingUp}
          accent="emerald"
          subtext={
            <>
              AR: <strong className="font-latin text-[#E5C67E]">{deviceStats.arCount}</strong> • EN:{" "}
              <strong className="font-latin text-[#9BB0A6]">{deviceStats.enCount}</strong>
            </>
          }
        />

        <AdminStatPlaque
          label="نسبة التحويل للتحميل"
          value={conversionRate !== null ? `${conversionRate}%` : "—"}
          icon={ArrowUpRight}
          subtext={`${filteredDownloads.length.toLocaleString("en-US")} نقرة تحميل من ${filteredViews.length.toLocaleString("en-US")} زيارة`}
        />

        <AdminStatPlaque
          label="الجوال مقابل الكمبيوتر"
          value={`${deviceStats.mobilePct}% / ${deviceStats.desktopPct}%`}
          icon={Smartphone}
          subtext={`جوال (${deviceStats.counts.mobile}) • كمبيوتر (${deviceStats.counts.desktop})${
            deviceStats.counts.tablet > 0 ? ` • لوحي (${deviceStats.counts.tablet})` : ""
          }`}
        />
      </div>

      {/* Daily Visits Chart */}
      <DailyMetricChart
        events={filteredViews}
        days={range === "7d" ? 7 : 14}
        title={`معدل الزيارات اليومي (آخر ${range === "7d" ? 7 : 14} يوم)`}
        unitLabel="زيارة مسجّلة"
      />

      {/* Breakdown Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Top Pages */}
        <div className="rounded-2xl border border-[var(--sanctuary-border)] bg-[#0D1915] p-5">
          <h3 className="text-sm font-bold text-[#F4EFE4]">
            أكثر الصفحات والمقالات زيارةً ({RANGE_LABELS[range]})
          </h3>
          <div className="mt-4 space-y-3">
            {topPages.length === 0 ? (
              <p className="text-xs text-[#7D8F87]">
                لا توجد زيارات مسجلة في هذه الفترة بعد.
              </p>
            ) : (
              topPages.map(({ key, count }) => {
                const widthPct = Math.max(8, Math.round((count / maxPageCount) * 100));
                return (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <span className="block truncate font-semibold text-[#F2EFE9]">
                          {formatRouteLabel(key)}
                        </span>
                        <span
                          dir="ltr"
                          className="font-latin block truncate text-[10px] text-[#7D8F87]"
                        >
                          {key}
                        </span>
                      </div>
                      <span className="font-latin shrink-0 font-bold text-[#F2D184]">
                        {count.toLocaleString("en-US")}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#07100D]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#2A8772] to-[#D8B467]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Referrers */}
        <div className="rounded-2xl border border-[var(--sanctuary-border)] bg-[#0D1915] p-5">
          <h3 className="text-sm font-bold text-[#F4EFE4]">
            مصادر الزيارات (Referrers)
          </h3>
          <div className="mt-4 space-y-3">
            {topReferrers.length === 0 ? (
              <p className="text-xs text-[#7D8F87]">لا توجد بيانات بعد.</p>
            ) : (
              topReferrers.map(({ key, count }) => {
                const widthPct = Math.max(
                  8,
                  Math.round((count / maxReferrerCount) * 100)
                );
                return (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-semibold text-[#DCE4DF]">
                        {formatReferrerLabel(key)}
                      </span>
                      <span className="font-latin shrink-0 font-bold text-[#6EE7B7]">
                        {count.toLocaleString("en-US")}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#07100D]">
                      <div
                        className="h-full rounded-full bg-[#10B981]/80"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Devices, Languages & Countries */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Devices & Locales */}
        <div className="rounded-2xl border border-[var(--sanctuary-border)] bg-[#0D1915] p-5">
          <h3 className="text-sm font-bold text-[#F4EFE4]">
            توزيع الأجهزة ولغة التصفح
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {(
              [
                {
                  type: "mobile" as const,
                  icon: Smartphone,
                  pct: deviceStats.mobilePct,
                },
                {
                  type: "desktop" as const,
                  icon: Monitor,
                  pct: deviceStats.desktopPct,
                },
                {
                  type: "tablet" as const,
                  icon: Tablet,
                  pct: deviceStats.tabletPct,
                },
              ] as const
            ).map(({ type, icon: Icon, pct }) => (
              <div
                key={type}
                className="rounded-xl border border-[#D8B467]/20 bg-[#08120E] p-3"
              >
                <div className="flex items-center justify-between text-xs text-[#92A49B]">
                  <span>{DEVICE_LABELS[type]}</span>
                  <Icon className="h-3.5 w-3.5 text-[#D8B467]" />
                </div>
                <p className="font-latin mt-1.5 text-xl font-bold text-[#F4EFE4]">
                  {deviceStats.counts[type].toLocaleString("en-US")}
                </p>
                <p className="font-latin text-[10px] text-[#7D8F87]">{pct}%</p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-2 border-t border-[var(--sanctuary-border)] pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#92A49B]">توزيع اللغة (عربي / إنجليزي)</span>
              <span className="font-latin text-[#E5C67E]">
                AR {deviceStats.arPct}% / EN {100 - deviceStats.arPct}%
              </span>
            </div>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-[#07100D]">
              <div
                className="bg-[#D8B467] transition-all"
                style={{ width: `${deviceStats.arPct}%` }}
              />
              <div
                className="bg-[#2A8772] transition-all"
                style={{ width: `${100 - deviceStats.arPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Countries */}
        <div className="rounded-2xl border border-[var(--sanctuary-border)] bg-[#0D1915] p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F4EFE4]">
              التوزيع الجغرافي الإجمالي (ISO)
            </h3>
            <Globe2 className="h-4 w-4 text-[#D8B467]" />
          </div>
          <p className="mt-1 text-[11px] text-[#7D8F87]">
            يُستخرج رمز الدولة من ترويسة الحافة (`x-vercel-ip-country`) عند النشر بدون تخزين عنوان الـ IP.
          </p>
          <div className="mt-4 space-y-2">
            {topCountries.length === 0 ? (
              <p className="rounded-xl border border-[#D8B467]/15 bg-[#08120E] px-3 py-3 text-xs text-[#7D8F87]">
                لا تتوفر رموز دول في الفترة المحددة (تظهر تلقائياً عند التصفح على Vercel الإنتاجي).
              </p>
            ) : (
              topCountries.map(({ key, count }) => (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-[#D8B467]/15 bg-[#08120E] px-3 py-2 text-xs"
                >
                  <span className="font-semibold text-[#F2EFE9]">
                    {formatCountryName(key)}
                  </span>
                  <span className="font-latin font-bold text-[#F2D184]">
                    {count.toLocaleString("en-US")}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
