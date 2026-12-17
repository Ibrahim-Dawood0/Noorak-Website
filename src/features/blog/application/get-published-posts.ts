import type { BlogPostItem } from "@/shared/domain/entities";
import { normalizeBlogPostRow } from "../domain/blog-rules.ts";

export interface PublishedPostsPort {
  fetchPublishedRows(): Promise<{ data: Record<string, unknown>[] | null; error: boolean }>;
  countTotalRows(): Promise<{ count: number | null; error: boolean }>;
}

export function sortBlogPosts(posts: readonly BlogPostItem[]): BlogPostItem[] {
  return [...posts].sort((a, b) => {
    if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
    return (
      Date.parse(b.published_at ?? b.created_at) -
      Date.parse(a.published_at ?? a.created_at)
    );
  });
}

/**
 * Resolves published blog posts with graceful fallback to foundational starter
 * posts when the database is unconfigured, unseeded, or unreachable, while
 * returning `[]` when rows exist but are intentionally all drafts.
 */
export async function resolvePublishedBlogPostsUseCase(params: {
  port: PublishedPostsPort | null;
  starterPosts: readonly BlogPostItem[];
  nowMs?: number;
}): Promise<BlogPostItem[]> {
  if (!params.port) {
    return sortBlogPosts(params.starterPosts);
  }

  try {
    const res = await params.port.fetchPublishedRows();
    if (res.error) {
      return sortBlogPosts(params.starterPosts);
    }

    const nowMs = params.nowMs ?? Date.now();
    const publishedRows = (res.data ?? [])
      .map((row) => normalizeBlogPostRow(row))
      .filter(
        (post) => !post.published_at || Date.parse(post.published_at) <= nowMs
      );

    if (publishedRows.length > 0) {
      return publishedRows;
    }

    const totalRes = await params.port.countTotalRows();
    if (!totalRes.error && (totalRes.count ?? 0) > 0) {
      return [];
    }

    return sortBlogPosts(params.starterPosts);
  } catch {
    return sortBlogPosts(params.starterPosts);
  }
}
