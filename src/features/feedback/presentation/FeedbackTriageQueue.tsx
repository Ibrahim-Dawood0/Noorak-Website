"use client";

import { CheckSquare, Square } from "lucide-react";
import { ADMIN_FOCUS_RING } from "@/features/admin/presentation/AdminUi";
import {
  FEEDBACK_CATEGORY_LABELS,
  FEEDBACK_STATUS_BADGE,
  FEEDBACK_STATUS_LABELS,
} from "@/features/feedback/domain/feedback-rules";
import type { FeedbackItem } from "@/shared/domain/entities";

interface FeedbackTriageQueueProps {
  items: FeedbackItem[];
  activeItemId: string | null;
  selectedIds: Set<string>;
  isDirty: (item: FeedbackItem) => boolean;
  onSelectActive: (id: string) => void;
  onToggleSelect: (id: string) => void;
}

export function FeedbackTriageQueue({
  items,
  activeItemId,
  selectedIds,
  isDirty,
  onSelectActive,
  onToggleSelect,
}: FeedbackTriageQueueProps) {
  return (
    <div className="space-y-2.5 lg:col-span-5 lg:max-h-[740px] lg:overflow-y-auto lg:pe-1">
      {items.map((item) => {
        const dirty = isDirty(item);
        const selected = selectedIds.has(item.id);
        const isActive = activeItemId === item.id;

        return (
          <div
            key={item.id}
            onClick={() => onSelectActive(item.id)}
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
                    onToggleSelect(item.id);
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
                  {FEEDBACK_CATEGORY_LABELS[item.category]}
                </span>
                <span
                  className={`rounded-sm border px-2 py-0.5 font-bold ${
                    FEEDBACK_STATUS_BADGE[item.status]
                  }`}
                >
                  {FEEDBACK_STATUS_LABELS[item.status]}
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
  );
}
