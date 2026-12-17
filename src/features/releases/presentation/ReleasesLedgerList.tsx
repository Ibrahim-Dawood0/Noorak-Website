"use client";

import { Download, Edit3, Eye, EyeOff, Trash2 } from "lucide-react";
import { RubElHizbMark } from "@/shared/ui/GeometricMotifs";
import { ADMIN_FOCUS_RING, AdminEmptyState } from "@/features/admin/presentation/AdminUi";
import type { AppReleaseItem } from "@/shared/domain/entities";

interface ReleasesLedgerListProps {
  releases: AppReleaseItem[];
  editingId: string | null;
  onTogglePublish: (item: AppReleaseItem) => void;
  onEdit: (item: AppReleaseItem) => void;
  onDelete: (id: string) => void;
}

export function ReleasesLedgerList({
  releases,
  editingId,
  onTogglePublish,
  onEdit,
  onDelete,
}: ReleasesLedgerListProps) {
  return (
    <div className="space-y-3 lg:col-span-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#F4EFE4]">
          الإصدارات المسجلة ({releases.length})
        </h3>
        <RubElHizbMark className="h-3.5 w-3.5 text-[#D8B467]/60" />
      </div>

      {releases.length === 0 ? (
        <AdminEmptyState
          title="لم تُضف إصدارات بعد"
          description="يمكنك استيراد أحدث إصدارات GitHub Releases بضغطة واحدة لبدء Timeline الموقع."
        />
      ) : (
        releases.map((item) => (
          <div
            key={item.id}
            className={`rounded-2xl border p-4 transition-colors ${
              editingId === item.id
                ? "border-[#D8B467] bg-[#12241D]"
                : "border-[var(--sanctuary-border)] bg-[#0D1915]"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-latin rounded-lg border border-[#D8B467]/40 bg-[#132922] px-2.5 py-0.5 text-xs font-bold text-[#F2D184]">
                    {item.version}
                  </span>
                  <span
                    className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${
                      item.is_published
                        ? "bg-[#2A8772]/25 text-[#8CD9C3]"
                        : "bg-white/10 text-[#92A49B]"
                    }`}
                  >
                    {item.is_published ? "منشور" : "مسودة"}
                  </span>
                  {item.is_featured && (
                    <span className="rounded-lg bg-[#D8B467]/15 px-2 py-0.5 text-[10px] font-bold text-[#F2D184]">
                      بارز
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm font-bold text-[#F2EFE9]">
                  {item.title_ar}
                </p>
                <p className="mt-0.5 text-[11px] text-[#92A49B]">
                  {new Date(item.released_at).toLocaleDateString("ar-EG")} •{" "}
                  {item.highlights_ar.length} نقاط
                </p>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title={item.is_published ? "إخفاء" : "نشر"}
                  onClick={() => onTogglePublish(item)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#07100D] text-[#D8B467] hover:bg-[#132922] ${ADMIN_FOCUS_RING}`}
                >
                  {item.is_published ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  title="تعديل"
                  onClick={() => onEdit(item)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#07100D] text-[#E5C67E] hover:bg-[#132922] ${ADMIN_FOCUS_RING}`}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="حذف"
                  onClick={() => onDelete(item.id)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/10 text-[#FCA5A5] hover:bg-[#EF4444]/20 ${ADMIN_FOCUS_RING}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            {item.apk_url && (
              <div className="mt-2 inline-flex items-center gap-1 text-[10px] text-[#8CD9C3]">
                <Download className="h-3 w-3" />
                <span>مربوط بملف APK مباشر</span>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
