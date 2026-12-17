import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogPostView } from "@/features/blog/presentation/BlogPostView";
import { JsonLd } from "@/shared/ui/JsonLd";
import { STARTER_BLOG_POSTS } from "@/data/blog-seeds";
import {
  getPublishedBlogPostBySlug,
  getPublishedBlogPosts,
} from "@/features/blog/infrastructure/supabase-blog.repo";
import { pickLocalizedPost } from "@/features/blog/domain/blog-rules";
import {
  getBlogMessages,
  getCommonMessages,
  isValidLocale,
  SUPPORTED_LOCALES,
} from "@/lib/i18n";
import { buildBlogPostJsonLd, buildLocaleMetadata } from "@/lib/seo";

export const revalidate = 60;
export const dynamicParams = true;

export function generateStaticParams() {
  return SUPPORTED_LOCALES.flatMap((locale) =>
    STARTER_BLOG_POSTS.map((post) => ({ locale, slug: post.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};

  const [common, post] = await Promise.all([
    getCommonMessages(locale),
    getPublishedBlogPostBySlug(slug),
  ]);

  if (!post) return {};

  const view = pickLocalizedPost(post, locale);
  return buildLocaleMetadata({
    locale,
    path: `/blog/${view.slug}`,
    title: view.seoTitle,
    description: view.seoDescription,
    siteName: common.seo.siteName,
    keywords: view.seoKeywords,
    ogType: "article",
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const [common, blog, post, allPosts] = await Promise.all([
    getCommonMessages(locale),
    getBlogMessages(locale),
    getPublishedBlogPostBySlug(slug),
    getPublishedBlogPosts(),
  ]);

  if (!post) {
    notFound();
  }

  const view = pickLocalizedPost(post, locale);
  const articleType =
    post.category === "adhan_reliability" || post.category === "desktop_windows"
      ? "TechArticle"
      : "Article";

  const jsonLd = buildBlogPostJsonLd({
    locale,
    slug: view.slug,
    title: view.title,
    description: view.seoDescription,
    articleType,
    homeLabel: common.nav.home,
    blogLabel: common.nav.blog,
    datePublished: view.publishedAt ?? view.updatedAt,
    dateModified: view.updatedAt,
    keywords: view.seoKeywords,
    faqItems: view.faq,
  });

  const relatedPosts = allPosts.filter((p) => p.slug !== post.slug);

  return (
    <>
      <JsonLd data={jsonLd} />
      <BlogPostView
        locale={locale}
        common={common}
        messages={blog}
        post={post}
        relatedPosts={relatedPosts}
      />
    </>
  );
}
