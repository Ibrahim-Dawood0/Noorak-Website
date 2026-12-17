"use client";

import { Plus, Trash2 } from "lucide-react";
import { ADMIN_COMPACT_INPUT_CLASS, ADMIN_FOCUS_RING } from "@/features/admin/presentation/AdminUi";
import type { BlogFaqItem } from "@/shared/domain/entities";

interface PostFaqBuilderProps {
  langTab: "ar" | "en";
  items: BlogFaqItem[];
  onChange: (next: BlogFaqItem[]) => void;
}

export function PostFaqBuilder({
  langTab,
  items,
  onChange,
}: PostFaqBuilderProps) {
  return (
    <div className="rounded-2xl border border-[#D8B467]/15 bg-[#07100D]/70 p-4">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-xs font-bold text-[#D8B467]">
          الأسئلة الشائعة داخل المقال (FAQPage Schema — {langTab.toUpperCase()})
        </span>
        <button
          type="button"
          onClick={() => onChange([...items, { q: "", a: "" }])}
          className={`inline-flex min-h-8 items-center gap-1 rounded-lg border border-[#D8B467]/30 px-2.5 py-1 text-[11px] font-bold text-[#E5C67E] hover:bg-white/5 ${ADMIN_FOCUS_RING}`}
        >
          <Plus className="h-3 w-3" />
          <span>إضافة سؤال</span>
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-[11px] text-[#92A49B]">
          لا توجد أسئلة مضافة لهذه اللغة بعد.
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="grid gap-2 rounded-xl border border-white/10 bg-[#0D1915] p-2.5 sm:grid-cols-12"
            >
              <input
                dir={langTab === "ar" ? "rtl" : "ltr"}
                value={item.q}
                placeholder="السؤال..."
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...next[idx], q: e.target.value };
                  onChange(next);
                }}
                className={`${ADMIN_COMPACT_INPUT_CLASS} rounded-lg border-[#D8B467]/20 sm:col-span-5`}
              />
              <input
                dir={langTab === "ar" ? "rtl" : "ltr"}
                value={item.a}
                placeholder="الإجابة المختصرة الواضحة..."
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...next[idx], a: e.target.value };
                  onChange(next);
                }}
                className={`${ADMIN_COMPACT_INPUT_CLASS} rounded-lg border-[#D8B467]/20 sm:col-span-6`}
              />
              <button
                type="button"
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                aria-label="حذف السؤال"
                className={`flex min-h-10 items-center justify-center rounded-lg border border-[#EF4444]/30 text-[#FCA5A5] hover:bg-[#EF4444]/10 sm:col-span-1 ${ADMIN_FOCUS_RING}`}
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
