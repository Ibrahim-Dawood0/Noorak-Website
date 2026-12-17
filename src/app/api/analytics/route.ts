import { NextRequest, NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import {
  RecordPageViewInput,
  recordPageViewUseCase,
} from "@/features/analytics/application/record-page-view";
import { supabasePageViewsRepository } from "@/features/analytics/infrastructure/supabase-page-views.repo";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

export async function POST(req: NextRequest) {
  let body: RecordPageViewInput = {};
  try {
    const rawText = await req.text();
    if (rawText.length > 2048) {
      return NextResponse.json(
        { ok: false, error: "Payload too large" },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }
    if (rawText.trim()) {
      body = JSON.parse(rawText) as RecordPageViewInput;
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid payload" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const result = await recordPageViewUseCase({
    input: body,
    headers: req.headers,
    ownSiteUrl: siteConfig.siteUrl,
    repo: supabasePageViewsRepository,
  });

  if (result.skipped) {
    return NextResponse.json(
      { ok: true, skipped: true },
      { headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    result.mode === "stateless" ? { ok: true, mode: "stateless" } : { ok: true },
    { headers: NO_STORE_HEADERS }
  );
}
