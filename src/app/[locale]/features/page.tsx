import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FeaturesPageView } from "@/features/landing/presentation/pages/FeaturesPageView";
import { JsonLd } from "@/shared/ui/JsonLd";
import { getLatestReleaseInfo } from "@/lib/github-release";
import {
  getCommonMessages,
  getFeaturesMessages,
  getTopicsMessages,
  isValidLocale,
} from "@/lib/i18n";
import { getLandingDynamicData } from "@/lib/landing-data";
import { buildLocaleMetadata, buildSubpageJsonLd } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const [common, features] = await Promise.all([
    getCommonMessages(locale),
    getFeaturesMessages(locale),
  ]);

  return buildLocaleMetadata({
    locale,
    path: "/features",
    title: features.seo.title,
    description: features.seo.description,
    siteName: common.seo.siteName,
    keywords: features.seo.keywords,
  });
}

export default async function FeaturesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const [common, features, topics, release, dynamicData] = await Promise.all([
    getCommonMessages(locale),
    getFeaturesMessages(locale),
    getTopicsMessages(locale),
    getLatestReleaseInfo(),
    getLandingDynamicData(),
  ]);

  const jsonLd = buildSubpageJsonLd({
    locale,
    path: "/features",
    title: features.seo.title,
    description: features.seo.description,
    pageType: "CollectionPage",
    homeLabel: common.nav.home,
    pageLabel: common.nav.features,
    itemList: features.items.map((item) => ({
      name: item.title,
      description: item.desc,
    })),
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <FeaturesPageView
        locale={locale}
        common={common}
        messages={features}
        topics={topics}
        releaseVersion={release.version}
        downloadCount={dynamicData.downloadCount}
      />
    </>
  );
}
