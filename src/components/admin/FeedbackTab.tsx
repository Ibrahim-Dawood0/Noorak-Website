"use client";

import { useMemo, useState } from "react";
import {
  Check,
  CheckSquare,
  Download,
  ExternalLink,
  GitPullRequest,
  Loader2,
  Mail,
  Search,
  Smartphone,
  Square,
  Trash2,
} from "lucide-react";
import { SANCTUARY_PRIMARY_CTA } from "@/components/GeometricMotifs";
import { siteConfig } from "@/config/site";
import { downloadCsv } from "@/lib/admin-csv";
import {
  FeedbackCategory,
  FeedbackItem,
  FeedbackPriority,
  FeedbackStatus,
} from "@/lib/supabase/config";
import {
  ADMIN_COMPACT_INPUT_CLASS,
  ADMIN_FOCUS_RING,
  ADMIN_SECONDARY_BTN,
  ADMIN_TEXTAREA_CLASS,
  AdminEmptyState,
  AdminFilterPills,
  AdminPanel,
  ToastType,
} from "./AdminUi";

const STATUS_LABELS: Record<FeedbackStatus, string> = {
  new: "جديد",
  reviewing: "قيد المراجعة",
  resolved: "تم الحل",
  archived: "مؤرشف",
};

const STATUS_BADGE: Record<FeedbackStatus, string> = {
  new: "border-[#F59E0B]/45 bg-[#F59E0B]/12 text-[#FCD34D]",
  reviewing: "border-[#D8B467]/45 bg-[#D8B467]/12 text-[#F5DFA4]",
  resolved: "border-[#2A8772]/50 bg-[#112E25] text-[#8CD9C3]",
  archived: "border-white/15 bg-white/5 text-[#92A49B]",
};

const PRIORITY_LABELS: Record<FeedbackPriority, string> = {
  low: "منخفضة",
  medium: "متوسطة",
  high: "عالية",
  critical: "حرجة",
};

const CATEGORY_LABELS: Record<FeedbackCategory, string> = {
  bug: "مشكلة / عطل",
  suggestion: "اقتراح ميزة",
  adhan_times: "مواقيت الأذان",
  other: "أخرى",
};

