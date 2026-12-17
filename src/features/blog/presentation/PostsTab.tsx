"use client";

import { FormEvent, useMemo, useState } from "react";
import { FilePlus2, Loader2 } from "lucide-react";
import {
  ADMIN_SECONDARY_BTN,
  AdminFilterPills,
  AdminPanel,
  ToastType,
} from "@/features/admin/presentation/AdminUi";
import { normalizeBlogPostRow } from "@/features/blog/domain/blog-rules";
import type { BlogPostItem, BlogPostStatus } from "@/shared/domain/entities";
import {
  BlogPostEditorFormState,
  PostEditorForm,
} from "./PostEditorForm";
import { PostsLedgerList } from "./PostsLedgerList";

function createInitialFormState(
  post?: BlogPostItem | null
): BlogPostEditorFormState {
  return {
    editingId: post?.id ?? null,
    slug: post?.slug ?? "",
    category: post?.category ?? "adhan_reliability",
    status: post?.status ?? "published",
    readingMinutes: post?.reading_minutes ?? 4,
    isFeatured: post?.is_featured ?? false,
    titleAr: post?.title_ar ?? "",
    excerptAr: post?.excerpt_ar ?? "",
    tldrAr: post?.tldr_ar ?? "",
    contentMdAr: post?.content_md_ar ?? "",
    seoTitleAr: post?.seo_title_ar ?? "",
    seoDescAr: post?.seo_description_ar ?? "",
    seoKeywordsAr: post?.seo_keywords_ar.join(", ") ?? "",
    faqAr: post?.faq_ar ?? [],
    titleEn: post?.title_en ?? "",
    excerptEn: post?.excerpt_en ?? "",
    tldrEn: post?.tldr_en ?? "",
    contentMdEn: post?.content_md_en ?? "",
    seoTitleEn: post?.seo_title_en ?? "",
    seoDescEn: post?.seo_description_en ?? "",
    seoKeywordsEn: post?.seo_keywords_en.join(", ") ?? "",
    faqEn: post?.faq_en ?? [],
  };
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
  const [form, setForm] = useState<BlogPostEditorFormState>(() =>
    createInitialFormState(initialPostToEdit)
  );
  const [langTab, setLangTab] = useState<"ar" | "en">("ar");
  const [editorView, setEditorView] = useState<"write" | "split" | "preview">("split");
  const [statusFilter, setStatusFilter] = useState<"all" | BlogPostStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const patchForm = (patch: Partial<BlogPostEditorFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const resetForm = () => {
    setLangTab("ar");
    setForm(createInitialFormState(null));
  };

  const loadForEdit = (post: BlogPostItem) => {
    setForm(createInitialFormState(post));
    window.scrollTo({ top: 0, behavior: "smooth" });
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
      const endpoint = form.editingId
        ? `/api/admin/posts/${form.editingId}`
        : "/api/admin/posts";
      const method = form.editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: form.slug,
          category: form.category,
          status: form.status,
          reading_minutes: form.readingMinutes,
          is_featured: form.isFeatured,
          title_ar: form.titleAr,
          excerpt_ar: form.excerptAr,
          tldr_ar: form.tldrAr || null,
          content_md_ar: form.contentMdAr,
          seo_title_ar: form.seoTitleAr || null,
          seo_description_ar: form.seoDescAr || null,
          seo_keywords_ar: form.seoKeywordsAr,
          faq_ar: form.faqAr,
          title_en: form.titleEn || null,
          excerpt_en: form.excerptEn || null,
          tldr_en: form.tldrEn || null,
          content_md_en: form.contentMdEn || null,
          seo_title_en: form.seoTitleEn || null,
          seo_description_en: form.seoDescEn || null,
          seo_keywords_en: form.seoKeywordsEn,
          faq_en: form.faqEn,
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
      if (form.editingId) {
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
        updated.status === "published"
          ? "تم نشر المقال."
          : "تم تحويل المقال لمسودة."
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
      if (form.editingId === post.id) resetForm();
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

      <PostEditorForm
        form={form}
        langTab={langTab}
        editorView={editorView}
        saving={saving}
        schemaMissing={schemaMissing}
        onChangeForm={patchForm}
        onChangeLangTab={setLangTab}
        onChangeEditorView={setEditorView}
        onReset={resetForm}
        onSubmit={(e) => void handleSubmit(e)}
      />

      <PostsLedgerList
        posts={filteredPosts}
        searchQuery={searchQuery}
        busyId={busyId}
        onChangeSearch={setSearchQuery}
        onToggleStatus={(post) => void handleToggleStatus(post)}
        onEdit={loadForEdit}
        onDelete={(post) => void handleDelete(post)}
      />
    </div>
  );
}
