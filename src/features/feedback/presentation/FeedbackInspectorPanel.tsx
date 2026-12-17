"use client";

import {
  Check,
  ExternalLink,
  GitPullRequest,
  Loader2,
  Mail,
  Smartphone,
  Trash2,
} from "lucide-react";
import { SANCTUARY_PRIMARY_CTA } from "@/shared/ui/GeometricMotifs";
import {
  ADMIN_COMPACT_INPUT_CLASS,
  ADMIN_FOCUS_RING,
  ADMIN_SECONDARY_BTN,
  ADMIN_TEXTAREA_CLASS,
  AdminPanel,
} from "@/features/admin/presentation/AdminUi";
import { siteConfig } from "@/config/site";
import {
  FEEDBACK_CATEGORY_LABELS,
  FEEDBACK_PRIORITY_LABELS,
  FEEDBACK_STATUS_BADGE,
  FEEDBACK_STATUS_LABELS,
  buildGithubFeedbackIssueUrl,
} from "@/features/feedback/domain/feedback-rules";
import type {
  FeedbackItem,
  FeedbackPriority,
  FeedbackStatus,
} from "@/shared/domain/entities";

export interface FeedbackTriageDraft {
  status: FeedbackStatus;
  priority: FeedbackPriority;
  admin_notes: string;
  github_issue_url: string;
}

interface FeedbackInspectorPanelProps {
  item: FeedbackItem;
  draft: FeedbackTriageDraft;
  dirty: boolean;
  saving: boolean;
  saved: boolean;
  onPatchDraft: (patch: Partial<FeedbackTriageDraft>) => void;
  onSave: () => void;
  onDelete: () => void;
}

