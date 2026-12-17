import { NextRequest, NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import {
  buildGithubFeedbackIssueUrl,
  validatePublicFeedbackInput,
} from "@/features/feedback/domain/feedback-rules";
import {
  getSupabaseServiceKey,
  getSupabaseUrl,
} from "@/shared/infra/supabase/env";

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload" },
      { status: 400 }
    );
  }

  const parsed = validatePublicFeedbackInput(body);
  if (parsed.kind === "honeypot") {
    return NextResponse.json({ ok: true, mode: "ignored" });
  }
  if (parsed.kind === "error") {
    return NextResponse.json(
      { ok: false, error: parsed.error },
      { status: 400 }
    );
  }

  const githubIssueUrl = buildGithubFeedbackIssueUrl({
    githubRepoUrl: siteConfig.githubRepoUrl,
    category: parsed.category,
    message: parsed.message,
    deviceInfo: parsed.deviceInfo || undefined,
    sourceLabel: "Submitted via Noorak Landing Page",
  });

  const supabaseUrl = getSupabaseUrl();
  const supabaseKey = getSupabaseServiceKey();
  const tableName = process.env.SUPABASE_FEEDBACK_TABLE || "feedback";

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({
      ok: true,
      mode: "pending_supabase",
      githubIssueUrl,
    });
  }

  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/${tableName}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Prefer: "return=minimal,resolution=ignore-duplicates",
      },
      body: JSON.stringify({
        idempotency_key: parsed.idempotencyKey ?? null,
        category: parsed.category,
        message: parsed.message,
        device_info: parsed.deviceInfo || null,
        contact: parsed.contact || null,
        locale: parsed.locale,
        app_version: parsed.appVersion || null,
      }),
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: "Database temporarily unavailable",
          githubIssueUrl,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      mode: "supabase",
      githubIssueUrl,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Network failure forwarding feedback",
        githubIssueUrl,
      },
      { status: 502 }
    );
  }
}
