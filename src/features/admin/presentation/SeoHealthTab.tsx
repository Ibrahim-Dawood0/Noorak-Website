"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Globe,
  Loader2,
  RefreshCw,
  Send,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { BlogPostItem } from "@/shared/domain/entities";
import {
  ADMIN_FOCUS_RING,
  ADMIN_SECONDARY_BTN,
  AdminEmptyState,
  AdminPanel,
  ToastType,
} from "./AdminUi";

type ProbeGroup = "infra" | "pages";
type ProbeState = "idle" | "ok" | "pending" | "error";

interface EndpointProbe {
  path: string;
  label: string;
  group: ProbeGroup;
  optionalUntilStore?: boolean;
  status: number | null;
  state: ProbeState;
  info?: string;
}

function buildDefaultProbes(posts: BlogPostItem[]): EndpointProbe[] {
  const staticProbes: EndpointProbe[] = [
    // 1. Technical SEO & Machine Discovery Endpoints
    {
      path: "/sitemap.xml",
      label: "خريطة الموقع XML",
      group: "infra",
      status: null,
      state: "idle",
    },
    {
      path: "/robots.txt",
      label: "توجيهات الزحف (robots)",
      group: "infra",
      status: null,
      state: "idle",
    },
    {
      path: "/llms.txt",
      label: "ملف الذكاء الاصطناعي (llms.txt)",
      group: "infra",
      status: null,
      state: "idle",
    },
    {
      path: `/${siteConfig.indexNowKey}.txt`,
      label: "مفتاح IndexNow (Bing / Edge)",
      group: "infra",
      status: null,
      state: "idle",
    },
    {
      path: "/manifest.webmanifest",
      label: "بيان التطبيق (Web Manifest)",
      group: "infra",
      status: null,
      state: "idle",
    },
    {
      path: "/.well-known/assetlinks.json",
      label: "روابط أندرويد (AssetLinks)",
      group: "infra",
      optionalUntilStore: true,
      status: null,
      state: "idle",
    },
    {
      path: "/.well-known/apple-app-site-association",
      label: "روابط آيفون (Apple Links)",
      group: "infra",
      optionalUntilStore: true,
      status: null,
      state: "idle",
    },

    // 2. Public Pages & Topic Hubs
    {
      path: "/",
      label: "الرئيسية (العربية)",
      group: "pages",
      status: null,
      state: "idle",
    },
    {
      path: "/en",
      label: "الرئيسية (الإنجليزية)",
      group: "pages",
      status: null,
      state: "idle",
    },
    {
      path: "/features",
      label: "جميع المميزات (16 ميزة)",
      group: "pages",
      status: null,
      state: "idle",
    },
    {
      path: "/prayer-times-adhan",
      label: "محور الصلاة والأذان والقبلة",
      group: "pages",
      status: null,
      state: "idle",
    },
    {
      path: "/hadith-prophetic-sunnah",
      label: "محور الأحاديث والأذكار",
      group: "pages",
      status: null,
      state: "idle",
    },
    {
      path: "/quran-islamic-tools",
      label: "محور القرآن والهجري ورمضان",
      group: "pages",
      status: null,
      state: "idle",
    },
    {
      path: "/guide",
      label: "دليل ضبط الأذان للهواتف",
      group: "pages",
      status: null,
      state: "idle",
    },
    {
      path: "/blog",
      label: "صفحة المقالات والأدلة",
      group: "pages",
      status: null,
      state: "idle",
    },
    {
      path: "/about",
      label: "عن نُورَك والمصادر",
      group: "pages",
      status: null,
      state: "idle",
    },
    {
      path: "/privacy",
      label: "سياسة الخصوصية",
      group: "pages",
      status: null,
      state: "idle",
    },
  ];

  const publishedPostProbes: EndpointProbe[] = posts
    .filter((p) => p.status === "published")
    .map((p) => ({
      path: `/blog/${p.slug}`,
      label: `مقال: ${p.title_ar.slice(0, 34)}${p.title_ar.length > 34 ? "…" : ""}`,
      group: "pages" as const,
      status: null,
      state: "idle" as const,
    }));

  return [...staticProbes, ...publishedPostProbes];
}

