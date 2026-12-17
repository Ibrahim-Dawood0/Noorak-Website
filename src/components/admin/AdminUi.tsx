"use client";

import { ReactNode, useState } from "react";
import { AlertCircle, CheckCircle2, Info, LucideIcon, X } from "lucide-react";
import { ManuscriptCorners, RubElHizbMark } from "@/components/GeometricMotifs";
import { DownloadEventItem } from "@/lib/supabase/config";

export type ToastType = "success" | "error" | "info";

export interface AdminToast {
  id: string;
  type: ToastType;
  message: string;
}

export const ADMIN_FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]";

export const ADMIN_INPUT_CLASS =
  "min-h-11 w-full rounded-xl border border-[#D8B467]/25 bg-[#07100D] px-3.5 text-sm text-[#F2EFE9] placeholder:text-[#6B7E75] transition-colors focus:border-[#D8B467] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]";

export const ADMIN_COMPACT_INPUT_CLASS =
  "min-h-10 rounded-xl border border-[#D8B467]/25 bg-[#07100D] px-3 text-xs text-[#F2EFE9] placeholder:text-[#6B7E75] transition-colors focus:border-[#D8B467] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]";

export const ADMIN_TEXTAREA_CLASS =
  "w-full rounded-xl border border-[#D8B467]/25 bg-[#07100D] p-3.5 text-sm leading-relaxed text-[#F2EFE9] placeholder:text-[#6B7E75] transition-colors focus:border-[#D8B467] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]";

