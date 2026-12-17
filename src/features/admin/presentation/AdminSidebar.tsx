"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  LogOut,
  PanelRightClose,
  PanelRightOpen,
  Shield,
  X,
} from "lucide-react";
import type { AdminSectionId } from "@/features/admin/presentation/OverviewTab";
import {
  ADMIN_FOCUS_RING,
  ADMIN_SECONDARY_BTN,
} from "@/features/admin/presentation/AdminUi";
import type { AdminRole } from "@/shared/domain/entities";
import type { NavGroupConfig } from "./admin-nav-config";

interface AdminSidebarProps {
  activeTab: AdminSectionId;
  navGroups: NavGroupConfig[];
  adminEmail: string;
  adminRole: AdminRole;
  isOwner: boolean;
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  collapsedGroups: Record<string, boolean>;
  onCloseMobile: () => void;
  onToggleCollapsed: () => void;
  onToggleGroup: (index: string) => void;
  onSelectTab: (tab: AdminSectionId) => void;
  onSignOut: () => void | Promise<void>;
}

export function AdminSidebar({
  activeTab,
  navGroups,
  adminEmail,
  adminRole,
  isOwner,
  sidebarOpen,
  sidebarCollapsed,
  collapsedGroups,
  onCloseMobile,
  onToggleCollapsed,
  onToggleGroup,
  onSelectTab,
  onSignOut,
}: AdminSidebarProps) {
  const renderSidebarContent = (compact: boolean) => (
    <div
      className={`flex h-full flex-col justify-between overflow-y-auto ${
        compact ? "px-2.5 py-4" : "p-4"
      }`}
    >
      <div>
        {/* Brand Monument & Collapse Toggle */}
        <div
          className={`flex items-center border-b border-[#D8B467]/18 pb-4 ${
            compact ? "flex-col gap-2.5" : "justify-between gap-2"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#D8B467]/45 bg-[#0D1E18] p-0.5 shadow-[inset_0_1px_0_rgba(245,223,164,0.2)]">
              <Image
                src="/images/app_logo.png"
                alt="نُورَك"
                width={40}
                height={40}
                className="h-full w-full rounded-lg object-cover"
              />
            </div>
            {!compact && (
              <div>
                <p className="font-sacred text-base font-bold text-[#F4EFE4]">
                  نُورَك
                </p>
                <p className="text-[11px] font-medium text-[#D8B467]">
                  لوحة القيادة
                </p>
              </div>
            )}
          </div>

          {/* Desktop Icon-Rail Toggle */}
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-expanded={!sidebarCollapsed}
            aria-label={
              compact
                ? "توسيع الشريط الجانبي"
                : "طي الشريط الجانبي للأيقونات فقط"
            }
            title={
              compact
                ? "توسيع الشريط الجانبي"
                : "طي الشريط الجانبي للأيقونات فقط"
            }
            className={`hidden min-h-9 min-w-9 items-center justify-center rounded-xl border border-[#D8B467]/25 bg-[#0D1915] text-[#D8B467] transition-colors hover:border-[#D8B467]/55 hover:bg-[#132922] lg:inline-flex ${ADMIN_FOCUS_RING}`}
          >
            {compact ? (
              <PanelRightOpen className="h-4 w-4" />
            ) : (
              <PanelRightClose className="h-4 w-4" />
            )}
          </button>

          {/* Mobile Drawer Close */}
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="إغلاق القائمة"
            className={`flex min-h-10 min-w-10 items-center justify-center rounded-xl text-[#92A49B] hover:bg-white/5 lg:hidden ${ADMIN_FOCUS_RING}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* User Role Card */}
        {compact ? (
          <div
            title={`${adminEmail} (${adminRole})`}
            className="mx-auto mt-3.5 flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8B467]/25 bg-[#07100D]"
          >
            <div className="relative">
              <Shield
                className={`h-4 w-4 ${
                  isOwner ? "text-[#D8B467]" : "text-[#8CD9C3]"
                }`}
              />
              <span className="absolute -top-0.5 -end-1 h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-[#D8B467]/20 bg-[#07100D] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Shield
                  className={`h-4 w-4 shrink-0 ${
                    isOwner ? "text-[#D8B467]" : "text-[#8CD9C3]"
                  }`}
                />
                <span
                  className={`rounded-sm px-1.5 py-0.5 font-latin text-[10px] font-bold uppercase ${
                    isOwner
                      ? "bg-[#D8B467]/18 text-[#F5DFA4]"
                      : "bg-[#2A8772]/25 text-[#8CD9C3]"
                  }`}
                >
                  {adminRole}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] text-[#8CD9C3]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                متصل
              </span>
            </div>
            <p
              dir="ltr"
              className="font-latin mt-1.5 truncate text-xs font-medium text-[#E2E8E5]"
            >
              {adminEmail}
            </p>
          </div>
        )}

        {/* Grouped Navigation (4 Numbered Collapsible Sections in Expanded Mode / Hairline-Separated Icons in Compact Rail) */}
        <nav
          aria-label="أقسام لوحة الإدارة"
          className={compact ? "mt-4 space-y-1.5" : "mt-5 space-y-3"}
        >
          {navGroups.map((group, groupIdx) => {
            const isGroupCollapsed = !compact && Boolean(collapsedGroups[group.index]);
            const alertCount = group.items.reduce((sum, item) => {
              if (item.badgeTone === "gold" || item.badgeTone === "emerald") {
                return sum + (item.badge ?? 0);
              }
              return sum;
            }, 0);

            return (
              <div key={group.index} className="space-y-1">
                {compact ? (
                  groupIdx > 0 && (
                    <div
                      aria-hidden="true"
                      className="mx-auto my-2 h-px w-8 bg-[#D8B467]/18"
                    />
                  )
                ) : (
                  <button
                    type="button"
                    aria-expanded={!isGroupCollapsed}
                    onClick={() => onToggleGroup(group.index)}
                    className={`flex min-h-8 w-full items-center gap-2 rounded-lg px-2 py-1 text-start transition-colors hover:bg-white/[0.03] ${ADMIN_FOCUS_RING}`}
                  >
                    <span className="font-latin text-[10px] font-bold tracking-wider text-[#D8B467]/80 tabular-nums">
                      {group.index}
                    </span>
                    <span className="text-[10.5px] font-bold tracking-wide text-[#8EA298]">
                      {group.title}
                    </span>
                    <span className="h-px flex-1 bg-[#D8B467]/12" />
                    {isGroupCollapsed && alertCount > 0 && (
                      <span className="font-latin rounded-sm border border-[#D8B467]/35 bg-[#D8B467]/15 px-1.5 py-0.5 text-[9.5px] font-extrabold tabular-nums text-[#F5DFA4]">
                        {alertCount}
                      </span>
                    )}
                    <ChevronDown
                      className={`h-3.5 w-3.5 shrink-0 text-[#7D8F87] transition-transform duration-200 ${
                        isGroupCollapsed ? "rotate-90" : "rotate-0"
                      }`}
                    />
                  </button>
                )}

                {!isGroupCollapsed &&
                  group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    const itemTitle =
                      item.badge !== undefined
                        ? `${item.label} (${item.badge})`
                        : item.label;

                    if (compact) {
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-current={active ? "page" : undefined}
                          aria-label={itemTitle}
                          title={itemTitle}
                          onClick={() => onSelectTab(item.id)}
                          className={`relative mx-auto flex h-11 w-11 items-center justify-center rounded-xl border transition-all ${ADMIN_FOCUS_RING} ${
                            active
                              ? "border-[#D8B467]/60 bg-gradient-to-b from-[#216E5C] to-[#13473B] text-[#F5DFA4] shadow-[inset_0_1px_0_rgba(245,223,164,0.22)]"
                              : "border-transparent text-[#9FB0A8] hover:border-[#D8B467]/25 hover:bg-white/[0.04] hover:text-[#F5DFA4]"
                          }`}
                        >
                          <Icon className="h-[18px] w-[18px]" />
                          {item.badge !== undefined && (
                            <span
                              className={`font-latin absolute -top-1 -end-1 flex h-4 min-w-4 items-center justify-center rounded-sm px-1 text-[9px] font-extrabold tabular-nums ${
                                item.badgeTone === "emerald"
                                  ? "border border-[#2A8772]/60 bg-[#0D261F] text-[#8CD9C3]"
                                  : "border border-[#D8B467]/60 bg-[#1B160B] text-[#F5DFA4]"
                              }`}
                            >
                              {item.badge > 99 ? "99+" : item.badge}
                            </span>
                          )}
                        </button>
                      );
                    }

                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-current={active ? "page" : undefined}
                        onClick={() => onSelectTab(item.id)}
                        className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${ADMIN_FOCUS_RING} ${
                          active
                            ? "border-[#D8B467]/50 bg-gradient-to-b from-[#216E5C] to-[#13473B] text-[#F5DFA4] shadow-[inset_0_1px_0_rgba(245,223,164,0.22)]"
                            : "border-transparent text-[#9FB0A8] hover:border-[#D8B467]/20 hover:bg-white/[0.03] hover:text-[#F2EFE9]"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? "text-[#F5DFA4]" : "text-[#92A49B]"
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge !== undefined && (
                          <span
                            className={`font-latin shrink-0 rounded-sm px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                              active
                                ? "bg-black/30 text-[#F5DFA4]"
                                : item.badgeTone === "gold"
                                  ? "border border-[#D8B467]/35 bg-[#D8B467]/12 text-[#F5DFA4]"
                                  : item.badgeTone === "emerald"
                                    ? "border border-[#2A8772]/45 bg-[#112E25] text-[#8CD9C3]"
                                    : "bg-[#07100D] text-[#D8B467]"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Bottom Actions */}
      <div className="mt-6 space-y-2 border-t border-[#D8B467]/15 pt-4">
        {compact ? (
          <>
            <Link
              href="/"
              aria-label="العودة للموقع الرئيسي"
              title="العودة للموقع الرئيسي"
              className={`${ADMIN_SECONDARY_BTN} mx-auto h-11 w-11 px-0`}
            >
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => void onSignOut()}
              aria-label="تسجيل الخروج"
              title="تسجيل الخروج"
              className={`mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 text-[#FCA5A5] transition-colors hover:bg-[#EF4444]/20 ${ADMIN_FOCUS_RING}`}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </>
        ) : (
          <>
            <Link href="/" className={`${ADMIN_SECONDARY_BTN} w-full`}>
              <ArrowRight className="h-3.5 w-3.5" />
              <span>العودة للموقع الرئيسي</span>
            </Link>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className={`flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 text-xs font-semibold text-[#FCA5A5] transition-colors hover:bg-[#EF4444]/20 ${ADMIN_FOCUS_RING}`}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>تسجيل الخروج</span>
            </button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar (Expandable <-> Icon-Only Rail) */}
      <aside
        className={`hidden shrink-0 border-e border-[#D8B467]/20 bg-[#060E0B] transition-[width] duration-200 lg:sticky lg:top-0 lg:block lg:h-screen ${
          sidebarCollapsed ? "w-[78px]" : "w-72"
        }`}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      {/* Mobile Sidebar Backdrop & Drawer (Always Full Width with Labels) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 lg:hidden"
          onClick={onCloseMobile}
        >
          <aside
            className="h-full w-72 border-e border-[#D8B467]/25 bg-[#060E0B]"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