export function SeoHealthTab({
  posts,
  onEditPost,
  onNotify,
}: {
  posts: BlogPostItem[];
  onEditPost: (post: BlogPostItem) => void;
  onNotify?: (type: ToastType, message: string) => void;
}) {
  const probeTargets = useMemo(() => buildDefaultProbes(posts), [posts]);
  const [probeResults, setProbeResults] = useState<
    Record<string, Omit<EndpointProbe, "label" | "group" | "optionalUntilStore">>
  >({});
  const [probing, setProbing] = useState(false);
  const [submittingIndexNow, setSubmittingIndexNow] = useState(false);
  const [indexNowFeedback, setIndexNowFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const probes = useMemo(
    () =>
      probeTargets.map((target) => {
        const result = probeResults[target.path];
        return result ? { ...target, ...result } : target;
      }),
    [probeTargets, probeResults]
  );

  const postAudits = useMemo(() => {
    return posts.map((post) => {
      const issues: string[] = [];
      const effectiveSeoTitle = (post.seo_title_ar || post.title_ar).trim();
      const effectiveSeoDesc = (
        post.seo_description_ar || post.excerpt_ar
      ).trim();

      if (effectiveSeoTitle.length > 62) {
        issues.push(
          `عنوان SEO طويل (${effectiveSeoTitle.length} / 60 حرفاً)`
        );
      }
      if (effectiveSeoDesc.length > 165) {
        issues.push(
          `وصف SEO طويل (${effectiveSeoDesc.length} / 160 حرفاً)`
        );
      }
      if (!post.tldr_ar?.trim()) {
        issues.push("ينقصه ملخص الإجابة السريعة (TL;DR)");
      }
      if (post.faq_ar.length === 0) {
        issues.push("لا يحتوي على أسئلة شائعة (FAQPage)");
      }
      if (!post.title_en?.trim() || !post.content_md_en?.trim()) {
        issues.push("ينقصه النص الإنجليزي الكامل");
      }
      if (post.status !== "published") {
        issues.push("ما زال مسودة (غير ظاهر لمحركات البحث)");
      }

      return { post, issues };
    });
  }, [posts]);

  const cleanCount = postAudits.filter((a) => a.issues.length === 0).length;

  const runLiveProbes = async () => {
    if (probing) return;
    setProbing(true);
    try {
      const entries = await Promise.all(
        probeTargets.map(async (item) => {
          try {
            const res = await fetch(item.path, { cache: "no-store" });
            const text = await res.text();
            let info = `${text.length.toLocaleString("en-US")} bytes`;
            let state: ProbeState = res.ok ? "ok" : "error";

            if (item.path === "/sitemap.xml") {
              const count = (text.match(/<url>/g) || []).length;
              info = `${count} رابط في Sitemap`;
            } else if (item.path === "/llms.txt") {
              const links = (text.match(/\]\(https?:\/\//g) || []).length;
              info = `${links} رابط Markdown`;
            } else if (
              item.path.endsWith(".txt") &&
              item.path.includes(siteConfig.indexNowKey)
            ) {
              const matchesKey = text.trim() === siteConfig.indexNowKey;
              info = matchesKey ? "المفتاح متطابق ✓" : "المحتوى غير متطابق";
            } else if (item.optionalUntilStore && res.status === 404) {
              try {
                const parsed = JSON.parse(text) as { configured?: boolean };
                if (parsed.configured === false) {
                  state = "pending";
                  info = "بانتظار ضبط المتجر";
                }
              } catch {
                // Keep as genuine error if non-JSON 404
              }
            } else if (item.group === "pages" && res.ok) {
              const hasCanonical = /rel="canonical"/.test(text);
              const hasJsonLd = /application\/ld\+json/.test(text);
              info =
                hasCanonical && hasJsonLd
                  ? "Canonical + Schema ✓"
                  : hasCanonical
                    ? "Canonical ✓"
                    : "ناقص Canonical";
            }

            return [
              item.path,
              { path: item.path, status: res.status, state, info },
            ] as const;
          } catch {
            return [
              item.path,
              { path: item.path, status: 0, state: "error" as const, info: "تعذر الاتصال" },
            ] as const;
          }
        })
      );
      setProbeResults(Object.fromEntries(entries));
    } finally {
      setProbing(false);
    }
  };

  const handleSubmitIndexNow = async () => {
    if (submittingIndexNow) return;
    setSubmittingIndexNow(true);
    setIndexNowFeedback(null);
    try {
      const res = await fetch("/api/admin/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "all" }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (res.ok && json.ok) {
        const msg = json.message ?? "تم إرسال الروابط إلى IndexNow بنجاح.";
        setIndexNowFeedback({ ok: true, message: msg });
        onNotify?.("success", msg);
      } else {
        const err = json.error ?? "تعذر إرسال الروابط إلى IndexNow.";
        setIndexNowFeedback({ ok: false, message: err });
        onNotify?.("error", err);
      }
    } catch {
      const err = "حدث خطأ في الاتصال أثناء إرسال IndexNow.";
      setIndexNowFeedback({ ok: false, message: err });
      onNotify?.("error", err);
    } finally {
      setSubmittingIndexNow(false);
    }
  };

  const infraProbes = probes.filter((p) => p.group === "infra");
  const pageProbes = probes.filter((p) => p.group === "pages");
  const checkedCount = probes.filter((p) => p.state !== "idle").length;
  const okCount = probes.filter((p) => p.state === "ok").length;
  const pendingCount = probes.filter((p) => p.state === "pending").length;
  const errorCount = probes.filter((p) => p.state === "error").length;

  const encodedProdUrl = encodeURIComponent(siteConfig.siteUrl);

  const renderProbeCard = (probe: EndpointProbe) => (
    <div
      key={probe.path}
      className="flex flex-col justify-between gap-2 rounded-xl border border-[#D8B467]/18 bg-[#07100D] p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-bold text-[#F4EFE4]">
          {probe.label}
        </span>
        {probe.state === "ok" && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-[#2A8772]/25 px-2 py-0.5 font-latin text-[10px] font-bold text-[#8CD9C3]">
            <CheckCircle2 className="h-3 w-3" />
            {probe.status}
          </span>
        )}
        {probe.state === "pending" && (
          <span
            title="يعمل تلقائياً فور إضافة معرف المتجر وبصمة التوقيع في إعدادات البيئة"
            className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#D8B467]/35 bg-[#D8B467]/12 px-2 py-0.5 text-[10px] font-bold text-[#F5DFA4]"
          >
            <Clock className="h-3 w-3" />
            <span>اختياري</span>
          </span>
        )}
        {probe.state === "error" && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-[#EF4444]/15 px-2 py-0.5 font-latin text-[10px] font-bold text-[#FCA5A5]">
            <AlertTriangle className="h-3 w-3" />
            {probe.status}
          </span>
        )}
        {probe.state === "idle" && (
          <span className="shrink-0 rounded-sm bg-white/5 px-2 py-0.5 text-[10px] text-[#92A49B]">
            اضغط فحص
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px]">
        <a
          href={probe.path}
          target="_blank"
          rel="noopener noreferrer"
          dir="ltr"
          className={`font-latin inline-flex min-w-0 items-center gap-1 rounded-sm text-[#D8B467] hover:underline ${ADMIN_FOCUS_RING}`}
        >
          <span className="truncate">{probe.path}</span>
          <ExternalLink className="h-3 w-3 shrink-0" />
        </a>
        {probe.info && (
          <span className="shrink-0 text-[10.5px] text-[#9FB0A8]">
            {probe.info}
          </span>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Technical Endpoints & All Public Pages Live Check */}
      <AdminPanel corners tone="surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8B467]/15 pb-4">
          <div className="flex items-center gap-2.5">
            <Globe className="h-4 w-4 text-[#D8B467]" />
            <div>
              <h2 className="font-sacred text-xl font-bold text-[#F4EFE4]">
                فحص مسارات الـ SEO والفهرسة الحية
              </h2>
              <p className="text-xs text-[#92A49B]">
                يفحص <span className="font-latin text-[#E5C67E]">{probeTargets.length}</span> مساراً:
                ملفات الفهرسة، مفاتيح التحقق، المحاور، والصفحات العامة المنشورة
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleSubmitIndexNow()}
              disabled={submittingIndexNow}
              className={`${ADMIN_SECONDARY_BTN} border-[#2A8772]/50 bg-[#0D261F] text-[#8CD9C3] hover:bg-[#11352B]`}
            >
              {submittingIndexNow ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>إرسال الكل إلى IndexNow</span>
            </button>

            <button
              type="button"
              onClick={() => void runLiveProbes()}
              disabled={probing}
              className={`${ADMIN_SECONDARY_BTN} border-[#D8B467]/40 bg-[#1B5E4F]/40 text-[#F5DFA4] hover:bg-[#1B5E4F]/60`}
            >
              {probing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>فحص المسارات الآن</span>
            </button>
          </div>
        </div>

        {indexNowFeedback && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
              indexNowFeedback.ok
                ? "border-[#2A8772]/45 bg-[#0D261F] text-[#8CD9C3]"
                : "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FDE68A]"
            }`}
          >
            {indexNowFeedback.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{indexNowFeedback.message}</span>
          </div>
        )}

        {checkedCount > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="rounded-sm border border-[#2A8772]/40 bg-[#0D261F] px-2.5 py-1 font-semibold text-[#8CD9C3]">
              سليم (<span className="font-latin tabular-nums">{okCount}</span>)
            </span>
            {pendingCount > 0 && (
              <span className="rounded-sm border border-[#D8B467]/35 bg-[#D8B467]/12 px-2.5 py-1 font-semibold text-[#F5DFA4]">
                اختياري بانتظار المتجر (<span className="font-latin tabular-nums">{pendingCount}</span>)
              </span>
            )}
            {errorCount > 0 && (
              <span className="rounded-sm border border-[#EF4444]/40 bg-[#EF4444]/15 px-2.5 py-1 font-semibold text-[#FCA5A5]">
                أخطاء (<span className="font-latin tabular-nums">{errorCount}</span>)
              </span>
            )}
          </div>
        )}

        <div className="mt-5 space-y-5">
          <div>
            <p className="mb-2.5 text-xs font-bold tracking-wide text-[#D8B467]">
              01 • ملفات الفهرسة وروابط المتاجر ({infraProbes.length})
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {infraProbes.map(renderProbeCard)}
            </div>
          </div>

          <div className="border-t border-[#D8B467]/15 pt-5">
            <p className="mb-2.5 text-xs font-bold tracking-wide text-[#D8B467]">
              02 • الصفحات العامة ومحاور الـ SEO والمقالات المنشورة ({pageProbes.length})
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pageProbes.map(renderProbeCard)}
            </div>
          </div>
        </div>

        {/* External Webmaster Links */}
        <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[#D8B467]/15 pt-4">
          {[
            {
              label: "Google Search Console",
              href: "https://search.google.com/search-console",
            },
            {
              label: "Bing Webmaster Tools",
              href: "https://www.bing.com/webmasters",
            },
            {
              label: "PageSpeed Insights (اختبار السرعة)",
              href: `https://pagespeed.web.dev/analysis?url=${encodedProdUrl}`,
            },
          ].map((tool) => (
            <a
              key={tool.href}
              href={tool.href}
              target="_blank"
              rel="noopener noreferrer"
              className={ADMIN_SECONDARY_BTN}
            >
              <span>{tool.label}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          ))}
        </div>
      </AdminPanel>

      {/* Blog Posts SEO Completeness Audit */}
      <AdminPanel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-sacred text-xl font-bold text-[#F4EFE4]">
              تدقيق جودة المقالات (<span className="font-latin tabular-nums">{cleanCount} / {postAudits.length}</span> مكتملة الـ SEO)
            </h3>
            <p className="text-xs text-[#92A49B]">
              يفحص أطوال العناوين والأوصاف، وتوفر ملخص الذكاء الاصطناعي والأسئلة والترجمة الإنجليزية.
            </p>
          </div>
        </div>

        {postAudits.length === 0 ? (
          <AdminEmptyState
            title="لا توجد مقالات محفوظة بعد"
            description="انتقل لتبويب «المقالات والمدونة» لاستيراد المقالات الـ 4 التأسيسية أو كتابة مقال جديد."
          />
        ) : (
          <div className="space-y-3">
            {postAudits.map(({ post, issues }) => (
              <div
                key={post.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[#D8B467]/18 bg-[#07100D] p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {issues.length === 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-sm bg-[#2A8772]/25 px-2 py-0.5 text-[11px] font-bold text-[#8CD9C3]">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>مكتمل الـ SEO</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-sm bg-[#F59E0B]/15 px-2 py-0.5 text-[11px] font-bold text-[#FCD34D]">
                        <AlertTriangle className="h-3 w-3" />
                        <span>{issues.length} ملاحظات</span>
                      </span>
                    )}
                    <span className="font-latin text-[11px] text-[#92A49B]">
                      /blog/{post.slug}
                    </span>
                  </div>
                  <h4 className="mt-1.5 text-sm font-bold text-[#F4EFE4]">
                    {post.title_ar}
                  </h4>

                  {issues.length > 0 && (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {issues.map((issue) => (
                        <li
                          key={issue}
                          className="rounded-sm border border-[#F59E0B]/25 bg-[#F59E0B]/10 px-2 py-0.5 text-[11px] text-[#FDE68A]"
                        >
                          {issue}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onEditPost(post)}
                  className={`${ADMIN_SECONDARY_BTN} shrink-0`}
                >
                  <Edit3 className="h-3 w-3" />
                  <span>فتح للتعديل</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </AdminPanel>
    </div>
  );
}
