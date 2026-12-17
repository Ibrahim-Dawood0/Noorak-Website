"use client";

import { useMemo, useState } from "react";
import { AdminEmptyState, ToastType } from "@/features/admin/presentation/AdminUi";
import { FEEDBACK_STATUS_LABELS } from "@/features/feedback/domain/feedback-rules";
import type {
  FeedbackCategory,
  FeedbackItem,
  FeedbackStatus,
} from "@/shared/domain/entities";
import { downloadCsv } from "@/shared/lib/csv";
import {
  FeedbackInspectorPanel,
  FeedbackTriageDraft,
} from "./FeedbackInspectorPanel";
import { FeedbackToolbar } from "./FeedbackToolbar";
import { FeedbackTriageQueue } from "./FeedbackTriageQueue";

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
  const [drafts, setDrafts] = useState<Record<string, FeedbackTriageDraft>>({});

  const getDraft = (item: FeedbackItem): FeedbackTriageDraft =>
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
    patch: Partial<FeedbackTriageDraft>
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
      onNotify(
        "success",
        `تم تحديث ${ids.length} بلاغ إلى "${FEEDBACK_STATUS_LABELS[status]}".`
      );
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

  return (
    <div className="space-y-5">
      <FeedbackToolbar
        totalCount={items.length}
        filteredCount={filtered.length}
        statusFilter={statusFilter}
        categoryFilter={categoryFilter}
        search={search}
        statusCounts={statusCounts}
        selectedCount={selectedIds.size}
        allVisibleSelected={allVisibleSelected}
        bulkLoading={bulkLoading}
        onChangeStatusFilter={setStatusFilter}
        onChangeCategoryFilter={setCategoryFilter}
        onChangeSearch={setSearch}
        onExportCsv={handleExportCsv}
        onToggleSelectAll={toggleSelectAllVisible}
        onBulkStatus={(st) => void handleBulkStatus(st)}
        onBulkDelete={() => void handleBulkDelete()}
      />

      {filtered.length === 0 ? (
        <AdminEmptyState
          title="لا توجد بلاغات مطابقة للفلاتر الحالية"
          description="جرّب تغيير فلتر الحالة أو مسح عبارة البحث لعرض جميع الملاحظات الواردة من المستخدمين."
        />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-12">
          <FeedbackTriageQueue
            items={filtered}
            activeItemId={activeItem?.id ?? null}
            selectedIds={selectedIds}
            isDirty={isDirty}
            onSelectActive={setActiveId}
            onToggleSelect={toggleSelect}
          />

          {activeItem && (
            <FeedbackInspectorPanel
              item={activeItem}
              draft={getDraft(activeItem)}
              dirty={isDirty(activeItem)}
              saving={savingId === activeItem.id}
              saved={savedId === activeItem.id}
              onPatchDraft={(patch) => setDraftField(activeItem, patch)}
              onSave={() => void handleSave(activeItem)}
              onDelete={() => void handleDelete(activeItem.id)}
            />
          )}
        </div>
      )}
    </div>
  );
}
