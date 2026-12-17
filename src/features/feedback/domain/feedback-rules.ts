import type {
  FeedbackCategory,
  FeedbackPriority,
  FeedbackStatus,
} from "@/shared/domain/entities";

export const FEEDBACK_STATUS_LABELS: Record<FeedbackStatus, string> = {
  new: "جديد",
  reviewing: "قيد المراجعة",
  resolved: "تم الحل",
  archived: "مؤرشف",
};

export const FEEDBACK_STATUS_BADGE: Record<FeedbackStatus, string> = {
  new: "border-[#F59E0B]/45 bg-[#F59E0B]/12 text-[#FCD34D]",
  reviewing: "border-[#D8B467]/45 bg-[#D8B467]/12 text-[#F5DFA4]",
  resolved: "border-[#2A8772]/50 bg-[#112E25] text-[#8CD9C3]",
  archived: "border-white/15 bg-white/5 text-[#92A49B]",
};

export const FEEDBACK_PRIORITY_LABELS: Record<FeedbackPriority, string> = {
  low: "منخفضة",
  medium: "متوسطة",
  high: "عالية",
  critical: "حرجة",
};

export const FEEDBACK_CATEGORY_LABELS: Record<FeedbackCategory, string> = {
  bug: "مشكلة / عطل",
  suggestion: "اقتراح ميزة",
  adhan_times: "مواقيت الأذان",
  other: "أخرى",
};

export const VALID_FEEDBACK_CATEGORIES = new Set<FeedbackCategory>([
  "bug",
  "suggestion",
  "adhan_times",
  "other",
]);

export const VALID_FEEDBACK_STATUSES = new Set<FeedbackStatus>([
  "new",
  "reviewing",
  "resolved",
  "archived",
]);

export const VALID_FEEDBACK_PRIORITIES = new Set<FeedbackPriority>([
  "low",
  "medium",
  "high",
  "critical",
]);

export function isValidFeedbackStatus(value: unknown): value is FeedbackStatus {
  return (
    typeof value === "string" &&
    VALID_FEEDBACK_STATUSES.has(value as FeedbackStatus)
  );
}

export function buildGithubFeedbackIssueUrl(params: {
  githubRepoUrl: string;
  category: FeedbackCategory;
  message: string;
  deviceInfo?: string | null;
  appVersion?: string | null;
  locale?: string | null;
  sourceLabel?: string;
}): string {
  const titlePrefix: Record<FeedbackCategory, string> = {
    bug: "[Bug]",
    suggestion: "[Suggestion]",
    adhan_times: "[Adhan / Prayer Times]",
    other: "[Feedback]",
  };
  const labelMap: Record<FeedbackCategory, string> = {
    bug: "bug",
    suggestion: "enhancement",
    adhan_times: "bug",
    other: "feedback",
  };

  const shortTitle = `${titlePrefix[params.category]} ${params.message
    .replace(/\s+/g, " ")
    .slice(0, 65)}`;

  const bodyLines = [
    params.message,
    "",
    params.appVersion ? `**App Version:** ${params.appVersion}` : "",
    params.deviceInfo ? `**Device:** ${params.deviceInfo}` : "",
    params.locale ? `**Locale:** ${params.locale}` : "",
    `_${params.sourceLabel ?? "Submitted via Noorak Landing Page"}_`,
  ].filter(Boolean);

  const query = new URLSearchParams({
    title: shortTitle,
    body: bodyLines.join("\n"),
    labels: labelMap[params.category],
  });
  return `${params.githubRepoUrl}/issues/new?${query.toString()}`;
}

export type ValidatePublicFeedbackResult =
  | { kind: "honeypot" }
  | { kind: "error"; error: string }
  | {
      kind: "valid";
      category: FeedbackCategory;
      message: string;
      deviceInfo: string;
      contact: string;
      locale: "ar" | "en";
      appVersion: string;
      idempotencyKey?: string;
    };

export function validatePublicFeedbackInput(
  body: Record<string, unknown>
): ValidatePublicFeedbackResult {
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return { kind: "honeypot" };
  }

  const rawCategory = typeof body.category === "string" ? body.category : "other";
  const category: FeedbackCategory = VALID_FEEDBACK_CATEGORIES.has(
    rawCategory as FeedbackCategory
  )
    ? (rawCategory as FeedbackCategory)
    : "other";

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (message.length < 8 || message.length > 2000) {
    return {
      kind: "error",
      error: "Message must be between 8 and 2000 characters",
    };
  }

  const deviceInfo =
    typeof body.deviceInfo === "string" ? body.deviceInfo.trim().slice(0, 120) : "";
  const contact =
    typeof body.contact === "string" ? body.contact.trim().slice(0, 120) : "";
  const locale = body.locale === "en" ? "en" : "ar";
  const appVersion =
    typeof body.appVersion === "string" ? body.appVersion.trim().slice(0, 40) : "";
  const idempotencyKey =
    typeof body.idempotencyKey === "string"
      ? body.idempotencyKey.trim().slice(0, 80) || undefined
      : undefined;

  return {
    kind: "valid",
    category,
    message,
    deviceInfo,
    contact,
    locale,
    appVersion,
    idempotencyKey,
  };
}

export function parseFeedbackIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((id): id is string => typeof id === "string" && id.trim().length > 0)
    .slice(0, 100);
}

export type ValidateAdminFeedbackPatchResult =
  | { ok: true; updatePayload: Record<string, unknown> }
  | { ok: false; error: string };

export function validateAdminFeedbackPatch(
  body: {
    status?: unknown;
    priority?: unknown;
    admin_notes?: unknown;
    github_issue_url?: unknown;
  },
  nowIso = new Date().toISOString()
): ValidateAdminFeedbackPatchResult {
  const updatePayload: Record<string, unknown> = {};

  if (body.status !== undefined) {
    if (!isValidFeedbackStatus(body.status)) {
      return { ok: false, error: "Invalid status" };
    }
    updatePayload.status = body.status;
    updatePayload.resolved_at = body.status === "resolved" ? nowIso : null;
  }

  if (body.priority !== undefined) {
    if (
      typeof body.priority !== "string" ||
      !VALID_FEEDBACK_PRIORITIES.has(body.priority as FeedbackPriority)
    ) {
      return { ok: false, error: "Invalid priority" };
    }
    updatePayload.priority = body.priority;
  }

  if (body.admin_notes !== undefined) {
    updatePayload.admin_notes =
      typeof body.admin_notes === "string"
        ? body.admin_notes.trim().slice(0, 2000) || null
        : null;
  }

  if (body.github_issue_url !== undefined) {
    const trimmed =
      typeof body.github_issue_url === "string"
        ? body.github_issue_url.trim().slice(0, 300)
        : "";
    if (trimmed && !trimmed.startsWith("https://")) {
      return { ok: false, error: "GitHub URL must start with https://" };
    }
    updatePayload.github_issue_url = trimmed || null;
  }

  if (Object.keys(updatePayload).length === 0) {
    return { ok: false, error: "No valid fields to update" };
  }

  return { ok: true, updatePayload };
}
