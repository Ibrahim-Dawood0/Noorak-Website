import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePageView } from "@/features/landing/presentation/pages/GuidePageView";
import { JsonLd } from "@/shared/ui/JsonLd";
import {
  getCommonMessages,
  getGuideMessages,
  isValidLocale,
} from "@/lib/i18n";
import { buildLocaleMetadata, buildSubpageJsonLd } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const [common, guide] = await Promise.all([
    getCommonMessages(locale),
    getGuideMessages(locale),
  ]);

  return buildLocaleMetadata({
    locale,
    path: "/guide",
    title: guide.seo.title,
    description: guide.seo.description,
    siteName: common.seo.siteName,
    keywords: guide.seo.keywords,
    ogType: "article",
  });
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const [common, guide] = await Promise.all([
    getCommonMessages(locale),
    getGuideMessages(locale),
  ]);

  const jsonLd = buildSubpageJsonLd({
    locale,
    path: "/guide",
    title: guide.seo.title,
    description: guide.seo.description,
    pageType: "TechArticle",
    homeLabel: common.nav.home,
    pageLabel: common.nav.guide,
    howTo: {
      name: guide.title,
      description: guide.subtitle,
      steps: [
        ...guide.checklistSection.items.map((item) => ({
          name: item.title,
          text: item.desc,
        })),
        ...guide.brandsSection.brands.slice(0, 4).map((brand) => ({
          name: `${brand.brand} (${brand.osName})`,
          text: brand.steps.join(" "),
        })),
      ],
    },
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <GuidePageView locale={locale} common={common} messages={guide} />
    </>
  );
}
