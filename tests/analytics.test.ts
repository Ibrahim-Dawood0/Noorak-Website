import assert from "node:assert/strict";
import test from "node:test";
import {
  detectDeviceCategoryFromHeaders,
  extractCoarseCountry,
  isBotOrPrefetch,
  normalizeReferrerHost,
  normalizeTrackedPath,
} from "../src/features/analytics/domain/analytics-rules.ts";

test("normalizeTrackedPath normalizes locales and rejects internal or static paths", () => {
  assert.equal(normalizeTrackedPath("/"), "/");
  assert.equal(normalizeTrackedPath("/ar"), "/");
  assert.equal(normalizeTrackedPath("/en"), "/");
  assert.equal(normalizeTrackedPath("/en/features/"), "/features");
  assert.equal(
    normalizeTrackedPath("/ar/blog/adhan-background-guide?utm_source=x#faq"),
    "/blog/adhan-background-guide"
  );
  assert.equal(normalizeTrackedPath("/admin"), null);
  assert.equal(normalizeTrackedPath("/ar/admin/login"), null);
  assert.equal(normalizeTrackedPath("/api/analytics"), null);
  assert.equal(normalizeTrackedPath("/_next/static/chunk.js"), null);
  assert.equal(normalizeTrackedPath("/images/app_logo.png"), null);
  assert.equal(normalizeTrackedPath("/sitemap.xml"), null);
  assert.equal(normalizeTrackedPath("https://evil.example/test"), null);
  assert.equal(normalizeTrackedPath("//evil.example/test"), null);
});

test("normalizeReferrerHost strips PII paths/queries and collapses same-site to direct", () => {
  assert.equal(normalizeReferrerHost("", "noorak.vercel.app", "https://noorak.vercel.app"), "direct");
  assert.equal(
    normalizeReferrerHost(
      "https://www.google.com/search?q=sensitive+query",
      "noorak.vercel.app",
      "https://noorak.vercel.app"
    ),
    "google.com"
  );
  assert.equal(
    normalizeReferrerHost(
      "https://noorak.vercel.app/en/features?from=hero",
      "noorak.vercel.app",
      "https://noorak.vercel.app"
    ),
    "direct"
  );
  assert.equal(
    normalizeReferrerHost(
      "http://localhost:3000/blog",
      "localhost:3000",
      "https://noorak.vercel.app"
    ),
    "direct"
  );
  assert.equal(
    normalizeReferrerHost(
      "https://github.com/Ibrahim-Nasser0/islamic_app",
      "noorak.vercel.app",
      "https://noorak.vercel.app"
    ),
    "github.com"
  );
});

test("isBotOrPrefetch detects bots, empty UAs, and framework prefetch headers", () => {
  assert.equal(isBotOrPrefetch({}), true);
  assert.equal(
    isBotOrPrefetch({
      "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    }),
    true
  );
  assert.equal(
    isBotOrPrefetch({
      "user-agent": "Mozilla/5.0 Chrome/131.0.0.0 Safari/537.36",
      "x-middleware-prefetch": "1",
    }),
    true
  );
  assert.equal(
    isBotOrPrefetch({
      "user-agent": "Mozilla/5.0 Chrome/131.0.0.0 Safari/537.36",
      purpose: "prefetch",
    }),
    true
  );
  assert.equal(
    isBotOrPrefetch({
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
    }),
    false
  );
});

test("detectDeviceCategoryFromHeaders classifies mobile, tablet, and desktop ephemerally", () => {
  assert.equal(
    detectDeviceCategoryFromHeaders({
      "user-agent": "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Mobile Safari/537.36",
      "sec-ch-ua-mobile": "?1",
    }),
    "mobile"
  );
  assert.equal(
    detectDeviceCategoryFromHeaders({
      "user-agent": "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1",
    }),
    "tablet"
  );
  assert.equal(
    detectDeviceCategoryFromHeaders({
      "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Safari/537.36",
      "sec-ch-ua-mobile": "?0",
    }),
    "desktop"
  );
});

test("extractCoarseCountry validates 2-letter ISO codes and ignores unknown markers", () => {
  assert.equal(extractCoarseCountry({ "x-vercel-ip-country": "eg" }), "EG");
  assert.equal(extractCoarseCountry({ "x-vercel-ip-country": "SA" }), "SA");
  assert.equal(extractCoarseCountry({ "x-vercel-ip-country": "XX" }), null);
  assert.equal(extractCoarseCountry({ "x-vercel-ip-country": "T1" }), null);
  assert.equal(extractCoarseCountry({ "x-vercel-ip-country": "INVALID" }), null);
  assert.equal(extractCoarseCountry({}), null);
});
