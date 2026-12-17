"use client";

import { FormEvent } from "react";
import { BookOpen, Loader2, X } from "lucide-react";
import { SANCTUARY_PRIMARY_CTA } from "@/shared/ui/GeometricMotifs";
import { MarkdownArticleBody } from "@/shared/ui/MarkdownArticleBody";
import {
  ADMIN_COMPACT_INPUT_CLASS,
  ADMIN_FOCUS_RING,
  ADMIN_INPUT_CLASS,
  ADMIN_TEXTAREA_CLASS,
  AdminPanel,
} from "@/features/admin/presentation/AdminUi";
import { BLOG_CATEGORY_LABELS } from "@/features/blog/domain/blog-rules";
import type {
  BlogFaqItem,
  BlogPostCategory,
  BlogPostStatus,
} from "@/shared/domain/entities";
import { PostFaqBuilder } from "./PostFaqBuilder";

export interface BlogPostEditorFormState {
  editingId: string | null;
  slug: string;
  category: BlogPostCategory;
  status: BlogPostStatus;
  readingMinutes: number;
  isFeatured: boolean;
  titleAr: string;
  excerptAr: string;
  tldrAr: string;
  contentMdAr: string;
  seoTitleAr: string;
  seoDescAr: string;
  seoKeywordsAr: string;
  faqAr: BlogFaqItem[];
  titleEn: string;
  excerptEn: string;
  tldrEn: string;
  contentMdEn: string;
  seoTitleEn: string;
  seoDescEn: string;
  seoKeywordsEn: string;
  faqEn: BlogFaqItem[];
}

interface PostEditorFormProps {
  form: BlogPostEditorFormState;
  langTab: "ar" | "en";
  editorView: "write" | "split" | "preview";
  saving: boolean;
  schemaMissing: boolean;
  onChangeForm: (patch: Partial<BlogPostEditorFormState>) => void;
  onChangeLangTab: (lang: "ar" | "en") => void;
  onChangeEditorView: (view: "write" | "split" | "preview") => void;
  onReset: () => void;
  onSubmit: (e: FormEvent) => void;
}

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

const MARKDOWN_SNIPPETS = [
  { label: "+ عنوان H2", snippet: "## عنوان فرعي\n\nنص الفقرة هنا." },
  { label: "+ قائمة", snippet: "- **نقطة مهمة:** تفاصيل الشرح." },
  { label: "+ خطوات", snippet: "1. الخطوة الأولى.\n2. الخطوة الثانية." },
  { label: "+ اقتباس", snippet: "> ملاحظة: اقرأ [الدليل الكامل](/guide)." },
] as const;

