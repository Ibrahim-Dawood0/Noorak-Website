import { NextRequest, NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import {
  detectDeviceCategoryFromHeaders,
  extractCoarseCountry,
  isBotOrPrefetch,
  normalizeReferrerHost,
  normalizeTrackedPath,
} from "@/lib/analytics";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

interface AnalyticsPayload {
  path?: string;
  locale?: string;
  referrer?: string;
}

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

export async function POST(req: NextRequest) {
  if (isBotOrPrefetch(req.headers)) {
    return NextResponse.json(
      { ok: true, skipped: true },
      { headers: NO_STORE_HEADERS }
    );
  }

  let body: AnalyticsPayload = {};
  try {
    const rawText = await req.text();
    if (rawText.length > 2048) {
      return NextResponse.json(
        { ok: false, error: "Payload too large" },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }
    if (rawText.trim()) {
      body = JSON.parse(rawText) as AnalyticsPayload;
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid payload" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const normalizedPath = normalizeTrackedPath(body.path);
  if (!normalizedPath) {
    return NextResponse.json(
      { ok: true, skipped: true },
      { headers: NO_STORE_HEADERS }
    );
  }

  const locale = body.locale === "en" ? "en" : "ar";
  const deviceType = detectDeviceCategoryFromHeaders(req.headers);
  const referrerHost = normalizeReferrerHost(
    body.referrer ?? req.headers.get("referer"),
    req.headers.get("host"),
    siteConfig.siteUrl
  );
  const country = extractCoarseCountry(req.headers);

  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: true, mode: "stateless" },
      { headers: NO_STORE_HEADERS }
    );
  }

  try {
    await supabase.from("page_views").insert({
      path: normalizedPath,
      locale,
      device_type: deviceType,
      referrer_host: referrerHost,
      country,
    });
  } catch {
    // Non-blocking: analytics must never disrupt page experience
  }

  return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
}
