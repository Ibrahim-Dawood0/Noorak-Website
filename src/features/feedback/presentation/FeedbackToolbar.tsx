"use client";

import { CheckSquare, Download, Search, Square } from "lucide-react";
import {
  ADMIN_COMPACT_INPUT_CLASS,
  ADMIN_FOCUS_RING,
  ADMIN_SECONDARY_BTN,
  AdminFilterPills,
  AdminPanel,
} from "@/features/admin/presentation/AdminUi";
import {
  FEEDBACK_CATEGORY_LABELS,
  FEEDBACK_STATUS_LABELS,
} from "@/features/feedback/domain/feedback-rules";
import type { FeedbackCategory, FeedbackStatus } from "@/shared/domain/entities";

interface FeedbackToolbarProps {
  totalCount: number;
  filteredCount: number;
  statusFilter: FeedbackStatus | "all";
  categoryFilter: FeedbackCategory | "all";
  search: string;
  statusCounts: Record<FeedbackStatus, number>;
  selectedCount: number;
  allVisibleSelected: boolean;
  bulkLoading: boolean;
  onChangeStatusFilter: (status: FeedbackStatus | "all") => void;
  onChangeCategoryFilter: (cat: FeedbackCategory | "all") => void;
  onChangeSearch: (value: string) => void;
  onExportCsv: () => void;
  onToggleSelectAll: () => void;
  onBulkStatus: (status: FeedbackStatus) => void;
  onBulkDelete: () => void;
}

export function FeedbackToolbar({
  totalCount,
  filteredCount,
  statusFilter,
  categoryFilter,
  search,
  statusCounts,
  selectedCount,
  allVisibleSelected,
  bulkLoading,
  onChangeStatusFilter,
  onChangeCategoryFilter,
  onChangeSearch,
  onExportCsv,
  onToggleSelectAll,
  onBulkStatus,
  onBulkDelete,
}: FeedbackToolbarProps) {
  return (
    <>
      <AdminPanel className="p-4 sm:p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <AdminFilterPills<FeedbackStatus | "all">
            ariaLabel="تصفية البلاغات حسب الحالة"
            value={statusFilter}
            onChange={onChangeStatusFilter}
            options={[
              { value: "all", label: "الكل", count: totalCount },
              {
                value: "new",
                label: FEEDBACK_STATUS_LABELS.new,
                count: statusCounts.new,
              },
              {
                value: "reviewing",
                label: FEEDBACK_STATUS_LABELS.reviewing,
                count: statusCounts.reviewing,
              },
              {
                value: "resolved",
                label: FEEDBACK_STATUS_LABELS.resolved,
                count: statusCounts.resolved,
              },
              {
                value: "archived",
                label: FEEDBACK_STATUS_LABELS.archived,
                count: statusCounts.archived,
              },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="تصفية حسب التصنيف"
              value={categoryFilter}
              onChange={(e) =>
                onChangeCategoryFilter(e.target.value as FeedbackCategory | "all")
              }
              className={ADMIN_COMPACT_INPUT_CLASS}
            >
              <option value="all">كل التصنيفات</option>
              {(Object.keys(FEEDBACK_CATEGORY_LABELS) as FeedbackCategory[]).map(
                (cat) => (
                  <option key={cat} value={cat}>
                    {FEEDBACK_CATEGORY_LABELS[cat]}
                  </option>
                )
              )}
            </select>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-[#92A49B]" />
              <input
                type="text"
                value={search}
                onChange={(e) => onChangeSearch(e.target.value)}
                placeholder="بحث في الرسائل أو الإصدار..."
                className={`${ADMIN_COMPACT_INPUT_CLASS} w-56 ps-8`}
              />
            </div>

            <button
              type="button"
              onClick={onExportCsv}
              disabled={filteredCount === 0}
              className={ADMIN_SECONDARY_BTN}
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV</span>
            </button>
          </div>
        </div>
      </AdminPanel>

      {filteredCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D8B467]/20 bg-[#0A1410] px-4 py-2.5 text-xs">
          <button
            type="button"
            onClick={onToggleSelectAll}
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
                : `تحديد الظاهر (${filteredCount})`}
            </span>
          </button>

          {selectedCount > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[#E5C67E]">
                محدد:{" "}
                <strong className="font-latin tabular-nums">{selectedCount}</strong>
              </span>
              <button
                type="button"
                disabled={bulkLoading}
                onClick={() => onBulkStatus("reviewing")}
                className={`min-h-8 rounded-lg border border-[#D8B467]/40 bg-[#D8B467]/12 px-2.5 text-[11px] font-semibold text-[#F5DFA4] hover:bg-[#D8B467]/20 ${ADMIN_FOCUS_RING}`}
              >
                قيد المراجعة
              </button>
              <button
                type="button"
                disabled={bulkLoading}
                onClick={() => onBulkStatus("resolved")}
                className={`min-h-8 rounded-lg border border-[#2A8772]/45 bg-[#112E25] px-2.5 text-[11px] font-semibold text-[#8CD9C3] hover:brightness-110 ${ADMIN_FOCUS_RING}`}
              >
                تم الحل
              </button>
              <button
                type="button"
                disabled={bulkLoading}
                onClick={() => onBulkStatus("archived")}
                className={`min-h-8 rounded-lg border border-white/15 bg-white/5 px-2.5 text-[11px] font-semibold text-[#D7E0DC] hover:bg-white/10 ${ADMIN_FOCUS_RING}`}
              >
                أرشفة
              </button>
              <button
                type="button"
                disabled={bulkLoading}
                onClick={onBulkDelete}
                className={`min-h-8 rounded-lg border border-[#EF4444]/35 bg-[#EF4444]/10 px-2.5 text-[11px] font-semibold text-[#FCA5A5] hover:bg-[#EF4444]/20 ${ADMIN_FOCUS_RING}`}
              >
                حذف المحدد
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