export function PostEditorForm({
  form,
  langTab,
  editorView,
  saving,
  schemaMissing,
  onChangeForm,
  onChangeLangTab,
  onChangeEditorView,
  onReset,
  onSubmit,
}: PostEditorFormProps) {
  const isAr = langTab === "ar";
  const currentBody = isAr ? form.contentMdAr : form.contentMdEn;
  const currentSeoTitle = isAr ? form.seoTitleAr : form.seoTitleEn;
  const currentSeoDesc = isAr ? form.seoDescAr : form.seoDescEn;
  const currentFaq = isAr ? form.faqAr : form.faqEn;

  const insertSnippet = (snippet: string) => {
    const nextBody = `${currentBody ? `${currentBody.trimEnd()}\n\n` : ""}${snippet}`;
    onChangeForm(isAr ? { contentMdAr: nextBody } : { contentMdEn: nextBody });
  };

  return (
    <AdminPanel corners tone="surface">
      <form onSubmit={onSubmit}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#D8B467]/15 pb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#D8B467]" />
            <h2 className="font-sacred text-xl font-bold text-[#F4EFE4]">
              {form.editingId
                ? "تعديل المقال"
                : "كتابة مقال جديد للبحث العربي والإنجليزي"}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-[#D8B467]/25 bg-[#07100D] p-1">
              <button
                type="button"
                onClick={() => onChangeLangTab("ar")}
                className={`min-h-8 rounded-lg px-3 py-1 text-xs font-bold transition-colors ${ADMIN_FOCUS_RING} ${
                  isAr
                    ? "bg-[#1B5E4F] text-[#F5DFA4]"
                    : "text-[#9FB0A8] hover:text-white"
                }`}
              >
                العربية (الأساسية)
              </button>
              <button
                type="button"
                onClick={() => onChangeLangTab("en")}
                className={`min-h-8 rounded-lg px-3 py-1 text-xs font-bold transition-colors ${ADMIN_FOCUS_RING} ${
                  !isAr
                    ? "bg-[#1B5E4F] text-[#F5DFA4]"
                    : "text-[#9FB0A8] hover:text-white"
                }`}
              >
                English
              </button>
            </div>

            {form.editingId && (
              <button
                type="button"
                onClick={onReset}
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
                onClick={() =>
                  onChangeForm({ slug: slugifyAscii(form.titleEn || form.slug) })
                }
                className="text-[11px] font-semibold text-[#8CD9C3] hover:underline"
              >
                توليد من العنوان الإنجليزي
              </button>
            </div>
            <input
              dir="ltr"
              value={form.slug}
              onChange={(e) => onChangeForm({ slug: e.target.value })}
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
              value={form.category}
              onChange={(e) =>
                onChangeForm({ category: e.target.value as BlogPostCategory })
              }
              className={`${ADMIN_INPUT_CLASS} text-xs font-bold`}
            >
              {Object.entries(BLOG_CATEGORY_LABELS).map(([k, label]) => (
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
              value={form.readingMinutes}
              onChange={(e) =>
                onChangeForm({
                  readingMinutes: Math.max(
                    1,
                    Math.min(60, Number(e.target.value) || 4)
                  ),
                })
              }
              className={`${ADMIN_INPUT_CLASS} font-latin tabular-nums`}
            />
          </div>
        </div>

        {/* Language Specific Content */}
        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#D8B467]">
              {isAr ? "عنوان المقال (عربي) *" : "Article Title (English)"}
            </label>
            <input
              dir={isAr ? "rtl" : "ltr"}
              value={isAr ? form.titleAr : form.titleEn}
              onChange={(e) =>
                onChangeForm(
                  isAr ? { titleAr: e.target.value } : { titleEn: e.target.value }
                )
              }
              required={isAr}
              placeholder={
                isAr
                  ? "حل مشكلة توقف الأذان على شاشة القفل..."
                  : "How to Fix Silent Adhan on Android..."
              }
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#D8B467]">
                {isAr ? "المقتطف (Excerpt) *" : "Excerpt (English)"}
              </label>
              <textarea
                dir={isAr ? "rtl" : "ltr"}
                rows={3}
                value={isAr ? form.excerptAr : form.excerptEn}
                onChange={(e) =>
                  onChangeForm(
                    isAr
                      ? { excerptAr: e.target.value }
                      : { excerptEn: e.target.value }
                  )
                }
                required={isAr}
                className={`${ADMIN_TEXTAREA_CLASS} text-xs`}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#D8B467]">
                {isAr
                  ? "ملخص الإجابة السريعة للذكاء الاصطناعي (TL;DR / GEO)"
                  : "AI & Search Summary (TL;DR / GEO)"}
              </label>
              <textarea
                dir={isAr ? "rtl" : "ltr"}
                rows={3}
                value={isAr ? form.tldrAr : form.tldrEn}
                onChange={(e) =>
                  onChangeForm(
                    isAr ? { tldrAr: e.target.value } : { tldrEn: e.target.value }
                  )
                }
                className={`${ADMIN_TEXTAREA_CLASS} text-xs`}
              />
            </div>
          </div>

          {/* Markdown Editor + Split / Live Preview */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-bold text-[#D8B467]">
                  {isAr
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
                      onClick={() => onChangeEditorView(mode.id)}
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
                  {MARKDOWN_SNIPPETS.map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() => insertSnippet(btn.snippet)}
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
                  dir={isAr ? "rtl" : "ltr"}
                  rows={12}
                  value={currentBody}
                  onChange={(e) =>
                    onChangeForm(
                      isAr
                        ? { contentMdAr: e.target.value }
                        : { contentMdEn: e.target.value }
                    )
                  }
                  required={isAr}
                  className={`${ADMIN_TEXTAREA_CLASS} min-h-[280px] text-xs`}
                />
              )}

              {editorView !== "write" && (
                <div
                  dir={isAr ? "rtl" : "ltr"}
                  className="min-h-[280px] max-h-[460px] overflow-y-auto rounded-xl border border-[#D8B467]/25 bg-[#0A1410] p-5"
                >
                  {currentBody.trim() ? (
                    <MarkdownArticleBody markdown={currentBody} />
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
                  className={`font-latin font-bold tabular-nums ${
                    currentSeoTitle.length <= 60
                      ? "text-[#8CD9C3]"
                      : "text-[#F5DFA4]"
                  }`}
                >
                  {currentSeoTitle.length} / 60
                </span>
              </div>
              <input
                dir={isAr ? "rtl" : "ltr"}
                value={currentSeoTitle}
                onChange={(e) =>
                  onChangeForm(
                    isAr
                      ? { seoTitleAr: e.target.value }
                      : { seoTitleEn: e.target.value }
                  )
                }
                placeholder="يستخدم عنوان المقال تلقائياً لو فارغ"
                className={`${ADMIN_COMPACT_INPUT_CLASS} w-full bg-[#0D1915]`}
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <label className="font-bold text-[#D8B467]">
                  SEO Description ({langTab.toUpperCase()})
                </label>
                <span
                  className={`font-latin font-bold tabular-nums ${
                    currentSeoDesc.length <= 160
                      ? "text-[#8CD9C3]"
                      : "text-[#F5DFA4]"
                  }`}
                >
                  {currentSeoDesc.length} / 160
                </span>
              </div>
              <input
                dir={isAr ? "rtl" : "ltr"}
                value={currentSeoDesc}
                onChange={(e) =>
                  onChangeForm(
                    isAr
                      ? { seoDescAr: e.target.value }
                      : { seoDescEn: e.target.value }
                  )
                }
                placeholder="يستخدم المقتطف تلقائياً لو فارغ"
                className={`${ADMIN_COMPACT_INPUT_CLASS} w-full bg-[#0D1915]`}
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-[#D8B467]">
                Keywords (مفصولة بفاصلة ,)
              </label>
              <input
                dir={isAr ? "rtl" : "ltr"}
                value={isAr ? form.seoKeywordsAr : form.seoKeywordsEn}
                onChange={(e) =>
                  onChangeForm(
                    isAr
                      ? { seoKeywordsAr: e.target.value }
                      : { seoKeywordsEn: e.target.value }
                  )
                }
                placeholder="نورك, حل الأذان, مواقيت الصلاة"
                className={`${ADMIN_COMPACT_INPUT_CLASS} w-full bg-[#0D1915]`}
              />
            </div>
          </div>

          <PostFaqBuilder
            langTab={langTab}
            items={currentFaq}
            onChange={(nextFaq) =>
              onChangeForm(isAr ? { faqAr: nextFaq } : { faqEn: nextFaq })
            }
          />
        </div>

        {/* Publish Options & Submit */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#D8B467]/15 pt-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#E2E8E5]">
              <input
                type="checkbox"
                checked={form.status === "published"}
                onChange={(e) =>
                  onChangeForm({
                    status: e.target.checked ? "published" : "draft",
                  })
                }
                className="h-4 w-4 accent-[#1B5E4F]"
              />
              <span>نشر المقال علناً الآن</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#F5DFA4]">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) =>
                  onChangeForm({ isFeatured: e.target.checked })
                }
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
            <span>{form.editingId ? "حفظ التعديلات" : "حفظ ونشر المقال"}</span>
          </button>
        </div>
      </form>
    </AdminPanel>
  );
}
