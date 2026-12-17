"use client";

import { FormEvent, useState } from "react";
import { RubElHizbMark } from "@/shared/ui/GeometricMotifs";
import { ADMIN_FOCUS_RING, ToastType } from "@/features/admin/presentation/AdminUi";
import {
  extractReleaseNotesBullets,
  findMissingGithubReleases,
} from "@/features/releases/domain/release-rules";
import type { GitHubReleaseSummaryItem } from "@/lib/github-release";
import type { AppReleaseItem } from "@/shared/domain/entities";
import { ReleaseEditorForm, ReleaseFormState } from "./ReleaseEditorForm";
import { ReleasesLedgerList } from "./ReleasesLedgerList";

interface ReleasesTabProps {
  releases: AppReleaseItem[];
  githubReleases: GitHubReleaseSummaryItem[];
  onReleasesChange: (next: AppReleaseItem[]) => void;
  onNotify: (type: ToastType, message: string) => void;
}

function toLocalDateInput(iso: string | null | undefined): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return new Date().toISOString().slice(0, 10);
  return date.toISOString().slice(0, 10);
}

function createEmptyForm(): ReleaseFormState {
  return {
    editingId: null,
    version: "",
    release_type: "minor",
    released_at: new Date().toISOString().slice(0, 10),
    title_ar: "",
    title_en: "",
    summary_ar: "",
    summary_en: "",
    apk_url: "",
    github_release_url: "",
    is_published: true,
    is_featured: false,
    highlights_ar: [{ type: "feature", text: "" }],
    highlights_en: [],
  };
}

export function ReleasesTab({
  releases,
  githubReleases,
  onReleasesChange,
  onNotify,
}: ReleasesTabProps) {
  const [form, setForm] = useState<ReleaseFormState>(createEmptyForm);
  const [saving, setSaving] = useState(false);

  const missingGithubReleases = findMissingGithubReleases(releases, githubReleases);

  const patchForm = (patch: Partial<ReleaseFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const importFromGithub = (tagName: string) => {
    const gh = githubReleases.find((r) => r.version === tagName);
    if (!gh) return;

    setForm((prev) => ({
      ...prev,
      editingId: null,
      version: gh.version,
      released_at: toLocalDateInput(gh.publishedAt),
      title_ar: `إصدار ${gh.version}`,
      title_en: gh.name,
      apk_url: gh.apkUrl ?? "",
      github_release_url: gh.htmlUrl,
      highlights_ar: extractReleaseNotesBullets(gh.notes),
    }));
    onNotify("info", `تم استيراد مسودة الإصدار ${gh.version} من GitHub.`);
  };

  const loadForEdit = (item: AppReleaseItem) => {
    setForm({
      editingId: item.id,
      version: item.version,
      release_type: item.release_type,
      released_at: toLocalDateInput(item.released_at),
      title_ar: item.title_ar,
      title_en: item.title_en ?? "",
      summary_ar: item.summary_ar ?? "",
      summary_en: item.summary_en ?? "",
      apk_url: item.apk_url ?? "",
      github_release_url: item.github_release_url ?? "",
      is_published: item.is_published,
      is_featured: item.is_featured,
      highlights_ar:
        item.highlights_ar.length > 0
          ? item.highlights_ar
          : [{ type: "feature", text: "" }],
      highlights_en: item.highlights_en,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);

    const payload = {
      version: form.version.trim(),
      release_type: form.release_type,
      released_at: form.released_at,
      title_ar: form.title_ar.trim(),
      title_en: form.title_en.trim() || null,
      summary_ar: form.summary_ar.trim() || null,
      summary_en: form.summary_en.trim() || null,
      apk_url: form.apk_url.trim() || null,
      github_release_url: form.github_release_url.trim() || null,
      is_published: form.is_published,
      is_featured: form.is_featured,
      highlights_ar: form.highlights_ar.filter((h) => h.text.trim().length > 0),
      highlights_en: form.highlights_en.filter((h) => h.text.trim().length > 0),
    };

    try {
      const endpoint = form.editingId
        ? `/api/admin/releases/${form.editingId}`
        : "/api/admin/releases";
      const method = form.editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        item?: AppReleaseItem;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.item) {
        onNotify("error", data.error ?? "تعذر حفظ الإصدار.");
        return;
      }

      if (form.editingId) {
        onReleasesChange(
          releases.map((r) => (r.id === data.item!.id ? data.item! : r))
        );
        onNotify("success", `تم تحديث الإصدار ${data.item.version}.`);
      } else {
        onReleasesChange([data.item!, ...releases]);
        onNotify("success", `تمت إضافة الإصدار ${data.item.version} للـ Timeline.`);
      }
      setForm(createEmptyForm());
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item: AppReleaseItem) => {
    const res = await fetch(`/api/admin/releases/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: !item.is_published }),
    });
    const data = (await res.json()) as { ok?: boolean; item?: AppReleaseItem };
    if (res.ok && data.ok && data.item) {
      onReleasesChange(
        releases.map((r) => (r.id === item.id ? data.item! : r))
      );
      onNotify(
        "success",
        data.item.is_published
          ? `تم نشر الإصدار ${data.item.version} على الموقع.`
          : `تم إخفاء الإصدار ${data.item.version} كمسودة.`
      );
    } else {
      onNotify("error", "تعذر تغيير حالة النشر.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("حذف هذا الإصدار من الـ Timeline؟")) return;
    const res = await fetch(`/api/admin/releases/${id}`, { method: "DELETE" });
    if (res.ok) {
      onReleasesChange(releases.filter((r) => r.id !== id));
      if (form.editingId === id) setForm(createEmptyForm());
      onNotify("success", "تم حذف الإصدار.");
    } else {
      onNotify("error", "تعذر حذف الإصدار.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Missing from GitHub quick banner */}
      {missingGithubReleases.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8B467]/35 bg-[#12221C] px-4 py-3 text-xs">
          <div className="flex items-center gap-2 text-[#F5DFA4]">
            <RubElHizbMark className="h-4 w-4 text-[#D8B467]" />
            <span>
              توجد إصدارات على GitHub غير مضافة بعد للـ Timeline:
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {missingGithubReleases.slice(0, 5).map((gh) => (
              <button
                key={gh.version}
                type="button"
                onClick={() => importFromGithub(gh.version)}
                className={`font-latin rounded-lg border border-[#D8B467]/45 bg-[#07100D] px-2.5 py-1 text-[11px] font-bold text-[#F2D184] transition-colors hover:bg-[#1B5E4F]/50 ${ADMIN_FOCUS_RING}`}
              >
                + استيراد {gh.version}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <ReleaseEditorForm
          form={form}
          saving={saving}
          githubReleases={githubReleases}
          onChangeForm={patchForm}
          onImportGithub={importFromGithub}
          onReset={() => setForm(createEmptyForm())}
          onSubmit={(e) => void handleSubmit(e)}
        />

        <ReleasesLedgerList
          releases={releases}
          editingId={form.editingId}
          onTogglePublish={(item) => void togglePublish(item)}
          onEdit={loadForEdit}
          onDelete={(id) => void handleDelete(id)}
        />
      </div>
    </div>
  );
}
