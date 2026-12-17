import assert from "node:assert/strict";
import test from "node:test";
import { recordPageViewUseCase } from "../src/features/analytics/application/record-page-view.ts";
import type { NewPageView, PageViewsRepository } from "../src/features/analytics/domain/analytics-rules.ts";
import { resolveSmartDownloadUseCase } from "../src/features/downloads/application/resolve-smart-download.ts";
import {
  computePublicDownloadTotal,
  isAllowedGithubDownloadTarget,
} from "../src/features/downloads/domain/download-rules.ts";
import { updateSiteSettingsUseCase } from "../src/features/site-settings/application/update-site-settings.ts";
import {
  isNoticeCurrentlyActive,
  mapSettingsRowsToDynamicSiteSettings,
  sanitizeNoticeCtaUrl,
} from "../src/features/site-settings/domain/settings-rules.ts";

test("recordPageViewUseCase filters bots/internal paths and records valid visits", async () => {
  const inserted: NewPageView[] = [];
  const mockRepo: PageViewsRepository = {
    async insertPageView(view) {
      inserted.push(view);
      return "inserted";
    },
  };

  const botRes = await recordPageViewUseCase({
    input: { path: "/features", locale: "ar" },
    headers: { "user-agent": "Googlebot/2.1" },
    ownSiteUrl: "https://noorak.vercel.app",
    repo: mockRepo,
  });
  assert.deepEqual(botRes, { ok: true, skipped: true });
  assert.equal(inserted.length, 0);

  const validRes = await recordPageViewUseCase({
    input: {
      path: "/en/features?utm_source=x",
      locale: "en",
      referrer: "https://www.google.com/search?q=noorak",
    },
    headers: {
      "user-agent": "Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36",
      "sec-ch-ua-mobile": "?1",
      "x-vercel-ip-country": "eg",
      host: "noorak.vercel.app",
    },
    ownSiteUrl: "https://noorak.vercel.app",
    repo: mockRepo,
  });
  assert.deepEqual(validRes, { ok: true, skipped: false, mode: "inserted" });
  assert.deepEqual(inserted, [
    {
      path: "/features",
      locale: "en",
      device_type: "mobile",
      referrer_host: "google.com",
      country: "EG",
    },
  ]);
});

test("resolveSmartDownloadUseCase selects matching Android ABI, seeds baseline once, and logs event", async () => {
  let baselineSeeded: number | null = null;
  const loggedEvents: Array<{ version: string; file_name: string | null; placement: string; locale: string }> = [];

  const result = await resolveSmartDownloadUseCase({
    input: { source: "hero", locale: "ar", target: "https://evil.example/malware.apk" },
    headers: new Headers({
      "user-agent": "Mozilla/5.0 (Linux; Android 14; armv8)",
      "sec-ch-ua-platform": '"Android"',
      "sec-ch-ua-arch": '"arm"',
      "sec-ch-ua-bitness": '"64"',
    }),
    githubOwner: "Ibrahim-Nasser0",
    githubRepo: "islamic_app",
    getLatestRelease: async () => ({
      version: "v1.1.0",
      downloadUrl: "https://github.com/Ibrahim-Nasser0/islamic_app/releases/download/v1.1.0/noorak-universal.apk",
      fileName: "noorak-universal.apk",
      variants: [
        {
          arch: "arm64-v8a",
          url: "https://github.com/Ibrahim-Nasser0/islamic_app/releases/download/v1.1.0/noorak-arm64-v8a.apk",
          fileName: "noorak-arm64-v8a.apk",
          sizeMb: "22.1",
          downloadCount: 40,
        },
        {
          arch: "universal",
          url: "https://github.com/Ibrahim-Nasser0/islamic_app/releases/download/v1.1.0/noorak-universal.apk",
          fileName: "noorak-universal.apk",
          sizeMb: "48.0",
          downloadCount: 15,
        },
      ],
      windowsRelease: {
        version: "v0.1.0-beta.1",
        downloadUrl: "https://github.com/Ibrahim-Nasser0/islamic_app/releases/download/v0.1.0-beta.1/setup.exe",
        fileName: "setup.exe",
      },
    }),
    getReleasesAggregate: async () => ({
      totalApkDownloads: 120,
      releases: [],
    }),
    repo: {
      async hasDownloadsBaseline() {
        return false;
      },
      async countSiteDownloads() {
        return 10;
      },
      async seedBaselineIfAbsent(value) {
        baselineSeeded = value;
      },
      async insertDownloadEvent(event) {
        loggedEvents.push(event);
        return true;
      },
    },
  });

  assert.equal(
    result.targetUrl,
    "https://github.com/Ibrahim-Nasser0/islamic_app/releases/download/v1.1.0/noorak-arm64-v8a.apk"
  );
  assert.equal(baselineSeeded, 110);
  assert.equal(loggedEvents.length, 1);
  assert.equal(loggedEvents[0].file_name, "noorak-arm64-v8a.apk");
  assert.equal(
    isAllowedGithubDownloadTarget(
      "https://github.com/Ibrahim-Nasser0/islamic_app/releases/download/v1.1.0/app.apk",
      "Ibrahim-Nasser0",
      "islamic_app"
    ),
    true
  );
  assert.equal(
    computePublicDownloadTotal({ baseline: 110, siteDownloadCount: 15, githubDownloadCount: 120 }),
    125
  );
});