export const ADMIN_SECONDARY_BTN =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[#D8B467]/28 bg-[#0A1511] px-3.5 text-xs font-semibold text-[#E5C67E] transition-colors hover:border-[#D8B467]/55 hover:bg-[#10221C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] disabled:opacity-45";

export function AdminPanel({
  children,
  className = "",
  corners = false,
  tone = "surface",
}: {
  children: ReactNode;
  className?: string;
  corners?: boolean;
  tone?: "surface" | "ledger" | "flagship";
}) {
  const toneClass =
    tone === "flagship"
      ? "border-[#D8B467]/35 bg-gradient-to-br from-[#0F231C] via-[#0C1A15] to-[#08120E]"
      : tone === "ledger"
        ? "border-[#D8B467]/18 bg-[#0A1410]"
        : "border-[#D8B467]/22 bg-[#0D1915]";

  return (
    <div
      className={`relative rounded-2xl border p-5 shadow-sm sm:p-6 ${toneClass} ${className}`}
    >
      {corners && <ManuscriptCorners />}
      {children}
    </div>
  );
}

export function AdminStatPlaque({
  label,
  value,
  subtext,
  icon: Icon,
  accent = "default",
  onClick,
}: {
  label: string;
  value: ReactNode;
  subtext?: ReactNode;
  icon?: LucideIcon;
  accent?: "gold" | "emerald" | "default";
  onClick?: () => void;
}) {
  const borderClass =
    accent === "gold"
      ? "border-[#D8B467]/35 bg-gradient-to-b from-[#111F19] to-[#0A1410] hover:border-[#D8B467]/60"
      : accent === "emerald"
        ? "border-[#2A8772]/45 bg-gradient-to-b from-[#0E2019] to-[#0A1410] hover:border-[#2A8772]/75"
        : "border-[#D8B467]/20 bg-[#0A1410] hover:border-[#D8B467]/45";

  const valueClass =
    accent === "gold"
      ? "text-[#F5DFA4]"
      : accent === "emerald"
        ? "text-[#8CD9C3]"
        : "text-[#F4EFE4]";

  const content = (
    <>
      <div className="flex items-center justify-between gap-2 text-xs text-[#92A49B]">
        <span>{label}</span>
        {Icon && <Icon className="h-4 w-4 shrink-0 text-[#D8B467]" />}
      </div>
      <p className={`font-latin mt-2 text-3xl font-extrabold tabular-nums ${valueClass}`}>
        {value}
      </p>
      {subtext && <p className="mt-1 text-[11px] text-[#8EA298]">{subtext}</p>}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`group w-full rounded-xl border p-4 text-start transition-colors ${borderClass} ${ADMIN_FOCUS_RING}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div className={`rounded-xl border p-4 transition-colors ${borderClass}`}>
      {content}
    </div>
  );
}

export function AdminFilterPills<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: Array<{ value: T; label: string; count?: number }>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex flex-wrap items-center gap-1 rounded-xl border border-[#D8B467]/20 bg-[#0A1410] p-1"
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${ADMIN_FOCUS_RING} ${
              active
                ? "border border-[#D8B467]/40 bg-gradient-to-b from-[#216E5C] to-[#13473B] text-[#F5DFA4] shadow-sm"
                : "border border-transparent text-[#9BB0A6] hover:bg-white/[0.03] hover:text-[#F2EFE9]"
            }`}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={`font-latin rounded-sm px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                  active
                    ? "bg-black/25 text-[#F5DFA4]"
                    : "bg-[#07100D] text-[#8EA298]"
                }`}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function AdminEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#D8B467]/25 bg-[#0A1410] px-6 py-10 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8B467]/30 bg-[#07100D]">
        <RubElHizbMark className="h-4 w-4 text-[#D8B467]" />
      </div>
      <p className="font-sacred mt-3 text-lg font-bold text-[#F4EFE4]">{title}</p>
      {description && (
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#92A49B]">
          {description}
        </p>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: AdminToast[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 start-4 z-50 flex max-w-sm flex-col gap-2 sm:bottom-6 sm:start-6"
    >
      {toasts.map((toast) => {
        const styles =
          toast.type === "error"
            ? "border-[#EF4444]/45 bg-[#1B0E10] text-[#FECACA]"
            : toast.type === "info"
              ? "border-[#D8B467]/45 bg-[#10201A] text-[#F6E2A8]"
              : "border-[#2A8772]/55 bg-[#0B2219] text-[#A7F3D0]";
        const Icon =
          toast.type === "error"
            ? AlertCircle
            : toast.type === "info"
              ? Info
              : CheckCircle2;

        return (
          <div
            key={toast.id}
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold shadow-2xl ${styles}`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1 leading-relaxed">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="إغلاق"
              className={`rounded-lg p-1 opacity-75 transition-opacity hover:opacity-100 ${ADMIN_FOCUS_RING}`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function DailyMetricChart({
  events,
  days = 14,
  title,
  unitLabel = "حدث",
}: {
  events: Array<{ created_at: string }>;
  days?: number;
  title?: string;
  unitLabel?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const buckets: { key: string; label: string; count: number }[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const countMap = new Map<string, number>();
  events.forEach((ev) => {
    const d = new Date(ev.created_at);
    if (Number.isNaN(d.getTime())) return;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    countMap.set(key, (countMap.get(key) ?? 0) + 1);
  });

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    const label = d.toLocaleDateString("ar-EG", {
      month: "numeric",
      day: "numeric",
    });
    buckets.push({
      key,
      label,
      count: countMap.get(key) ?? 0,
    });
  }

  const maxCount = Math.max(1, ...buckets.map((b) => b.count));
  const totalInRange = buckets.reduce((sum, b) => sum + b.count, 0);
  const activeBucket = hoveredIdx !== null ? buckets[hoveredIdx] : null;

  return (
    <div className="rounded-2xl border border-[#D8B467]/22 bg-gradient-to-b from-[#0E1E18] to-[#0A1410] p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#F4EFE4]">
            {title ?? `المعدل اليومي (آخر ${days} يوم)`}
          </h3>
          <p className="mt-0.5 text-[11px] text-[#92A49B]">
            إجمالي الفترة:{" "}
            <strong className="font-latin tabular-nums text-[#E5C67E]">
              {totalInRange.toLocaleString("en-US")}
            </strong>{" "}
            {unitLabel}
          </p>
        </div>
        {activeBucket && (
          <div className="rounded-lg border border-[#D8B467]/40 bg-[#07100D] px-3 py-1 text-xs">
            <span className="text-[#92A49B]">{activeBucket.label}: </span>
            <strong className="font-latin tabular-nums text-[#F2D184]">
              {activeBucket.count}
            </strong>
          </div>
        )}
      </div>

      <div className="mt-5 flex h-36 items-end gap-1.5 sm:gap-2">
        {buckets.map((b, idx) => {
          const heightPct =
            b.count === 0 ? 4 : Math.max(10, Math.round((b.count / maxCount) * 100));
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={b.key}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="group flex flex-1 flex-col items-center gap-1.5"
            >
              <span
                className={`font-latin text-[10px] font-bold tabular-nums transition-opacity ${
                  isHovered || b.count > 0
                    ? "text-[#F2D184] opacity-100"
                    : "opacity-0"
                }`}
              >
                {b.count}
              </span>
              <div className="flex h-24 w-full items-end">
                <div
                  className={`w-full rounded-t-md transition-all duration-200 ${
                    b.count === 0
                      ? "bg-[#14261F]/60"
                      : isHovered
                        ? "bg-gradient-to-t from-[#2A8772] to-[#F2D184] shadow-[0_0_12px_rgba(216,180,103,0.35)]"
                        : "bg-gradient-to-t from-[#1B5E4F] to-[#D8B467]/90"
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
              <span className="font-latin text-[9px] tabular-nums text-[#7D8F87]">
                {days <= 14 || idx % 3 === 0 || idx === buckets.length - 1
                  ? b.label
                  : ""}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DailyDownloadsChart({
  events,
  days = 14,
  title,
}: {
  events: DownloadEventItem[];
  days?: number;
  title?: string;
}) {
  return (
    <DailyMetricChart
      events={events}
      days={days}
      title={title ?? `معدل التحميل اليومي (آخر ${days} يوم)`}
      unitLabel="تحميل من الموقع"
    />
  );
}
