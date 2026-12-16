import { STARTER_BLOG_POSTS } from "@/data/blog-seeds";
import { normalizeBlogPostRow } from "./blog-shared";
import { BlogPostItem } from "./supabase/config";
import {
  createSupabasePublicClient,
  createSupabaseServiceClient,
} from "./supabase/server";

export { normalizeBlogFaqList, normalizeBlogPostRow } from "./blog-shared";

function getStarterPostsSorted(): BlogPostItem[] {
  return [...STARTER_BLOG_POSTS].sort((a, b) => {
    if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
    return (
      Date.parse(b.published_at ?? b.created_at) -
      Date.parse(a.published_at ?? a.created_at)
    );
  });
}

/**
 * Fetches published blog posts from Supabase, falling back cleanly to the 4
 * foundational starter posts when Supabase is unconfigured, the table has not
 * been created yet, or the table currently has 0 rows.
 */
export async function getPublishedBlogPosts(): Promise<BlogPostItem[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return getStarterPostsSorted();
  }

  try {
    const res = await supabase
      .from("blog_posts")
      .select("*")
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(100);

    if (res.error) {
      return getStarterPostsSorted();
    }

    const nowMs = Date.now();
    const publishedRows = (res.data ?? [])
      .map((row) => normalizeBlogPostRow(row as Record<string, unknown>))
      .filter((post) => !post.published_at || Date.parse(post.published_at) <= nowMs);

    if (publishedRows.length > 0) {
      return publishedRows;
    }

    // Distinguish intentional "all drafts in DB" from unseeded empty/missing table
    const service = createSupabaseServiceClient();
    if (service) {
      const totalRes = await service
        .from("blog_posts")
        .select("id", { count: "exact", head: true });
      if (!totalRes.error && (totalRes.count ?? 0) > 0) {
        return [];
      }
    }

    return getStarterPostsSorted();
  } catch {
    return getStarterPostsSorted();
  }
}

export async function getPublishedBlogPostBySlug(
  slug: string
): Promise<BlogPostItem | null> {
  const normalizedSlug = slug.trim().toLowerCase();
  if (!normalizedSlug) return null;

  const posts = await getPublishedBlogPosts();
  return (
    posts.find((p) => p.slug.toLowerCase() === normalizedSlug) ?? null
  );
}
