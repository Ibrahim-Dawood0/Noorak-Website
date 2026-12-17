import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { resolveSmartDownloadUseCase } from "@/features/downloads/application/resolve-smart-download";
import { createSupabaseDownloadsRepository } from "@/features/downloads/infrastructure/supabase-downloads.repo";
import {
  getGitHubReleasesAggregate,
  getLatestReleaseInfo,
} from "@/lib/github-release";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;

  const result = await resolveSmartDownloadUseCase({
    input: {
      source: searchParams.get("source"),
      locale: searchParams.get("locale"),
      platform: searchParams.get("platform"),
      version: searchParams.get("version"),
      target: searchParams.get("target"),
      arch: searchParams.get("arch"),
    },
    headers: req.headers,
    githubOwner: siteConfig.githubOwner,
    githubRepo: siteConfig.githubRepo,
    getLatestRelease: getLatestReleaseInfo,
    getReleasesAggregate: getGitHubReleasesAggregate,
    repo: createSupabaseDownloadsRepository(),
  });

  if (result.recorded) {
    revalidatePath("/");
    revalidatePath("/ar");
    revalidatePath("/en");
    revalidatePath("/admin");
  }

  const res = NextResponse.redirect(result.targetUrl, { status: 302 });
  res.headers.set("Cache-Control", "no-store, max-age=0");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}
