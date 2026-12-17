import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getPublishedBlogPosts } from "@/features/blog/infrastructure/supabase-blog.repo";
import { buildLocalizedPath, SUPPORTED_LOCALES } from "@/lib/i18n";

export const revalidate = 60;

const PUBLIC_ROUTES = [
  "/",
  "/features",
  "/blog",
  "/prayer-times-adhan",
  "/hadith-prophetic-sunnah",
  "/quran-islamic-tools",
  "/guide",
  "/about",
  "/privacy",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.siteUrl;
  const lastModified = new Date(siteConfig.contentLastUpdatedIso);
  const posts = await getPublishedBlogPosts();

  const staticEntries: MetadataRoute.Sitemap = SUPPORTED_LOCALES.flatMap(
    (locale) =>
      PUBLIC_ROUTES.map((route) => {
        const path = buildLocalizedPath(locale, route);
        const arPath = buildLocalizedPath("ar", route);
        const enPath = buildLocalizedPath("en", route);
        const isTopicOrCore =
          route === "/features" ||
          route === "/blog" ||
          route === "/guide" ||
          route === "/prayer-times-adhan" ||
          route === "/hadith-prophetic-sunnah" ||
          route === "/quran-islamic-tools";

        return {
          url: `${baseUrl}${path}`,
          lastModified,
          changeFrequency:
            route === "/" || isTopicOrCore ? "weekly" : "monthly",
          priority: route === "/" ? 1 : isTopicOrCore ? 0.9 : 0.7,
          alternates: {
            languages: {
              ar: `${baseUrl}${arPath}`,
              en: `${baseUrl}${enPath}`,
              "x-default": `${baseUrl}${arPath}`,
            },
          },
        };
      })
  );

  const blogEntries: MetadataRoute.Sitemap = SUPPORTED_LOCALES.flatMap(
    (locale) =>
      posts.map((post) => {
        const route = `/blog/${post.slug}`;
        const path = buildLocalizedPath(locale, route);
        const arPath = buildLocalizedPath("ar", route);
        const enPath = buildLocalizedPath("en", route);

        return {
          url: `${baseUrl}${path}`,
          lastModified: new Date(
            post.updated_at || post.published_at || siteConfig.contentLastUpdatedIso
          ),
          changeFrequency: "monthly",
          priority: 0.85,
          alternates: {
            languages: {
              ar: `${baseUrl}${arPath}`,
              en: `${baseUrl}${enPath}`,
              "x-default": `${baseUrl}${arPath}`,
            },
          },
        };
      })
  );

  return [...staticEntries, ...blogEntries];
}
