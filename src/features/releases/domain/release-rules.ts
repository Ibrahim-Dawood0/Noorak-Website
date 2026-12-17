import type {
  ReleaseHighlight,
  ReleaseHighlightType,
  ReleaseType,
} from "@/shared/domain/entities";

const VALID_RELEASE_TYPES = new Set<ReleaseType>([
  "major",
  "minor",
  "patch",
  "hotfix",
]);

const VALID_HIGHLIGHT_TYPES = new Set<ReleaseHighlightType>([
  "feature",
  "improvement",
  "fix",
]);

export function sanitizeReleaseHighlights(raw: unknown): ReleaseHighlight[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const obj = item as { type?: unknown; text?: unknown };
      const text =
        typeof obj.text === "string" ? obj.text.trim().slice(0, 500) : "";
      if (!text) return null;
      const type: ReleaseHighlightType = VALID_HIGHLIGHT_TYPES.has(
        obj.type as ReleaseHighlightType
      )
        ? (obj.type as ReleaseHighlightType)
        : "feature";
      return { type, text };
    })
    .filter((item): item is ReleaseHighlight => item !== null);
}

export function sanitizeOptionalReleaseUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, 400);
  if (!trimmed) return null;
  return trimmed.startsWith("https://") ? trimmed : null;
}

export function sanitizeReleaseType(raw: unknown): ReleaseType {
  return VALID_RELEASE_TYPES.has(raw as ReleaseType)
    ? (raw as ReleaseType)
    : "minor";
}

export function parseReleaseDateIso(raw: unknown): string {
  if (typeof raw === "string" && !Number.isNaN(Date.parse(raw))) {
    return new Date(raw).toISOString();
  }
  return new Date().toISOString();
}

export function extractReleaseNotesBullets(notes: string | null): ReleaseHighlight[] {
  const noteLines = (notes ?? "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•]\s*/, "").trim())
    .filter((line) => line.length > 2)
    .slice(0, 8);

  return noteLines.length > 0
    ? noteLines.map((text) => ({ type: "feature" as const, text }))
    : [{ type: "feature" as const, text: "" }];
}

export function findMissingGithubReleases<
  TRelease extends { version: string },
  TGithub extends { version: string },
>(releases: readonly TRelease[], githubReleases: readonly TGithub[]): TGithub[] {
  const existingVersions = new Set(
    releases.map((r) => r.version.trim().toLowerCase())
  );
  return githubReleases.filter(
    (gh) => !existingVersions.has(gh.version.trim().toLowerCase())
  );
}

export type ValidateCreateReleaseResult =
  | {
      ok: true;
      payload: {
        version: string;
        release_type: ReleaseType;
        title_ar: string;
        title_en: string | null;
        summary_ar: string | null;
        summary_en: string | null;
        highlights_ar: ReleaseHighlight[];
        highlights_en: ReleaseHighlight[];
        apk_url: string | null;
        github_release_url: string | null;
        is_featured: boolean;
        is_published: boolean;
        released_at: string;
      };
    }
  | {
      ok: false;
      error: string;
    };

export function validateCreateReleaseInput(
  body: Record<string, unknown>
): ValidateCreateReleaseResult {
  const version =
    typeof body.version === "string" ? body.version.trim().slice(0, 40) : "";
  const titleAr =
    typeof body.title_ar === "string" ? body.title_ar.trim().slice(0, 160) : "";

  if (!version || !titleAr) {
    return { ok: false, error: "Version and Arabic title are required" };
  }

  return {
    ok: true,
    payload: {
      version,
      release_type: sanitizeReleaseType(body.release_type),
      title_ar: titleAr,
      title_en:
        typeof body.title_en === "string"
          ? body.title_en.trim().slice(0, 160) || null
          : null,
      summary_ar:
        typeof body.summary_ar === "string"
          ? body.summary_ar.trim().slice(0, 1500) || null
          : null,
      summary_en:
        typeof body.summary_en === "string"
          ? body.summary_en.trim().slice(0, 1500) || null
          : null,
      highlights_ar: sanitizeReleaseHighlights(body.highlights_ar),
      highlights_en: sanitizeReleaseHighlights(body.highlights_en),
      apk_url: sanitizeOptionalReleaseUrl(body.apk_url),
      github_release_url: sanitizeOptionalReleaseUrl(body.github_release_url),
      is_featured: Boolean(body.is_featured),
      is_published: Boolean(body.is_published),
      released_at: parseReleaseDateIso(body.released_at),
    },
  };
}
