import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogIndexView } from "@/features/blog/presentation/BlogIndexView";
import { JsonLd } from "@/shared/ui/JsonLd";
import { getPublishedBlogPosts } from "@/features/blog/infrastructure/supabase-blog.repo";
import { pickLocalizedPost } from "@/features/blog/domain/blog-rules";
import {
  getBlogMessages,
  getCommonMessages,
  isValidLocale,
} from "@/lib/i18n";
import { buildLocaleMetadata, buildSubpageJsonLd } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const [common, blog] = await Promise.all([
    getCommonMessages(locale),
    getBlogMessages(locale),
  ]);

  return buildLocaleMetadata({
    locale,
    path: "/blog",
    title: blog.seo.title,
    description: blog.seo.description,
    siteName: common.seo.siteName,
    keywords: blog.seo.keywords,
  });
}

export default async function BlogIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const [common, blog, posts] = await Promise.all([
    getCommonMessages(locale),
    getBlogMessages(locale),
    getPublishedBlogPosts(),
  ]);

  const jsonLd = buildSubpageJsonLd({
    locale,
    path: "/blog",
    title: blog.seo.title,
    description: blog.seo.description,
    pageType: "CollectionPage",
    homeLabel: common.nav.home,
    pageLabel: common.nav.blog,
    itemList: posts.map((post) => {
      const view = pickLocalizedPost(post, locale);
      return { name: view.title, description: view.excerpt };
    }),
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <BlogIndexView
        locale={locale}
        common={common}
        messages={blog}
        posts={posts}
      />
    </>
  );
}