function buildPrefilledGithubIssueUrl(item: FeedbackItem): string {
  const prefixMap: Record<FeedbackCategory, string> = {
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
  const title = `${prefixMap[item.category]} ${item.message
    .replace(/\s+/g, " ")
    .slice(0, 65)}`;
  const body = [
    item.message,
    "",
    item.app_version ? `**App Version:** ${item.app_version}` : "",
    item.device_info ? `**Device:** ${item.device_info}` : "",
    `**Locale:** ${item.locale}`,
    `_Triaged from Noorak Admin Panel_`,
  ]
    .filter(Boolean)
    .join("\n");

  const query = new URLSearchParams({
    title,
    body,
    labels: labelMap[item.category],
  });
  return `${siteConfig.githubRepoUrl}/issues/new?${query.toString()}`;
}

export function FeedbackTab({
  items,
  onItemsChange,
  onNotify,
}: {
  items: FeedbackItem[];
  onItemsChange: (next: FeedbackItem[]) => void;
  onNotify: (type: ToastType, message: string) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<FeedbackStatus | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<FeedbackCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeId, setActiveId] = useState<string | null>(items[0]?.id ?? null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<
    Record<
      string,
      {
        status: FeedbackStatus;
        priority: FeedbackPriority;
        admin_notes: string;
        github_issue_url: string;
      }
    >
  >({});

  const getDraft = (item: FeedbackItem) =>
    drafts[item.id] ?? {
      status: item.status,
      priority: item.priority,
      admin_notes: item.admin_notes ?? "",
      github_issue_url: item.github_issue_url ?? "",
    };

  const isDirty = (item: FeedbackItem) => {
    const d = drafts[item.id];
    if (!d) return false;
    return (
      d.status !== item.status ||
      d.priority !== item.priority ||
      d.admin_notes !== (item.admin_notes ?? "") ||
      d.github_issue_url !== (item.github_issue_url ?? "")
    );
  };

  const setDraftField = (
    item: FeedbackItem,
    patch: Partial<{
      status: FeedbackStatus;
      priority: FeedbackPriority;
      admin_notes: string;
      github_issue_url: string;
    }>
  ) => {
    const current = getDraft(item);
    setDrafts((prev) => ({
      ...prev,
      [item.id]: { ...current, ...patch },
    }));
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.message.toLowerCase().includes(q) ||
        (item.device_info ?? "").toLowerCase().includes(q) ||
        (item.contact ?? "").toLowerCase().includes(q) ||
        (item.admin_notes ?? "").toLowerCase().includes(q) ||
        (item.app_version ?? "").toLowerCase().includes(q)
      );
    });
  }, [items, statusFilter, categoryFilter, search]);

  const activeItem =
    filtered.find((item) => item.id === activeId) ?? filtered[0] ?? null;

  const statusCounts = useMemo(() => {
    const counts: Record<FeedbackStatus, number> = {
      new: 0,
      reviewing: 0,
      resolved: 0,
      archived: 0,
    };
    items.forEach((item) => {
      counts[item.status] += 1;
    });
    return counts;
  }, [items]);

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((item) => selectedIds.has(item.id));

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        filtered.forEach((i) => next.delete(i.id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        filtered.forEach((i) => next.add(i.id));
        return next;
      });
    }
  };

  const handleBulkStatus = async (status: FeedbackStatus) => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0 || bulkLoading) return;
    setBulkLoading(true);
    try {
      const res = await fetch("/api/admin/feedback/bulk", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, status }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        items?: FeedbackItem[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        onNotify("error", data.error ?? "تعذر التحديث الجماعي.");
        return;
      }
      const updatedMap = new Map((data.items ?? []).map((u) => [u.id, u]));
      onItemsChange(items.map((row) => updatedMap.get(row.id) ?? row));
      setSelectedIds(new Set());
      onNotify("success", `تم تحديث ${ids.length} بلاغ إلى "${STATUS_LABELS[status]}".`);
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0 || bulkLoading) return;
    if (!window.confirm(`حذف ${ids.length} بلاغ محددة نهائياً؟`)) return;
    setBulkLoading(true);
    try {
      const res = await fetch("/api/admin/feedback/bulk", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        onNotify("error", data.error ?? "تعذر الحذف الجماعي.");
        return;
      }
      const deletedSet = new Set(ids);
      onItemsChange(items.filter((row) => !deletedSet.has(row.id)));
      setSelectedIds(new Set());
      onNotify("success", `تم حذف ${ids.length} بلاغ.`);
    } finally {
      setBulkLoading(false);
    }
  };

  const handleSave = async (item: FeedbackItem) => {
    const draft = getDraft(item);
    setSavingId(item.id);
    try {
      const res = await fetch(`/api/admin/feedback/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        item?: FeedbackItem;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.item) {
        onNotify("error", data.error ?? "تعذر حفظ التعديلات.");
        return;
      }
      onItemsChange(
        items.map((row) => (row.id === item.id ? (data.item as FeedbackItem) : row))
      );
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      setSavedId(item.id);
      setTimeout(() => setSavedId((curr) => (curr === item.id ? null : curr)), 2000);
      onNotify("success", "تم حفظ حالة البلاغ وملاحظاتك.");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("حذف هذا البلاغ نهائياً؟")) return;
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/feedback/${id}`, { method: "DELETE" });
      if (!res.ok) {
        onNotify("error", "تعذر حذف البلاغ.");
        return;
      }
      onItemsChange(items.filter((row) => row.id !== id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      onNotify("success", "تم حذف البلاغ.");
    } finally {
      setSavingId(null);
    }
  };

  const handleExportCsv = () => {
    downloadCsv(
      `noorak-feedback-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "ID",
        "Category",
        "Status",
        "Priority",
        "App Version",
        "Locale",
        "Device",
        "Contact",
        "Message",
        "Admin Notes",
        "GitHub Issue",
        "Created At",
      ],
      filtered.map((f) => [
        f.id,
        f.category,
        f.status,
        f.priority,
        f.app_version,
        f.locale,
        f.device_info,
        f.contact,
        f.message,
        f.admin_notes,
        f.github_issue_url,
        f.created_at,
      ])
    );
    onNotify("info", `تم تصدير ${filtered.length} بلاغ إلى CSV.`);
  };

  const activeDraft = activeItem ? getDraft(activeItem) : null;
  const activeDirty = activeItem ? isDirty(activeItem) : false;
  const activeSaving = activeItem ? savingId === activeItem.id : false;
  const activeSaved = activeItem ? savedId === activeItem.id : false;

  return (
    <div className="space-y-5">
      {/* Filters & Export Bar */}
      <AdminPanel className="p-4 sm:p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <AdminFilterPills<FeedbackStatus | "all">
            ariaLabel="تصفية البلاغات حسب الحالة"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "الكل", count: items.length },
              { value: "new", label: STATUS_LABELS.new, count: statusCounts.new },
              {
                value: "reviewing",
                label: STATUS_LABELS.reviewing,
                count: statusCounts.reviewing,
              },
              {
                value: "resolved",
                label: STATUS_LABELS.resolved,
                count: statusCounts.resolved,
              },
              {
                value: "archived",
                label: STATUS_LABELS.archived,
                count: statusCounts.archived,
              },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="تصفية حسب التصنيف"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as FeedbackCategory | "all")
              }
              className={ADMIN_COMPACT_INPUT_CLASS}
            >
              <option value="all">كل التصنيفات</option>
              {(Object.keys(CATEGORY_LABELS) as FeedbackCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-[#92A49B]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث في الرسائل أو الإصدار..."
                className={`${ADMIN_COMPACT_INPUT_CLASS} w-56 ps-8`}
              />
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filtered.length === 0}
              className={ADMIN_SECONDARY_BTN}
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV</span>
            </button>
          </div>
        </div>
      </AdminPanel>

      {/* Bulk Actions Bar */}
      {filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D8B467]/20 bg-[#0A1410] px-4 py-2.5 text-xs">
          <button
            type="button"
            onClick={toggleSelectAllVisible}
            className={`inline-flex min-h-9 items-center gap-2 rounded-lg px-2 font-semibold text-[#D7E0DC] hover:text-[#F6E2A8] ${ADMIN_FOCUS_RING}`}
          >
            {allVisibleSelected ? (
              <CheckSquare className="h-4 w-4 text-[#D8B467]" />
            ) : (
              <Square className="h-4 w-4 text-[#92A49B]" />
            )}
            <span>
              {allVisibleSelected
                ? "إلغاء تحديد الظاهر"
                : `تحديد الظاهر (${filtered.length})`}
            </span>
          </button>

          {selectedIds.size > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[#E5C67E]">
                محدد: <strong className="font-latin tabular-nums">{selectedIds.size}</strong>
              </span>
              <button
                type="button"
                disabled={bulkLoading}
                onClick={() => void handleBulkStatus("reviewing")}
                className={`min-h-8 rounded-lg border border-[#D8B467]/40 bg-[#D8B467]/12 px-2.5 text-[11px] font-semibold text-[#F5DFA4] hover:bg-[#D8B467]/20 ${ADMIN_FOCUS_RING}`}
              >
                قيد المراجعة
              </button>
              <button
                type="button"
                disabled={bulkLoading}
                onClick={() => void handleBulkStatus("resolved")}
                className={`min-h-8 rounded-lg border border-[#2A8772]/45 bg-[#112E25] px-2.5 text-[11px] font-semibold text-[#8CD9C3] hover:brightness-110 ${ADMIN_FOCUS_RING}`}
              >
                تم الحل
              </button>
              <button
                type="button"
                disabled={bulkLoading}
                onClick={() => void handleBulkStatus("archived")}
                className={`min-h-8 rounded-lg border border-white/15 bg-white/5 px-2.5 text-[11px] font-semibold text-[#D7E0DC] hover:bg-white/10 ${ADMIN_FOCUS_RING}`}
              >
                أرشفة
              </button>
              <button
                type="button"
                disabled={bulkLoading}
                onClick={() => void handleBulkDelete()}
                className={`min-h-8 rounded-lg border border-[#EF4444]/35 bg-[#EF4444]/10 px-2.5 text-[11px] font-semibold text-[#FCA5A5] hover:bg-[#EF4444]/20 ${ADMIN_FOCUS_RING}`}
              >
                حذف المحدد
              </button>
            </div>
          )}
        </div>
      )}

      {/* Dual-Pane Split Triage Workspace */}
      {filtered.length === 0 ? (
        <AdminEmptyState
          title="لا توجد بلاغات مطابقة للفلاتر الحالية"
          description="جرّب تغيير فلتر الحالة أو مسح عبارة البحث لعرض جميع الملاحظات الواردة من المستخدمين."
        />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-12">
          {/* Triage Queue (Start / 5 Cols) */}
          <div className="space-y-2.5 lg:col-span-5 lg:max-h-[740px] lg:overflow-y-auto lg:pe-1">
            {filtered.map((item) => {
              const dirty = isDirty(item);
              const selected = selectedIds.has(item.id);
              const isActive = activeItem?.id === item.id;

              return (
                <div
                  key={item.id}
                  onClick={() => setActiveId(item.id)}
                  className={`cursor-pointer rounded-xl border p-4 transition-all ${
                    isActive
                      ? "border-[#D8B467]/60 bg-gradient-to-b from-[#132922] to-[#0B1713] shadow-sm"
                      : dirty
                        ? "border-[#D8B467]/40 bg-[#10201A]"
                        : "border-[#D8B467]/18 bg-[#0A1410] hover:border-[#D8B467]/38"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelect(item.id);
                        }}
                        aria-label="تحديد البلاغ"
                        className={`rounded-md p-0.5 text-[#92A49B] hover:text-[#D8B467] ${ADMIN_FOCUS_RING}`}
                      >
                        {selected ? (
                          <CheckSquare className="h-4 w-4 text-[#8CD9C3]" />
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </button>
                      <span className="rounded-sm border border-[#D8B467]/30 bg-[#07100D] px-2 py-0.5 font-bold text-[#F5DFA4]">
                        {CATEGORY_LABELS[item.category]}
                      </span>
                      <span
                        className={`rounded-sm border px-2 py-0.5 font-bold ${STATUS_BADGE[item.status]}`}
                      >
                        {STATUS_LABELS[item.status]}
                      </span>
                      {dirty && (
                        <span className="rounded-sm border border-[#F59E0B]/45 bg-[#F59E0B]/15 px-1.5 py-0.5 font-bold text-[#FCD34D]">
                          معدّل
                        </span>
                      )}
                    </div>
                    <span className="font-latin shrink-0 text-[10px] tabular-nums text-[#7D8F87]">
                      {new Date(item.created_at).toLocaleDateString("ar-EG")}
                    </span>
                  </div>

                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#E4EAE7]">
                    {item.message}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-[#8EA298]">
                    <span className="font-latin uppercase">{item.locale}</span>
                    {item.app_version && (
                      <span className="font-latin text-[#8CD9C3]">
                        • {item.app_version}
                      </span>
                    )}
                    {item.device_info && (
                      <span className="truncate">• {item.device_info}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky Triage Inspector (End / 7 Cols) */}
          {activeItem && activeDraft && (
            <div className="lg:sticky lg:top-24 lg:col-span-7">
              <AdminPanel corners tone="surface">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8B467]/15 pb-4">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-sm border border-[#D8B467]/35 bg-[#132922] px-2.5 py-0.5 font-bold text-[#F5DFA4]">
                      {CATEGORY_LABELS[activeItem.category]}
                    </span>
                    <span
                      className={`rounded-sm border px-2 py-0.5 font-bold ${STATUS_BADGE[activeItem.status]}`}
                    >
                      {STATUS_LABELS[activeItem.status]}
                    </span>
                    <span className="font-latin rounded-sm border border-[#D8B467]/20 bg-[#07100D] px-2 py-0.5 text-[#92A49B]">
                      {activeItem.locale.toUpperCase()}
                    </span>
                    {activeItem.app_version && (
                      <span className="font-latin rounded-sm border border-[#2A8772]/45 bg-[#112E25] px-2 py-0.5 text-[#8CD9C3]">
                        {activeItem.app_version}
                      </span>
                    )}
                    {activeDirty && (
                      <span className="rounded-sm border border-[#F59E0B]/45 bg-[#F59E0B]/15 px-2 py-0.5 font-bold text-[#FCD34D]">
                        تعديلات غير محفوظة
                      </span>
                    )}
                  </div>

                  <span className="font-latin text-[11px] tabular-nums text-[#7D8F87]">
                    {new Date(activeItem.created_at).toLocaleString("ar-EG")}
                  </span>
                </div>

                {/* Full Message Body */}
                <div className="mt-4 rounded-xl border border-[#D8B467]/15 bg-[#07100D] p-4">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#F2EFE9]">
                    {activeItem.message}
                  </p>
                </div>

                {/* Device & Contact Metadata */}
                {(activeItem.device_info || activeItem.contact) && (
                  <div className="mt-3 flex flex-wrap gap-2.5 text-xs">
                    {activeItem.device_info && (
                      <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8B467]/20 bg-[#0A1410] px-3 py-1.5 text-[#92A49B]">
                        <Smartphone className="h-3.5 w-3.5 text-[#D8B467]" />
                        <span>{activeItem.device_info}</span>
                      </div>
                    )}
                    {activeItem.contact && (
                      <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8B467]/20 bg-[#0A1410] px-3 py-1.5 text-[#E5C67E]">
                        <Mail className="h-3.5 w-3.5 text-[#D8B467]" />
                        <span dir="ltr" className="font-latin">
                          {activeItem.contact}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Triage Form Controls */}
                <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`fb-status-${activeItem.id}`}
                      className="mb-1.5 block text-xs font-semibold text-[#92A49B]"
                    >
                      الحالة
                    </label>
                    <select
                      id={`fb-status-${activeItem.id}`}
                      value={activeDraft.status}
                      onChange={(e) =>
                        setDraftField(activeItem, {
                          status: e.target.value as FeedbackStatus,
                        })
                      }
                      className={`${ADMIN_COMPACT_INPUT_CLASS} w-full`}
                    >
                      {(Object.keys(STATUS_LABELS) as FeedbackStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {STATUS_LABELS[st]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`fb-priority-${activeItem.id}`}
                      className="mb-1.5 block text-xs font-semibold text-[#92A49B]"
                    >
                      الأولوية
                    </label>
                    <select
                      id={`fb-priority-${activeItem.id}`}
                      value={activeDraft.priority}
                      onChange={(e) =>
                        setDraftField(activeItem, {
                          priority: e.target.value as FeedbackPriority,
                        })
                      }
                      className={`${ADMIN_COMPACT_INPUT_CLASS} w-full`}
                    >
                      {(Object.keys(PRIORITY_LABELS) as FeedbackPriority[]).map(
                        (pr) => (
                          <option key={pr} value={pr}>
                            {PRIORITY_LABELS[pr]}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`fb-notes-${activeItem.id}`}
                      className="mb-1.5 block text-xs font-semibold text-[#92A49B]"
                    >
                      ملاحظات الإدارة الداخلية
                    </label>
                    <textarea
                      id={`fb-notes-${activeItem.id}`}
                      rows={3}
                      value={activeDraft.admin_notes}
                      onChange={(e) =>
                        setDraftField(activeItem, { admin_notes: e.target.value })
                      }
                      placeholder="اكتب ما تم اتخاذه أو خطة الحل..."
                      className={`${ADMIN_TEXTAREA_CLASS} text-xs`}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`fb-gh-${activeItem.id}`}
                      className="mb-1.5 block text-xs font-semibold text-[#92A49B]"
                    >
                      رابط GitHub Issue (اختياري)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id={`fb-gh-${activeItem.id}`}
                        type="url"
                        dir="ltr"
                        value={activeDraft.github_issue_url}
                        onChange={(e) =>
                          setDraftField(activeItem, {
                            github_issue_url: e.target.value,
                          })
                        }
                        placeholder="https://github.com/..."
                        className={`${ADMIN_COMPACT_INPUT_CLASS} font-latin w-full`}
                      />
                      {activeDraft.github_issue_url.startsWith("https://") && (
                        <a
                          href={activeDraft.github_issue_url}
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
                    href={buildPrefilledGithubIssueUrl(activeItem)}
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
                      disabled={activeSaving}
                      onClick={() => void handleDelete(activeItem.id)}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 px-3.5 text-xs font-semibold text-[#FCA5A5] transition-colors hover:bg-[#EF4444]/20 disabled:opacity-50 ${ADMIN_FOCUS_RING}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>حذف</span>
                    </button>
                    <button
                      type="button"
                      disabled={activeSaving}
                      onClick={() => void handleSave(activeItem)}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-bold disabled:opacity-50 ${SANCTUARY_PRIMARY_CTA} ${ADMIN_FOCUS_RING}`}
                    >
                      {activeSaving ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : activeSaved ? (
                        <Check className="h-3.5 w-3.5 text-[#8CD9C3]" />
                      ) : null}
                      <span>{activeSaved ? "تم الحفظ" : "حفظ التغييرات"}</span>
                    </button>
                  </div>
                </div>
              </AdminPanel>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
