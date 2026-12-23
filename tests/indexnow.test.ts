import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  buildIndexNowPayload,
  PUBLIC_SITEMAP_ROUTES,
} from "../src/shared/lib/indexnow.ts";

test("buildIndexNowPayload builds valid host, keyLocation, and deduplicated URLs", () => {
  const result = buildIndexNowPayload({
    siteUrl: "https://noorak.vercel.app",
    key: "f23d2836d1314697a5f91cecb589b4ce",
    pathsOrUrls: [
      "/",
      "/blog/",
      "/blog",
      "https://noorak.vercel.app/en/features",
      "https://evil.example.com/phish",
      "",
    ],
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.payload.host, "noorak.vercel.app");
    assert.equal(result.payload.key, "f23d2836d1314697a5f91cecb589b4ce");
    assert.equal(
      result.payload.keyLocation,
      "https://noorak.vercel.app/f23d2836d1314697a5f91cecb589b4ce.txt"
    );
    assert.deepEqual(result.payload.urlList, [
      "https://noorak.vercel.app/",
      "https://noorak.vercel.app/blog",
      "https://noorak.vercel.app/en/features",
    ]);
  }
});

test("buildIndexNowPayload blocks localhost by default and guards missing keys", () => {
  const local = buildIndexNowPayload({
    siteUrl: "http://localhost:3000",
    key: "f23d2836d1314697a5f91cecb589b4ce",
    pathsOrUrls: ["/"],
  });
  assert.deepEqual(local, { ok: false, reason: "local_host" });

  const noKey = buildIndexNowPayload({
    siteUrl: "https://noorak.vercel.app",
    key: "  ",
    pathsOrUrls: ["/"],
  });
  assert.deepEqual(noKey, { ok: false, reason: "missing_key" });
});

test("public IndexNow verification file exists and matches key exactly", () => {
  const key = "f23d2836d1314697a5f91cecb589b4ce";
  const filePath = path.resolve(process.cwd(), "public", `${key}.txt`);
  assert.ok(fs.existsSync(filePath), `Missing public/${key}.txt`);
  const content = fs.readFileSync(filePath, "utf8").trim();
  assert.equal(content, key);
  assert.ok(PUBLIC_SITEMAP_ROUTES.includes("/"));
  assert.ok(PUBLIC_SITEMAP_ROUTES.includes("/blog"));
});