test("updateSiteSettingsUseCase enforces owner role, validates URLs/winget, and persists clean updates", async () => {
  let savedEntries: Array<{ key: string; value: string | null }> = [];
  let savedBaseline: number | null = null;
  let audited = false;

  const mockRepo = {
    async upsertSettings(entries: Array<{ key: string; value: string | null }>) {
      savedEntries = entries;
      return { error: null };
    },
    async upsertDownloadsBaseline(value: number) {
      savedBaseline = value;
      return { error: null };
    },
    async recordUpdateAudit() {
      audited = true;
    },
  };

  const forbidden = await updateSiteSettingsUseCase({
    body: { downloads_baseline: 200 },
    admin: { user_id: "u1", email: "mod@noorak.app", role: "admin" },
    repo: mockRepo,
  });
  assert.equal(forbidden.ok, false);
  assert.equal(forbidden.status, 403);

  const badUrl = await updateSiteSettingsUseCase({
    body: { google_play_url: "http://insecure.example.com" },
    admin: { user_id: "u0", email: "owner@noorak.app", role: "owner" },
    repo: mockRepo,
  });
  assert.equal(badUrl.ok, false);
  assert.equal(badUrl.status, 400);

  const valid = await updateSiteSettingsUseCase({
    body: {
      microsoft_store_url: "https://apps.microsoft.com/detail/noorak",
      winget_command: "winget install Ibrahim-Nasser0.Noorak",
      windows_smartscreen_hint: false,
      downloads_baseline: 250,
    },
    admin: { user_id: "u0", email: "owner@noorak.app", role: "owner" },
    repo: mockRepo,
  });
  assert.deepEqual(valid, { ok: true, status: 200 });
  assert.equal(savedBaseline, 250);
  assert.equal(audited, true);
  assert.equal(savedEntries.length, 3);
});

test("site-settings domain helpers map defaults and enforce notice schedules", () => {
  const mapped = mapSettingsRowsToDynamicSiteSettings({
    settingsMap: { windows_smartscreen_hint: "false", winget_command: "winget install Noorak.App" },
    downloadsBaseline: 300,
    defaultGooglePlayUrl: "https://play.google.com/default",
    defaultAppStoreUrl: null,
  });
  assert.equal(mapped.windowsSmartscreenHint, false);
  assert.equal(mapped.googlePlayUrl, "https://play.google.com/default");
  assert.equal(mapped.wingetCommand, "winget install Noorak.App");

  assert.equal(sanitizeNoticeCtaUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeNoticeCtaUrl("#timeline"), "#timeline");

  const now = Date.parse("2026-12-17T12:00:00Z");
  assert.equal(
    isNoticeCurrentlyActive(
      { is_active: true, starts_at: "2026-12-16T00:00:00Z", ends_at: "2026-12-18T00:00:00Z" },
      now
    ),
    true
  );
  assert.equal(
    isNoticeCurrentlyActive(
      { is_active: true, starts_at: "2026-12-18T00:00:00Z", ends_at: null },
      now
    ),
    false
  );
});
