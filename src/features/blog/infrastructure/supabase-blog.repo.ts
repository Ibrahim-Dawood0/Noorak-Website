import { revalidatePath } from "next/cache";
import { STARTER_BLOG_POSTS } from "@/data/blog-seeds";
import type { BlogPostItem } from "@/shared/domain/entities";
import {
  createSupabasePublicClient,
  createSupabaseServiceClient,
} from "@/shared/infra/supabase/server";
import {
  PublishedPostsPort,
  resolvePublishedBlogPostsUseCase,
} from "../application/get-published-posts";

export { normalizeBlogFaqList, normalizeBlogPostRow } from "../domain/blog-rules";

function createSupabasePublishedPostsPort(): PublishedPostsPort | null {
  const supabase = createSupabasePublicClient();
  if (!supabase) return null;

  return {
    async fetchPublishedRows() {
      const res = await supabase
        .from("blog_posts")
        .select("*")
        .eq("status", "published")
        .order("is_featured", { ascending: false })
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(100);
      return {
        data: (res.data as Record<string, unknown>[] | null) ?? null,
        error: Boolean(res.error),
      };
    },

    async countTotalRows() {
      const service = createSupabaseServiceClient();
      if (!service) return { count: null, error: true };
      const totalRes = await service
        .from("blog_posts")
        .select("id", { count: "exact", head: true });
      return {
        count: totalRes.count ?? null,
        error: Boolean(totalRes.error),
      };
    },
  };
}

export async function getPublishedBlogPosts(): Promise<BlogPostItem[]> {
  return resolvePublishedBlogPostsUseCase({
    port: createSupabasePublishedPostsPort(),
    starterPosts: STARTER_BLOG_POSTS,
  });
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

export function revalidateBlogPaths(slug?: string) {
  revalidatePath("/ar");
  revalidatePath("/en");
  revalidatePath("/ar/blog");
  revalidatePath("/en/blog");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/admin");
  if (slug) {
    revalidatePath(`/ar/blog/${slug}`);
    revalidatePath(`/en/blog/${slug}`);
  }
}
