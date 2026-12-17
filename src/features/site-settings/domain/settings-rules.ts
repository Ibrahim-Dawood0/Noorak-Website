import type {
  AdminRole,
  DynamicSiteSettings,
  SiteNoticeItem,
  SiteNoticeVariant,
} from "@/shared/domain/entities";

export interface SettingUpsertEntry {
  key: string;
  value: string | null;
}

export type ValidateSettingsPatchResult =
  | {
      ok: true;
      settingUpserts: SettingUpsertEntry[];
      nextBaseline: number | null;
    }
  | {
      ok: false;
      error: string;
    };

export interface SiteSettingsRepository {
  upsertSettings(entries: SettingUpsertEntry[]): Promise<{ error: string | null }>;
  upsertDownloadsBaseline(value: number): Promise<{ error: string | null }>;
  recordUpdateAudit(params: {
    admin: { user_id: string; email: string; role: AdminRole };
    updatedKeys: string[];
    downloadsBaseline: number | null;
  }): Promise<void>;
}

const VALID_NOTICE_VARIANTS = new Set<SiteNoticeVariant>([
  "info",
  "release",
  "warning",
]);

export function sanitizeHttpsUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, 400);
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" ? trimmed : null;
  } catch {
    return null;
  }
}

export function sanitizeWingetCommand(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, 80);
  if (!trimmed) return null;
  return /^winget install [a-zA-Z0-9._-]+$/i.test(trimmed) ? trimmed : null;
}

export function validateAndBuildSettingsPatch(
  body: Record<string, unknown>
): ValidateSettingsPatchResult {
  const settingUpserts: SettingUpsertEntry[] = [];

  if (body.google_play_url !== undefined) {
    const raw =
      typeof body.google_play_url === "string"
        ? body.google_play_url.trim()
        : "";
    const cleaned = raw ? sanitizeHttpsUrl(raw) : null;
    if (raw && !cleaned) {
      return {
        ok: false,
        error: "رابط Google Play يجب أن يبدأ بـ https://",
      };
    }
    settingUpserts.push({ key: "google_play_url", value: cleaned });
  }

  if (body.app_store_url !== undefined) {
    const raw =
      typeof body.app_store_url === "string" ? body.app_store_url.trim() : "";
    const cleaned = raw ? sanitizeHttpsUrl(raw) : null;
    if (raw && !cleaned) {
      return {
        ok: false,
        error: "رابط App Store يجب أن يبدأ بـ https://",
      };
    }
    settingUpserts.push({ key: "app_store_url", value: cleaned });
  }

  if (body.microsoft_store_url !== undefined) {
    const raw =
      typeof body.microsoft_store_url === "string"
        ? body.microsoft_store_url.trim()
        : "";
    const cleaned = raw ? sanitizeHttpsUrl(raw) : null;
    if (raw && !cleaned) {
      return {
        ok: false,
        error: "رابط Microsoft Store يجب أن يبدأ بـ https://",
      };
    }
    settingUpserts.push({ key: "microsoft_store_url", value: cleaned });
  }

  if (body.winget_command !== undefined) {
    const raw =
      typeof body.winget_command === "string" ? body.winget_command.trim() : "";
    const cleaned = raw ? sanitizeWingetCommand(raw) : null;
    if (raw && !cleaned) {
      return {
        ok: false,
        error: "صيغة أمر WinGet يجب أن تكون مثل: winget install Publisher.AppId",
      };
    }
    settingUpserts.push({ key: "winget_command", value: cleaned });
  }

  if (body.windows_smartscreen_hint !== undefined) {
    settingUpserts.push({
      key: "windows_smartscreen_hint",
      value: Boolean(body.windows_smartscreen_hint) ? "true" : "false",
    });
  }

  let nextBaseline: number | null = null;
  if (
    body.downloads_baseline !== undefined &&
    body.downloads_baseline !== null &&
    body.downloads_baseline !== ""
  ) {
    const num = Number(body.downloads_baseline);
    if (!Number.isFinite(num) || num < 0 || num > 100_000_000) {
      return {
        ok: false,
        error: "رصيد التحميلات الابتدائي يجب أن يكون رقماً موجباً.",
      };
    }
    nextBaseline = Math.floor(num);
  }

  return { ok: true, settingUpserts, nextBaseline };
}

export function mapSettingsRowsToDynamicSiteSettings(params: {
  settingsMap: Record<string, string | null>;
  downloadsBaseline: number | null;
  defaultGooglePlayUrl: string | null;
  defaultAppStoreUrl: string | null;
}): DynamicSiteSettings {
  const { settingsMap, downloadsBaseline, defaultGooglePlayUrl, defaultAppStoreUrl } =
    params;
  return {
    downloadsBaseline,
    googlePlayUrl: settingsMap.google_play_url || defaultGooglePlayUrl,
    appStoreUrl: settingsMap.app_store_url || defaultAppStoreUrl,
    microsoftStoreUrl: settingsMap.microsoft_store_url || null,
    wingetCommand: settingsMap.winget_command || null,
    windowsSmartscreenHint:
      settingsMap.windows_smartscreen_hint === undefined
        ? true
        : settingsMap.windows_smartscreen_hint !== "false",
  };
}

export function sanitizeNoticeCtaUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, 300);
  if (!trimmed) return null;
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }
  return null;
}

export function normalizeNoticeVariant(raw: unknown): SiteNoticeVariant {
  return VALID_NOTICE_VARIANTS.has(raw as SiteNoticeVariant)
    ? (raw as SiteNoticeVariant)
    : "info";
}

export function isNoticeCurrentlyActive(
  candidate: Pick<SiteNoticeItem, "is_active" | "starts_at" | "ends_at">,
  nowMs = Date.now()
): boolean {
  if (!candidate.is_active) return false;
  const startsOk =
    !candidate.starts_at || new Date(candidate.starts_at).getTime() <= nowMs;
  const endsOk =
    !candidate.ends_at || new Date(candidate.ends_at).getTime() >= nowMs;
  return startsOk && endsOk;
}
