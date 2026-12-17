"use client";

import { ExternalLink, Menu, MessageSquare, RefreshCw } from "lucide-react";
import { RubElHizbMark } from "@/shared/ui/GeometricMotifs";
import type { AdminSectionId } from "@/features/admin/presentation/OverviewTab";
import {
  ADMIN_FOCUS_RING,
  ADMIN_SECONDARY_BTN,
} from "@/features/admin/presentation/AdminUi";

interface AdminHeaderBarProps {
  activeLabel: string;
  activeTab: AdminSectionId;
  newFeedbackCount: number;
  refreshing: boolean;
  onOpenMobileMenu: () => void;
  onSelectTab: (tab: AdminSectionId) => void;
  onRefresh: () => void;
}

export function AdminHeaderBar({
  activeLabel,
  activeTab,
  newFeedbackCount,
  refreshing,
  onOpenMobileMenu,
  onSelectTab,
  onRefresh,
}: AdminHeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#D8B467]/18 bg-[#060E0B]/96 px-5 py-3.5 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="فتح قائمة الإدارة"
          className={`flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#D8B467]/30 bg-[#0D1915] text-[#E5C67E] lg:hidden ${ADMIN_FOCUS_RING}`}
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="flex min-w-0 items-center gap-2.5">
          <RubElHizbMark className="h-3.5 w-3.5 shrink-0 text-[#D8B467]" />
          <h1 className="font-sacred truncate text-xl font-bold text-[#F4EFE4] sm:text-2xl">
            {activeLabel}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {newFeedbackCount > 0 && activeTab !== "feedback" && (
          <button
            type="button"
            onClick={() => onSelectTab("feedback")}
            className={`hidden min-h-10 items-center gap-1.5 rounded-xl border border-[#D8B467]/40 bg-[#D8B467]/12 px-3 text-xs font-semibold text-[#F5DFA4] transition-colors hover:bg-[#D8B467]/20 sm:inline-flex ${ADMIN_FOCUS_RING}`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>
              <strong className="font-latin tabular-nums">{newFeedbackCount}</strong>{" "}
              بلاغ جديد
            </span>
          </button>
        )}

        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className={`${ADMIN_SECONDARY_BTN} hidden sm:inline-flex`}
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>معاينة الموقع</span>
        </a>

        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className={`${ADMIN_SECONDARY_BTN} min-h-10 px-3`}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
          />
          <span className="hidden sm:inline">تحديث</span>
        </button>
      </div>
    </header>
  );
}
