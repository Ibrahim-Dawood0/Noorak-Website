"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { ADMIN_FOCUS_RING } from "@/features/admin/presentation/AdminUi";
import type {
  ReleaseHighlight,
  ReleaseHighlightType,
} from "@/shared/domain/entities";

interface ReleaseHighlightsBuilderProps {
  lang: "ar" | "en";
  items: ReleaseHighlight[];
  onChange: (next: ReleaseHighlight[]) => void;
}

export function ReleaseHighlightsBuilder({
  lang,
  items,
  onChange,
}: ReleaseHighlightsBuilderProps) {
  const isAr = lang === "ar";

  const updateRow = (idx: number, patch: Partial<ReleaseHighlight>) => {
    onChange(items.map((row, i) => (i === idx ? { ...row, ...patch } : row)));
  };

  const moveRow = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  const addRow = () => {
    onChange([...items, { type: "feature", text: "" }]);
  };

  const removeRow = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  return (
    <div className="rounded-xl border border-[var(--sanctuary-border)] bg-[#07100D] p-3.5">
      <div className="mb-2 flex items-center justify-between">
        <span
          className={`text-xs font-bold ${
            isAr ? "text-[#E5C67E]" : "text-[#92A49B]"
          }`}
        >
          {isAr ? "ما الجديد في هذا الإصدار (عربي)" : "Highlights (English — اختياري)"}
        </span>
        <button
          type="button"
          onClick={addRow}
          className={`inline-flex items-center gap-1 rounded-lg border border-[#D8B467]/30 px-2.5 py-1 text-[11px] font-semibold text-[#E5C67E] hover:bg-[#132922] ${ADMIN_FOCUS_RING}`}
        >
          <Plus className="h-3 w-3" />
          <span>{isAr ? "إضافة نقطة" : "Add item"}</span>
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-[11px] text-[#5F7068]">
          {isAr
            ? "لم تُضف نقاط بعد."
            : "لو تُركت فارغة، هتظهر النقاط العربية كبديل تلقائي."}
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((row, idx) => (
            <div key={`${lang}-${idx}`} className="flex items-center gap-1.5">
              <select
                value={row.type}
                onChange={(e) =>
                  updateRow(idx, {
                    type: e.target.value as ReleaseHighlightType,
                  })
                }
                className={`h-9 rounded-lg border border-[var(--sanctuary-border)] bg-[#0D1915] px-2 text-[11px] text-[#F2EFE9] ${ADMIN_FOCUS_RING}`}
              >
                <option value="feature">{isAr ? "جديد" : "New"}</option>
                <option value="improvement">{isAr ? "تحسين" : "Improved"}</option>
                <option value="fix">{isAr ? "إصلاح" : "Fix"}</option>
              </select>
              <input
                type="text"
                dir={isAr ? "rtl" : "ltr"}
                value={row.text}
                onChange={(e) => updateRow(idx, { text: e.target.value })}
                placeholder={
                  isAr ? "اكتب التغيير هنا..." : "Describe change in English..."
                }
                className={`h-9 flex-1 rounded-lg border border-[var(--sanctuary-border)] bg-[#0D1915] px-3 text-xs text-[#F2EFE9] ${ADMIN_FOCUS_RING}`}
              />
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveRow(idx, -1)}
                title={isAr ? "تحريك لأعلى" : "Move up"}
                aria-label={isAr ? "تحريك لأعلى" : "Move up"}
                className={`flex h-8 w-8 items-center justify-center rounded-lg text-[#92A49B] hover:text-white disabled:opacity-25 ${ADMIN_FOCUS_RING}`}
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1}
                onClick={() => moveRow(idx, 1)}
                title={isAr ? "تحريك لأسفل" : "Move down"}
                aria-label={isAr ? "تحريك لأسفل" : "Move down"}
                className={`flex h-8 w-8 items-center justify-center rounded-lg text-[#92A49B] hover:text-white disabled:opacity-25 ${ADMIN_FOCUS_RING}`}
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => removeRow(idx)}
                aria-label={isAr ? "حذف النقطة" : "Remove highlight"}
                className={`flex h-8 w-8 items-center justify-center rounded-lg text-[#92A49B] hover:text-[#FCA5A5] ${ADMIN_FOCUS_RING}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
