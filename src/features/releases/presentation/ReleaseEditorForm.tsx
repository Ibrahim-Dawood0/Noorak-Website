"use client";

import { FormEvent, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Eye,
  Loader2,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import {
  ManuscriptCorners,
  SANCTUARY_PRIMARY_CTA,
} from "@/shared/ui/GeometricMotifs";
import {
  ADMIN_COMPACT_INPUT_CLASS,
  ADMIN_FOCUS_RING,
  ADMIN_SECONDARY_BTN,
} from "@/features/admin/presentation/AdminUi";
import type { GitHubReleaseSummaryItem } from "@/lib/github-release";
import type {
  ReleaseHighlight,
  ReleaseType,
} from "@/shared/domain/entities";
import { ReleaseHighlightsBuilder } from "./ReleaseHighlightsBuilder";

export interface ReleaseFormState {
  editingId: string | null;
  version: string;
  release_type: ReleaseType;
  released_at: string;
  title_ar: string;
  title_en: string;
  summary_ar: string;
  summary_en: string;
  apk_url: string;
  github_release_url: string;
  is_published: boolean;
  is_featured: boolean;
  highlights_ar: ReleaseHighlight[];
  highlights_en: ReleaseHighlight[];
}

interface ReleaseEditorFormProps {
  form: ReleaseFormState;
  saving: boolean;
  githubReleases: GitHubReleaseSummaryItem[];
  onChangeForm: (patch: Partial<ReleaseFormState>) => void;
  onImportGithub: (tagName: string) => void;
  onReset: () => void;
  onSubmit: (e: FormEvent) => void;
}

export function ReleaseEditorForm({
  form,
  saving,
  githubReleases,
  onChangeForm,
  onImportGithub,
  onReset,
  onSubmit,
}: ReleaseEditorFormProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [previewLang, setPreviewLang] = useState<"ar" | "en">("ar");

  const previewHighlights =
    previewLang === "ar"
      ? form.highlights_ar.filter((h) => h.text.trim())
      : form.highlights_en.filter((h) => h.text.trim()).length > 0
        ? form.highlights_en.filter((h) => h.text.trim())
        : form.highlights_ar.filter((h) => h.text.trim());

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-2xl border border-[#D8B467]/30 bg-[#0D1915] p-5 lg:col-span-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[#F4EFE4]">
          {form.editingId
            ? `تعديل الإصدار ${form.version}`
            : "إضافة إصدار جديد للـ Timeline"}
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className={ADMIN_SECONDARY_BTN}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{showPreview ? "إخفاء المعاينة" : "معاينة البطاقة"}</span>
          </button>

          {githubReleases.length > 0 && !form.editingId && (
            <select
              defaultValue=""
              aria-label="استيراد من GitHub"
              onChange={(e) => {
                if (e.target.value) onImportGithub(e.target.value);
                e.target.value = "";
              }}
              className={`${ADMIN_COMPACT_INPUT_CLASS} text-[#E5C67E]`}
            >
              <option value="" disabled>
                استيراد من GitHub...
              </option>
              {githubReleases.map((gh) => (
                <option key={gh.version} value={gh.version}>
                  {gh.version} ({gh.downloadCount} تحميل)
                </option>
              ))}
            </select>
          )}

          {form.editingId && (
            <button
              type="button"
              onClick={onReset}
              className={`inline-flex min-h-10 items-center gap-1 rounded-xl border border-white/15 bg-[#07100D] px-3 text-xs text-[#92A49B] hover:text-white ${ADMIN_FOCUS_RING}`}
            >
              <X className="h-3.5 w-3.5" />
              <span>إلغاء التعديل</span>
            </button>
          )}
        </div>
      </div>

      {showPreview && (
        <div
          dir={previewLang === "ar" ? "rtl" : "ltr"}
          className="relative overflow-hidden rounded-2xl border border-[#D8B467]/45 bg-gradient-to-br from-[#0F211B] via-[#0D1915] to-[#091310] p-5"
        >
          <ManuscriptCorners />
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#D8B467]">
              معاينة حية للبطاقة في الصفحة الرئيسية
            </span>
            <div className="flex gap-1">
              {(["ar", "en"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setPreviewLang(lang)}
                  className={`rounded-lg px-2 py-0.5 font-latin text-[10px] font-bold uppercase ${ADMIN_FOCUS_RING} ${
                    previewLang === lang
                      ? "bg-[#D8B467]/25 text-[#F6E2A8]"
                      : "bg-black/25 text-[#92A49B]"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-latin rounded-lg border border-[#D8B467]/45 bg-[#132922] px-2.5 py-0.5 text-xs font-extrabold text-[#F5DFA4]">
                {form.version || "v1.0.0"}
              </span>
              <span className="rounded-lg border border-[#D8B467]/20 bg-[#07100D] px-2 py-0.5 text-[10px] font-semibold text-[#D8B467]">
                {form.release_type}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#92A49B]">
              <Calendar className="h-3 w-3 text-[#D8B467]" />
              {form.released_at}
            </span>
          </div>

          <h4 className="font-sacred mt-3 text-lg font-bold text-[#F4EFE4]">
            {previewLang === "ar"
              ? form.title_ar || "عنوان الإصدار بالعربية"
              : form.title_en || form.title_ar || "Release Title"}
          </h4>

          {(previewLang === "ar"
            ? form.summary_ar
            : form.summary_en || form.summary_ar) && (
            <p className="mt-1.5 text-xs leading-relaxed text-[#9FB0A8]">
              {previewLang === "ar"
                ? form.summary_ar
                : form.summary_en || form.summary_ar}
            </p>
          )}

          {previewHighlights.length > 0 && (
            <ul className="mt-3 space-y-1.5 border-t border-[#D8B467]/15 pt-3">
              {previewHighlights.map((h, i) => {
                const Icon =
                  h.type === "fix"
                    ? Wrench
                    : h.type === "improvement"
                      ? Zap
                      : CheckCircle2;
                const color =
                  h.type === "fix"
                    ? "border-[#2A8772]/50 bg-[#112E25] text-[#8CD9C3]"
                    : h.type === "improvement"
                      ? "border-[#D8B467]/40 bg-[#D8B467]/12 text-[#F5DFA4]"
                      : "border-[#D8B467]/45 bg-[#D8B467]/15 text-[#F6E2A8]";
                return (
                  <li key={i} className="flex items-start gap-2 text-xs text-[#E2E8E5]">
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${color}`}
                    >
                      <Icon className="h-2.5 w-2.5" />
                      {h.type}
                    </span>
                    <span>{h.text}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs text-[#92A49B]">رقم الإصدار *</label>
          <input
            type="text"
            required
            dir="ltr"
            value={form.version}
            onChange={(e) => onChangeForm({ version: e.target.value })}
            placeholder="v1.2.0"
            className={`${ADMIN_COMPACT_INPUT_CLASS} font-latin w-full`}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#92A49B]">نوع التحديث</label>
          <select
            value={form.release_type}
            onChange={(e) =>
              onChangeForm({ release_type: e.target.value as ReleaseType })
            }
            className={`${ADMIN_COMPACT_INPUT_CLASS} w-full`}
          >
            <option value="major">رئيسي (Major)</option>
            <option value="minor">ميزات (Minor)</option>
            <option value="patch">تحسينات (Patch)</option>
            <option value="hotfix">إصلاح عاجل (Hotfix)</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#92A49B]">تاريخ الإصدار</label>
          <input
            type="date"
            dir="ltr"
            value={form.released_at}
            onChange={(e) => onChangeForm({ released_at: e.target.value })}
            className={`${ADMIN_COMPACT_INPUT_CLASS} font-latin w-full`}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs text-[#92A49B]">العنوان بالعربية *</label>
          <input
            type="text"
            required
            value={form.title_ar}
            onChange={(e) => onChangeForm({ title_ar: e.target.value })}
            placeholder="تحديث دقة الأذان والمصحف..."
            className={`${ADMIN_COMPACT_INPUT_CLASS} w-full`}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#92A49B]">العنوان بالإنجليزية</label>
          <input
            type="text"
            dir="ltr"
            value={form.title_en}
            onChange={(e) => onChangeForm({ title_en: e.target.value })}
            placeholder="Adhan reliability & Quran update..."
            className={`${ADMIN_COMPACT_INPUT_CLASS} w-full`}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs text-[#92A49B]">نبذة مختصرة (عربي)</label>
          <textarea
            rows={2}
            value={form.summary_ar}
            onChange={(e) => onChangeForm({ summary_ar: e.target.value })}
            className={`w-full rounded-xl border border-[var(--sanctuary-border)] bg-[#07100D] p-3 text-xs text-[#F2EFE9] ${ADMIN_FOCUS_RING}`}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#92A49B]">Summary (English)</label>
          <textarea
            rows={2}
            dir="ltr"
            value={form.summary_en}
            onChange={(e) => onChangeForm({ summary_en: e.target.value })}
            className={`w-full rounded-xl border border-[var(--sanctuary-border)] bg-[#07100D] p-3 text-xs text-[#F2EFE9] ${ADMIN_FOCUS_RING}`}
          />
        </div>
      </div>

      <ReleaseHighlightsBuilder
        lang="ar"
        items={form.highlights_ar}
        onChange={(next) => onChangeForm({ highlights_ar: next })}
      />

      <ReleaseHighlightsBuilder
        lang="en"
        items={form.highlights_en}
        onChange={(next) => onChangeForm({ highlights_en: next })}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs text-[#92A49B]">رابط APK مباشر (اختياري)</label>
          <input
            type="url"
            dir="ltr"
            value={form.apk_url}
            onChange={(e) => onChangeForm({ apk_url: e.target.value })}
            placeholder="https://github.com/.../releases/download/..."
            className={`${ADMIN_COMPACT_INPUT_CLASS} font-latin w-full`}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#92A49B]">رابط Release على GitHub</label>
          <input
            type="url"
            dir="ltr"
            value={form.github_release_url}
            onChange={(e) => onChangeForm({ github_release_url: e.target.value })}
            placeholder="https://github.com/.../releases/tag/..."
            className={`${ADMIN_COMPACT_INPUT_CLASS} font-latin w-full`}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-[#F2EFE9]">
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={form.is_published}
            onChange={(e) => onChangeForm({ is_published: e.target.checked })}
            className="h-4 w-4 accent-[#10B981]"
          />
          <span>نشر على الصفحة الرئيسية فوراً</span>
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={form.is_featured}
            onChange={(e) => onChangeForm({ is_featured: e.target.checked })}
            className="h-4 w-4 accent-[#D8B467]"
          />
          <span>تمييز كإصدار بارز</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={saving}
        className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-xs font-bold ${SANCTUARY_PRIMARY_CTA} ${ADMIN_FOCUS_RING}`}
      >
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{form.editingId ? "حفظ تعديلات الإصدار" : "نشر / حفظ في الـ Timeline"}</span>
      </button>
    </form>
  );
}
