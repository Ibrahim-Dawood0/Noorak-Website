"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  BookOpen,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FilePlus2,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { SANCTUARY_PRIMARY_CTA } from "@/components/GeometricMotifs";
import { MarkdownArticleBody } from "@/components/MarkdownArticleBody";
import { normalizeBlogPostRow } from "@/lib/blog-shared";
import { formatUtcDate } from "@/lib/format";
import {
  BlogFaqItem,
  BlogPostCategory,
  BlogPostItem,
  BlogPostStatus,
} from "@/lib/supabase/config";
import { ToastType, ADMIN_COMPACT_INPUT_CLASS, ADMIN_FOCUS_RING, ADMIN_INPUT_CLASS, ADMIN_SECONDARY_BTN, ADMIN_TEXTAREA_CLASS, AdminEmptyState, AdminFilterPills, AdminPanel } from "./AdminUi";

const CATEGORY_LABELS: Record<BlogPostCategory, string> = {
  adhan_reliability: "موثوقية الأذان والهواتف",
  desktop_windows: "سطح المكتب (Windows)",
  quran_hadith: "القرآن والحديث والأذكار",
  privacy_seasons: "الخصوصية والمواسم والهجري",
};

function slugifyAscii(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

export function PostsTab({
  posts,
  schemaMissing,
  initialPostToEdit,
  onPostsChange,
  onNotify,
}: {
  posts: BlogPostItem[];
  schemaMissing: boolean;
  initialPostToEdit?: BlogPostItem | null;
  onPostsChange: (next: BlogPostItem[]) => void;
  onNotify: (type: ToastType, message: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(
    initialPostToEdit?.id ?? null
  );
  const [langTab, setLangTab] = useState<"ar" | "en">("ar");
  const [editorView, setEditorView] = useState<"write" | "split" | "preview">("split");
  const [statusFilter, setStatusFilter] = useState<"all" | BlogPostStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [slug, setSlug] = useState(initialPostToEdit?.slug ?? "");
  const [category, setCategory] = useState<BlogPostCategory>(
    initialPostToEdit?.category ?? "adhan_reliability"
  );
  const [status, setStatus] = useState<BlogPostStatus>(
    initialPostToEdit?.status ?? "published"
  );
  const [readingMinutes, setReadingMinutes] = useState(
    initialPostToEdit?.reading_minutes ?? 4
  );
  const [isFeatured, setIsFeatured] = useState(
    initialPostToEdit?.is_featured ?? false
  );

  const [titleAr, setTitleAr] = useState(initialPostToEdit?.title_ar ?? "");
  const [excerptAr, setExcerptAr] = useState(initialPostToEdit?.excerpt_ar ?? "");
  const [tldrAr, setTldrAr] = useState(initialPostToEdit?.tldr_ar ?? "");
  const [contentMdAr, setContentMdAr] = useState(
    initialPostToEdit?.content_md_ar ?? ""
  );
  const [seoTitleAr, setSeoTitleAr] = useState(
    initialPostToEdit?.seo_title_ar ?? ""
  );
  const [seoDescAr, setSeoDescAr] = useState(
    initialPostToEdit?.seo_description_ar ?? ""
  );
  const [seoKeywordsAr, setSeoKeywordsAr] = useState(
    initialPostToEdit?.seo_keywords_ar.join(", ") ?? ""
  );
  const [faqAr, setFaqAr] = useState<BlogFaqItem[]>(
    initialPostToEdit?.faq_ar ?? []
  );

  const [titleEn, setTitleEn] = useState(initialPostToEdit?.title_en ?? "");
  const [excerptEn, setExcerptEn] = useState(
    initialPostToEdit?.excerpt_en ?? ""
  );
  const [tldrEn, setTldrEn] = useState(initialPostToEdit?.tldr_en ?? "");
  const [contentMdEn, setContentMdEn] = useState(
    initialPostToEdit?.content_md_en ?? ""
  );
  const [seoTitleEn, setSeoTitleEn] = useState(
    initialPostToEdit?.seo_title_en ?? ""
  );
  const [seoDescEn, setSeoDescEn] = useState(
    initialPostToEdit?.seo_description_en ?? ""
  );
  const [seoKeywordsEn, setSeoKeywordsEn] = useState(
    initialPostToEdit?.seo_keywords_en.join(", ") ?? ""
  );
  const [faqEn, setFaqEn] = useState<BlogFaqItem[]>(
    initialPostToEdit?.faq_en ?? []
  );

  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setLangTab("ar");
    setSlug("");
    setCategory("adhan_reliability");
    setStatus("published");
    setReadingMinutes(4);
    setIsFeatured(false);
    setTitleAr("");
    setExcerptAr("");
    setTldrAr("");
    setContentMdAr("");
    setSeoTitleAr("");
    setSeoDescAr("");
    setSeoKeywordsAr("");
    setFaqAr([]);
    setTitleEn("");
    setExcerptEn("");
    setTldrEn("");
    setContentMdEn("");
    setSeoTitleEn("");
    setSeoDescEn("");
    setSeoKeywordsEn("");
    setFaqEn([]);
  };

  const loadForEdit = (post: BlogPostItem) => {
    setEditingId(post.id);
    setSlug(post.slug);
    setCategory(post.category);
    setStatus(post.status);
    setReadingMinutes(post.reading_minutes);
    setIsFeatured(post.is_featured);
    setTitleAr(post.title_ar);
    setExcerptAr(post.excerpt_ar);
    setTldrAr(post.tldr_ar ?? "");
    setContentMdAr(post.content_md_ar);
    setSeoTitleAr(post.seo_title_ar ?? "");
    setSeoDescAr(post.seo_description_ar ?? "");
    setSeoKeywordsAr(post.seo_keywords_ar.join(", "));
    setFaqAr(post.faq_ar);
    setTitleEn(post.title_en ?? "");
    setExcerptEn(post.excerpt_en ?? "");
    setTldrEn(post.tldr_en ?? "");
    setContentMdEn(post.content_md_en ?? "");
    setSeoTitleEn(post.seo_title_en ?? "");
    setSeoDescEn(post.seo_description_en ?? "");
    setSeoKeywordsEn(post.seo_keywords_en.join(", "));
    setFaqEn(post.faq_en);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const insertMarkdownSnippet = (snippet: string) => {
    if (langTab === "ar") {
      setContentMdAr((prev) => `${prev ? `${prev.trimEnd()}\n\n` : ""}${snippet}`);
    } else {
      setContentMdEn((prev) => `${prev ? `${prev.trimEnd()}\n\n` : ""}${snippet}`);
    }
  };

  const handleSeedStarterPosts = async () => {
    if (seeding) return;
    setSeeding(true);
    try {
      const res = await fetch("/api/admin/posts/seed", { method: "POST" });
      const data = (await res.json()) as {
        ok?: boolean;
        items?: Record<string, unknown>[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        onNotify("error", data.error ?? "تعذر استيراد المقالات التأسيسية.");
        return;
      }
      if (Array.isArray(data.items)) {
        onPostsChange(data.items.map(normalizeBlogPostRow));
      }
      onNotify("success", "تمت مزامنة المقالات التأسيسية الـ 4 في Supabase.");
    } catch {
      onNotify("error", "تعذر الاتصال بالخادم.");
    } finally {
      setSeeding(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);

    try {
      const endpoint = editingId
        ? `/api/admin/posts/${editingId}`
        : "/api/admin/posts";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          category,
          status,
          reading_minutes: readingMinutes,
          is_featured: isFeatured,
          title_ar: titleAr,
          excerpt_ar: excerptAr,
          tldr_ar: tldrAr || null,
          content_md_ar: contentMdAr,
          seo_title_ar: seoTitleAr || null,
          seo_description_ar: seoDescAr || null,
          seo_keywords_ar: seoKeywordsAr,
          faq_ar: faqAr,
          title_en: titleEn || null,
          excerpt_en: excerptEn || null,
          tldr_en: tldrEn || null,
          content_md_en: contentMdEn || null,
          seo_title_en: seoTitleEn || null,
          seo_description_en: seoDescEn || null,
          seo_keywords_en: seoKeywordsEn,
          faq_en: faqEn,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        item?: Record<string, unknown>;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.item) {
        onNotify("error", data.error ?? "تعذر حفظ المقال.");
        return;
      }

      const saved = normalizeBlogPostRow(data.item);
      if (editingId) {
        onPostsChange(
          posts.map((p) => {
            if (p.id === saved.id) return saved;
            return saved.is_featured ? { ...p, is_featured: false } : p;
          })
        );
        onNotify("success", "تم تحديث المقال وتحديث صفحات الموقع.");
      } else {
        onPostsChange([
          saved,
          ...(saved.is_featured
            ? posts.map((p) => ({ ...p, is_featured: false }))
            : posts),
        ]);
        onNotify("success", "تم حفظ المقال بنجاح.");
      }
      resetForm();
    } catch {
      onNotify("error", "تعذر الاتصال بالخادم.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (post: BlogPostItem) => {
    setBusyId(post.id);
    const nextStatus: BlogPostStatus =
      post.status === "published" ? "draft" : "published";
    try {
      const res = await fetch(`/api/admin/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        item?: Record<string, unknown>;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.item) {
        onNotify("error", data.error ?? "تعذر تغيير حالة النشر.");
        return;
      }
      const updated = normalizeBlogPostRow(data.item);
      onPostsChange(posts.map((p) => (p.id === updated.id ? updated : p)));
      onNotify(
        "success",
        updated.status === "published" ? "تم نشر المقال." : "تم تحويل المقال لمسودة."
      );
    } catch {
      onNotify("error", "تعذر الاتصال بالخادم.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (post: BlogPostItem) => {
    if (!window.confirm(`هل تريد حذف مقال "${post.title_ar}" نهائياً؟`)) return;
    setBusyId(post.id);
    try {
      const res = await fetch(`/api/admin/posts/${post.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        onNotify("error", data.error ?? "تعذر حذف المقال.");
        return;
      }
      onPostsChange(posts.filter((p) => p.id !== post.id));
      if (editingId === post.id) resetForm();
      onNotify("success", "تم حذف المقال.");
    } catch {
      onNotify("error", "تعذر الاتصال بالخادم.");
    } finally {
      setBusyId(null);
    }
  };

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title_ar.toLowerCase().includes(q) ||
        (p.title_en ?? "").toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
      );
    });
  }, [posts, searchQuery, statusFilter]);

  const activeFaqList = langTab === "ar" ? faqAr : faqEn;
  const setActiveFaqList = langTab === "ar" ? setFaqAr : setFaqEn;
  const currentSeoTitle = langTab === "ar" ? seoTitleAr : seoTitleEn;
  const currentSeoDesc = langTab === "ar" ? seoDescAr : seoDescEn;

  return (
    <div className="space-y-6">
      {schemaMissing && (
        <div className="rounded-2xl border border-[#D8B467]/45 bg-[#1B160B] p-4 text-xs leading-relaxed text-[#F5DFA4]">
          جدول <code className="font-latin">public.blog_posts</code> غير موجود بعد في
          قاعدة بيانات Supabase. نفّذ آخر محتوى{" "}
          <code className="font-latin">supabase_schema.sql</code> داخل Supabase SQL
          Editor ثم حدّث اللوحة، وسيظل الموقع يعرض المقالات الـ 4 التأسيسية تلقائياً حتى
          يتم الربط.
        </div>
      )}

      {/* Top Actions Bar */}
      <AdminPanel className="p-4 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <AdminFilterPills<"all" | BlogPostStatus>
            ariaLabel="تصفية المقالات حسب الحالة"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "الكل", count: posts.length },
              {
                value: "published",
                label: "منشور",
                count: posts.filter((p) => p.status === "published").length,
              },
              {
                value: "draft",
                label: "مسودة",
                count: posts.filter((p) => p.status === "draft").length,
              },
            ]}
          />

          <button
            type="button"
            onClick={() => void handleSeedStarterPosts()}
            disabled={seeding || schemaMissing}
            className={ADMIN_SECONDARY_BTN}
          >
            {seeding ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FilePlus2 className="h-3.5 w-3.5" />
            )}
            <span>استيراد المقالات التأسيسية الـ 4</span>
          </button>
        </div>
      </AdminPanel>

      {/* Article Editor Form */}
      <AdminPanel corners tone="surface">
      <form onSubmit={handleSubmit}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#D8B467]/15 pb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#D8B467]" />
            <h2 className="font-sacred text-xl font-bold text-[#F4EFE4]">
              {editingId ? "تعديل المقال" : "كتابة مقال جديد للبحث العربي والإنجليزي"}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-[#D8B467]/25 bg-[#07100D] p-1">
              <button
                type="button"
                onClick={() => setLangTab("ar")}
                className={`min-h-8 rounded-lg px-3 py-1 text-xs font-bold transition-colors ${ADMIN_FOCUS_RING} ${
                  langTab === "ar"
                    ? "bg-[#1B5E4F] text-[#F5DFA4]"
                    : "text-[#9FB0A8] hover:text-white"
                }`}
              >
                العربية (الأساسية)
              </button>
              <button
                type="button"
                onClick={() => setLangTab("en")}
                className={`min-h-8 rounded-lg px-3 py-1 text-xs font-bold transition-colors ${ADMIN_FOCUS_RING} ${
                  langTab === "en"
                    ? "bg-[#1B5E4F] text-[#F5DFA4]"
                    : "text-[#9FB0A8] hover:text-white"
                }`}
              >
                English
              </button>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className={`inline-flex min-h-9 items-center gap-1 rounded-xl border border-white/15 px-3 text-xs text-[#9FB0A8] hover:text-white ${ADMIN_FOCUS_RING}`}
              >
                <X className="h-3.5 w-3.5" />
                <span>إلغاء</span>
              </button>
            )}
          </div>
        </div>

        {/* Shared Meta Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-bold text-[#D8B467]">
                الرابط اللطيف (URL Slug بالإنجليزية) *
              </label>
              <button
                type="button"
                onClick={() => setSlug(slugifyAscii(titleEn || slug))}
                className="text-[11px] font-semibold text-[#6EE7B7] hover:underline"
              >
                توليد من العنوان الإنجليزي
              </button>
            </div>
            <input
              dir="ltr"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="fix-adhan-lockscreen-xiaomi"
              required
              className={`${ADMIN_INPUT_CLASS} font-latin`}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#D8B467]">
              التصنيف
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as BlogPostCategory)}
              className={`${ADMIN_INPUT_CLASS} text-xs font-bold`}
            >
              {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#D8B467]">
              مدة القراءة (دقائق)
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={readingMinutes}
              onChange={(e) =>
                setReadingMinutes(Math.max(1, Math.min(60, Number(e.target.value) || 4)))
              }
              className={`${ADMIN_INPUT_CLASS} font-latin tabular-nums`}
            />
          </div>
        </div>

        {/* Language Specific Content */}
        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#D8B467]">
              {langTab === "ar" ? "عنوان المقال (عربي) *" : "Article Title (English)"}
            </label>
            <input
              dir={langTab === "ar" ? "rtl" : "ltr"}
              value={langTab === "ar" ? titleAr : titleEn}
              onChange={(e) =>
                langTab === "ar"
                  ? setTitleAr(e.target.value)
                  : setTitleEn(e.target.value)
              }
              required={langTab === "ar"}
              placeholder={
                langTab === "ar"
                  ? "حل مشكلة توقف الأذان على شاشة القفل..."
                  : "How to Fix Silent Adhan on Android..."
              }
              className="h-10 w-full rounded-xl border border-[#D8B467]/25 bg-[#07100D] px-3 text-sm text-[#F2EFE9] focus:border-[#D8B467] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#D8B467]">
                {langTab === "ar" ? "المقتطف (Excerpt) *" : "Excerpt (English)"}
              </label>
              <textarea
                dir={langTab === "ar" ? "rtl" : "ltr"}
                rows={3}
                value={langTab === "ar" ? excerptAr : excerptEn}
                onChange={(e) =>
                  langTab === "ar"
                    ? setExcerptAr(e.target.value)
                    : setExcerptEn(e.target.value)
                }
                required={langTab === "ar"}
                className="w-full rounded-xl border border-[#D8B467]/25 bg-[#07100D] p-3 text-xs leading-relaxed text-[#F2EFE9] focus:border-[#D8B467] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#D8B467]">
                {langTab === "ar"
                  ? "ملخص الإجابة السريعة للذكاء الاصطناعي (TL;DR / GEO)"
                  : "AI & Search Summary (TL;DR / GEO)"}
              </label>
              <textarea
                dir={langTab === "ar" ? "rtl" : "ltr"}
                rows={3}
                value={langTab === "ar" ? tldrAr : tldrEn}
                onChange={(e) =>
                  langTab === "ar"
                    ? setTldrAr(e.target.value)
                    : setTldrEn(e.target.value)
                }
                className="w-full rounded-xl border border-[#D8B467]/25 bg-[#07100D] p-3 text-xs leading-relaxed text-[#F2EFE9] focus:border-[#D8B467] focus:outline-none"
              />
            </div>
          </div>

          {/* Markdown Editor + Split / Live Preview */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-bold text-[#D8B467]">
                  {langTab === "ar"
                    ? "محتوى المقال (Markdown منظم) *"
                    : "Article Body (Structured Markdown)"}
                </label>
                <div className="inline-flex rounded-xl border border-[#D8B467]/25 bg-[#07100D] p-0.5 text-[11px] font-bold">
                  {(
                    [
                      { id: "write", label: "تحرير" },
                      { id: "split", label: "مقسوم" },
                      { id: "preview", label: "معاينة" },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setEditorView(mode.id)}
                      className={`min-h-7 rounded-lg px-2.5 py-0.5 transition-colors ${ADMIN_FOCUS_RING} ${
                        editorView === mode.id
                          ? "bg-[#1B5E4F] text-[#F5DFA4]"
                          : "text-[#9FB0A8] hover:text-white"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {editorView !== "preview" && (
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: "+ عنوان H2", snippet: "## عنوان فرعي\n\nنص الفقرة هنا." },
                    { label: "+ قائمة", snippet: "- **نقطة مهمة:** تفاصيل الشرح." },
                    { label: "+ خطوات", snippet: "1. الخطوة الأولى.\n2. الخطوة الثانية." },
                    { label: "+ اقتباس", snippet: "> ملاحظة: اقرأ [الدليل الكامل](/guide)." },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() => insertMarkdownSnippet(btn.snippet)}
                      className={`rounded-lg border border-[#D8B467]/25 bg-[#07100D] px-2.5 py-1 text-[10.5px] font-semibold text-[#E5C67E] hover:border-[#D8B467] ${ADMIN_FOCUS_RING}`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div
              className={`grid gap-4 ${
                editorView === "split" ? "xl:grid-cols-2" : "grid-cols-1"
              }`}
            >
              {editorView !== "preview" && (
                <textarea
                  dir={langTab === "ar" ? "rtl" : "ltr"}
                  rows={12}
                  value={langTab === "ar" ? contentMdAr : contentMdEn}
                  onChange={(e) =>
                    langTab === "ar"
                      ? setContentMdAr(e.target.value)
                      : setContentMdEn(e.target.value)
                  }
                  required={langTab === "ar"}
                  className={`${ADMIN_TEXTAREA_CLASS} min-h-[280px] text-xs`}
                />
              )}

              {editorView !== "write" && (
                <div
                  dir={langTab === "ar" ? "rtl" : "ltr"}
                  className="min-h-[280px] max-h-[460px] overflow-y-auto rounded-xl border border-[#D8B467]/25 bg-[#0A1410] p-5"
                >
                  {(langTab === "ar" ? contentMdAr : contentMdEn).trim() ? (
                    <MarkdownArticleBody
                      markdown={langTab === "ar" ? contentMdAr : contentMdEn}
                    />
                  ) : (
                    <p className="text-xs text-[#92A49B]">
                      اكتب نصاً في المحرر لتظهر المعاينة الحية هنا مباشرة...
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* SEO Fields with Live Character Counters */}
          <div className="grid gap-4 rounded-2xl border border-[#D8B467]/15 bg-[#07100D]/70 p-4 lg:grid-cols-3">
            <div>
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <label className="font-bold text-[#D8B467]">
                  SEO Title ({langTab.toUpperCase()})
                </label>
                <span
                  className={`font-latin font-bold ${
                    currentSeoTitle.length <= 60
                      ? "text-[#6EE7B7]"
                      : "text-[#F5DFA4]"
                  }`}
                >
                  {currentSeoTitle.length} / 60
                </span>
              </div>
              <input
                dir={langTab === "ar" ? "rtl" : "ltr"}
                value={currentSeoTitle}
                onChange={(e) =>
                  langTab === "ar"
                    ? setSeoTitleAr(e.target.value)
                    : setSeoTitleEn(e.target.value)
                }
                placeholder="يستخدم عنوان المقال تلقائياً لو فارغ"
                className="h-9 w-full rounded-xl border border-[#D8B467]/25 bg-[#0D1915] px-3 text-xs text-[#F2EFE9] focus:border-[#D8B467] focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <label className="font-bold text-[#D8B467]">
                  SEO Description ({langTab.toUpperCase()})
                </label>
                <span
                  className={`font-latin font-bold ${
                    currentSeoDesc.length <= 160
                      ? "text-[#6EE7B7]"
                      : "text-[#F5DFA4]"
                  }`}
                >
                  {currentSeoDesc.length} / 160
                </span>
              </div>
              <input
                dir={langTab === "ar" ? "rtl" : "ltr"}
                value={currentSeoDesc}
                onChange={(e) =>
                  langTab === "ar"
                    ? setSeoDescAr(e.target.value)
                    : setSeoDescEn(e.target.value)
                }
                placeholder="يستخدم المقتطف تلقائياً لو فارغ"
                className="h-9 w-full rounded-xl border border-[#D8B467]/25 bg-[#0D1915] px-3 text-xs text-[#F2EFE9] focus:border-[#D8B467] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#D8B467]">
                Keywords (مفصولة بفاصلة ,)
              </label>
              <input
                dir={langTab === "ar" ? "rtl" : "ltr"}
                value={langTab === "ar" ? seoKeywordsAr : seoKeywordsEn}
                onChange={(e) =>
                  langTab === "ar"
                    ? setSeoKeywordsAr(e.target.value)
                    : setSeoKeywordsEn(e.target.value)
                }
                placeholder="نورك, حل الأذان, مواقيت الصلاة"
                className="h-9 w-full rounded-xl border border-[#D8B467]/25 bg-[#0D1915] px-3 text-xs text-[#F2EFE9] focus:border-[#D8B467] focus:outline-none"
              />
            </div>
          </div>

          {/* Dynamic FAQ Builder */}
          <div className="rounded-2xl border border-[#D8B467]/15 bg-[#07100D]/70 p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-bold text-[#D8B467]">
                الأسئلة الشائعة داخل المقال (FAQPage Schema —{" "}
                {langTab.toUpperCase()})
              </span>
              <button
                type="button"
                onClick={() =>
                  setActiveFaqList([...activeFaqList, { q: "", a: "" }])
                }
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8B467]/30 px-2.5 py-1 text-[11px] font-bold text-[#E5C67E] hover:bg-white/5"
              >
                <Plus className="h-3 w-3" />
                <span>إضافة سؤال</span>
              </button>
            </div>
            {activeFaqList.length === 0 ? (
              <p className="text-[11px] text-[#92A49B]">
                لا توجد أسئلة مضافة لهذه اللغة بعد.
              </p>
            ) : (
              <div className="space-y-2.5">
                {activeFaqList.map((item, idx) => (
                  <div
                    key={idx}
                    className="grid gap-2 rounded-xl border border-white/10 bg-[#0D1915] p-2.5 sm:grid-cols-12"
                  >
                    <input
                      dir={langTab === "ar" ? "rtl" : "ltr"}
                      value={item.q}
                      placeholder="السؤال..."
                      onChange={(e) => {
                        const next = [...activeFaqList];
                        next[idx] = { ...next[idx], q: e.target.value };
                        setActiveFaqList(next);
                      }}
                      className="h-9 rounded-lg border border-[#D8B467]/20 bg-[#07100D] px-2.5 text-xs text-[#F2EFE9] sm:col-span-5"
                    />
                    <input
                      dir={langTab === "ar" ? "rtl" : "ltr"}
                      value={item.a}
                      placeholder="الإجابة المختصرة الواضحة..."
                      onChange={(e) => {
                        const next = [...activeFaqList];
                        next[idx] = { ...next[idx], a: e.target.value };
                        setActiveFaqList(next);
                      }}
                      className="h-9 rounded-lg border border-[#D8B467]/20 bg-[#07100D] px-2.5 text-xs text-[#F2EFE9] sm:col-span-6"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setActiveFaqList(
                          activeFaqList.filter((_, i) => i !== idx)
                        )
                      }
                      aria-label="حذف السؤال"
                      className="flex h-9 items-center justify-center rounded-lg border border-[#EF4444]/30 text-[#FCA5A5] hover:bg-[#EF4444]/10 sm:col-span-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Publish Options & Submit */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#D8B467]/15 pt-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#E2E8E5]">
              <input
                type="checkbox"
                checked={status === "published"}
                onChange={(e) =>
                  setStatus(e.target.checked ? "published" : "draft")
                }
                className="h-4 w-4 accent-[#1B5E4F]"
              />
              <span>نشر المقال علناً الآن</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#F5DFA4]">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#D8B467]"
              />
              <span>تثبيت كمقال مميز أعلى صفحة /blog</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving || schemaMissing}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-6 text-xs font-bold ${SANCTUARY_PRIMARY_CTA} ${ADMIN_FOCUS_RING} disabled:opacity-50`}
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{editingId ? "حفظ التعديلات" : "حفظ ونشر المقال"}</span>
          </button>
        </div>
      </form>
      </AdminPanel>

      {/* Posts List */}
      <AdminPanel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-sacred text-xl font-bold text-[#F4EFE4]">
            المقالات المسجلة (<span className="font-latin tabular-nums">{filteredPosts.length}</span>)
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-[#92A49B]" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث بالعنوان أو Slug..."
              className={`${ADMIN_COMPACT_INPUT_CLASS} w-full ps-9`}
            />
          </div>
        </div>

        {filteredPosts.length === 0 ? (
          <AdminEmptyState
            title="لا توجد مقالات مطابقة"
            description="لا توجد مقالات محفوظة تطابق البحث الحالي، أو يمكنك استيراد المقالات التأسيسية الـ 4 بالأعلى."
          />
        ) : (
          <div className="space-y-3">
            {filteredPosts.map((post) => {
              const busy = busyId === post.id;
              return (
                <div
                  key={post.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#D8B467]/18 bg-[#07100D] p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span
                        className={`rounded-sm px-2 py-0.5 font-bold ${
                          post.status === "published"
                            ? "bg-[#2A8772]/25 text-[#8CD9C3]"
                            : "bg-white/10 text-[#CBD5CE]"
                        }`}
                      >
                        {post.status === "published" ? "منشور" : "مسودة"}
                      </span>
                      {post.is_featured && (
                        <span className="inline-flex items-center gap-1 rounded-sm bg-[#D8B467]/20 px-2 py-0.5 font-bold text-[#F5DFA4]">
                          <Star className="h-3 w-3" />
                          <span>مميز</span>
                        </span>
                      )}
                      <span className="rounded-sm border border-[#D8B467]/25 px-2 py-0.5 text-[#D8B467]">
                        {CATEGORY_LABELS[post.category]}
                      </span>
                      <span className="font-latin text-[#92A49B]">
                        /{post.slug}
                      </span>
                      {post.published_at && (
                        <span className="font-latin tabular-nums text-[#92A49B]">
                          {formatUtcDate(post.published_at, "ar")}
                        </span>
                      )}
                    </div>
                    <h4 className="mt-1.5 text-sm font-bold text-[#F4EFE4]">
                      {post.title_ar}
                    </h4>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-9 items-center gap-1 rounded-lg border border-white/15 px-2.5 text-[11px] text-[#CBD5CE] hover:border-[#D8B467] hover:text-[#F5DFA4] ${ADMIN_FOCUS_RING}`}
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>معاينة</span>
                    </a>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleToggleStatus(post)}
                      className={`inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#D8B467]/30 px-2.5 text-[11px] font-semibold text-[#E5C67E] hover:bg-white/5 ${ADMIN_FOCUS_RING}`}
                    >
                      {post.status === "published" ? (
                        <>
                          <EyeOff className="h-3 w-3" />
                          <span>إخفاء</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" />
                          <span>نشر</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => loadForEdit(post)}
                      className={`inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#2A8772]/40 bg-[#14372E]/50 px-2.5 text-[11px] font-semibold text-[#8CD9C3] hover:brightness-110 ${ADMIN_FOCUS_RING}`}
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>تعديل</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDelete(post)}
                      aria-label="حذف المقال"
                      className={`inline-flex min-h-9 items-center justify-center rounded-lg border border-[#EF4444]/35 px-2.5 text-[11px] text-[#FCA5A5] hover:bg-[#EF4444]/10 ${ADMIN_FOCUS_RING}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AdminPanel>
    </div>
  );
}
