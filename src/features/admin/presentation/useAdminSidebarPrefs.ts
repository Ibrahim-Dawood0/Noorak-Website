"use client";

import { useMemo, useSyncExternalStore } from "react";

const SIDEBAR_COLLAPSED_STORAGE_KEY = "noorak_admin_sidebar_collapsed";
const SIDEBAR_GROUPS_STORAGE_KEY = "noorak_admin_sidebar_collapsed_groups";
const STORAGE_CHANGE_EVENT = "noorak-admin-sidebar-storage";

function subscribeSidebarStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_CHANGE_EVENT, callback);
  };
}

function getCollapsedSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function getGroupsJsonSnapshot(): string {
  try {
    return window.localStorage.getItem(SIDEBAR_GROUPS_STORAGE_KEY) || "{}";
  } catch {
    return "{}";
  }
}

export function useAdminSidebarPrefs() {
  const sidebarCollapsed = useSyncExternalStore(
    subscribeSidebarStorage,
    getCollapsedSnapshot,
    () => false
  );
  const collapsedGroupsJson = useSyncExternalStore(
    subscribeSidebarStorage,
    getGroupsJsonSnapshot,
    () => "{}"
  );

  const collapsedGroups = useMemo(() => {
    try {
      const parsed = JSON.parse(collapsedGroupsJson) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, boolean>;
      }
    } catch {
      // Ignore malformed storage
    }
    return {};
  }, [collapsedGroupsJson]);

  const writeCollapsedGroups = (next: Record<string, boolean>) => {
    try {
      window.localStorage.setItem(
        SIDEBAR_GROUPS_STORAGE_KEY,
        JSON.stringify(next)
      );
      window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
    } catch {
      // Ignore storage errors
    }
  };

  const toggleSidebarCollapsed = () => {
    const next = !sidebarCollapsed;
    try {
      window.localStorage.setItem(
        SIDEBAR_COLLAPSED_STORAGE_KEY,
        next ? "1" : "0"
      );
      window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
    } catch {
      // Ignore storage errors
    }
  };

  const toggleGroup = (index: string) => {
    writeCollapsedGroups({
      ...collapsedGroups,
      [index]: !collapsedGroups[index],
    });
  };

  const expandGroup = (index: string) => {
    if (!collapsedGroups[index]) return;
    writeCollapsedGroups({ ...collapsedGroups, [index]: false });
  };

  return {
    sidebarCollapsed,
    collapsedGroups,
    toggleSidebarCollapsed,
    toggleGroup,
    expandGroup,
  };
}