export function FeedbackInspectorPanel({
  item,
  draft,
  dirty,
  saving,
  saved,
  onPatchDraft,
  onSave,
  onDelete,
}: FeedbackInspectorPanelProps) {
  const prefilledGithubUrl = buildGithubFeedbackIssueUrl({
    githubRepoUrl: siteConfig.githubRepoUrl,
    category: item.category,
    message: item.message,
    deviceInfo: item.device_info,
    appVersion: item.app_version,
    locale: item.locale,
    sourceLabel: "Triaged from Noorak Admin Panel",
  });

  return (
    <div className="lg:sticky lg:top-24 lg:col-span-7">
      <AdminPanel corners tone="surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8B467]/15 pb-4">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="rounded-sm border border-[#D8B467]/35 bg-[#132922] px-2.5 py-0.5 font-bold text-[#F5DFA4]">
              {FEEDBACK_CATEGORY_LABELS[item.category]}
            </span>
            <span
              className={`rounded-sm border px-2 py-0.5 font-bold ${
                FEEDBACK_STATUS_BADGE[item.status]
              }`}
            >
              {FEEDBACK_STATUS_LABELS[item.status]}
            </span>
            <span className="font-latin rounded-sm border border-[#D8B467]/20 bg-[#07100D] px-2 py-0.5 text-[#92A49B]">
              {item.locale.toUpperCase()}
            </span>
            {item.app_version && (
              <span className="font-latin rounded-sm border border-[#2A8772]/45 bg-[#112E25] px-2 py-0.5 text-[#8CD9C3]">
                {item.app_version}
              </span>
            )}
            {dirty && (
              <span className="rounded-sm border border-[#F59E0B]/45 bg-[#F59E0B]/15 px-2 py-0.5 font-bold text-[#FCD34D]">
                تعديلات غير محفوظة
              </span>
            )}
          </div>

          <span className="font-latin text-[11px] tabular-nums text-[#7D8F87]">
            {new Date(item.created_at).toLocaleString("ar-EG")}
          </span>
        </div>

        {/* Full Message Body */}
        <div className="mt-4 rounded-xl border border-[#D8B467]/15 bg-[#07100D] p-4">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#F2EFE9]">
            {item.message}
          </p>
        </div>

        {/* Device & Contact Metadata */}
        {(item.device_info || item.contact) && (
          <div className="mt-3 flex flex-wrap gap-2.5 text-xs">
            {item.device_info && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8B467]/20 bg-[#0A1410] px-3 py-1.5 text-[#92A49B]">
                <Smartphone className="h-3.5 w-3.5 text-[#D8B467]" />
                <span>{item.device_info}</span>
              </div>
            )}
            {item.contact && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8B467]/20 bg-[#0A1410] px-3 py-1.5 text-[#E5C67E]">
                <Mail className="h-3.5 w-3.5 text-[#D8B467]" />
                <span dir="ltr" className="font-latin">
                  {item.contact}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Triage Form Controls */}
        <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`fb-status-${item.id}`}
              className="mb-1.5 block text-xs font-semibold text-[#92A49B]"
            >
              الحالة
            </label>
            <select
              id={`fb-status-${item.id}`}
              value={draft.status}
              onChange={(e) =>
                onPatchDraft({ status: e.target.value as FeedbackStatus })
              }
              className={`${ADMIN_COMPACT_INPUT_CLASS} w-full`}
            >
              {(Object.keys(FEEDBACK_STATUS_LABELS) as FeedbackStatus[]).map(
                (st) => (
                  <option key={st} value={st}>
                    {FEEDBACK_STATUS_LABELS[st]}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor={`fb-priority-${item.id}`}
              className="mb-1.5 block text-xs font-semibold text-[#92A49B]"
            >
              الأولوية
            </label>
            <select
              id={`fb-priority-${item.id}`}
              value={draft.priority}
              onChange={(e) =>
                onPatchDraft({ priority: e.target.value as FeedbackPriority })
              }
              className={`${ADMIN_COMPACT_INPUT_CLASS} w-full`}
            >
              {(Object.keys(FEEDBACK_PRIORITY_LABELS) as FeedbackPriority[]).map(
                (pr) => (
                  <option key={pr} value={pr}>
                    {FEEDBACK_PRIORITY_LABELS[pr]}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor={`fb-notes-${item.id}`}
              className="mb-1.5 block text-xs font-semibold text-[#92A49B]"
            >
              ملاحظات الإدارة الداخلية
            </label>
            <textarea
              id={`fb-notes-${item.id}`}
              rows={3}
              value={draft.admin_notes}
              onChange={(e) => onPatchDraft({ admin_notes: e.target.value })}
              placeholder="اكتب ما تم اتخاذه أو خطة الحل..."
              className={`${ADMIN_TEXTAREA_CLASS} text-xs`}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor={`fb-gh-${item.id}`}
              className="mb-1.5 block text-xs font-semibold text-[#92A49B]"
            >
              رابط GitHub Issue (اختياري)
            </label>
            <div className="flex items-center gap-2">
              <input
                id={`fb-gh-${item.id}`}
                type="url"
                dir="ltr"
                value={draft.github_issue_url}
                onChange={(e) =>
                  onPatchDraft({ github_issue_url: e.target.value })
                }
                placeholder="https://github.com/..."
                className={`${ADMIN_COMPACT_INPUT_CLASS} font-latin w-full`}
              />
              {draft.github_issue_url.startsWith("https://") && (
                <a
                  href={draft.github_issue_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="فتح الرابط"
                  className={`flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8B467]/30 bg-[#07100D] text-[#D8B467] hover:border-[#D8B467] ${ADMIN_FOCUS_RING}`}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#D8B467]/15 pt-4">
          <a
            href={prefilledGithubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={ADMIN_SECONDARY_BTN}
          >
            <GitPullRequest className="h-3.5 w-3.5" />
            <span>فتح كـ GitHub Issue</span>
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={onDelete}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 px-3.5 text-xs font-semibold text-[#FCA5A5] transition-colors hover:bg-[#EF4444]/20 disabled:opacity-50 ${ADMIN_FOCUS_RING}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>حذف</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={onSave}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-bold disabled:opacity-50 ${SANCTUARY_PRIMARY_CTA} ${ADMIN_FOCUS_RING}`}
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : saved ? (
                <Check className="h-3.5 w-3.5 text-[#8CD9C3]" />
              ) : null}
              <span>{saved ? "تم الحفظ" : "حفظ التغييرات"}</span>
            </button>
          </div>
        </div>
      </AdminPanel>
    </div>
  );
}
