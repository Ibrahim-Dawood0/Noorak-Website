import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrivacyPageView } from "@/features/landing/presentation/pages/PrivacyPageView";
import { JsonLd } from "@/shared/ui/JsonLd";
import {
  getCommonMessages,
  getPrivacyMessages,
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
  const [common, privacy] = await Promise.all([
    getCommonMessages(locale),
    getPrivacyMessages(locale),
  ]);

  return buildLocaleMetadata({
    locale,
    path: "/privacy",
    title: privacy.seo.title,
    description: privacy.seo.description,
    siteName: common.seo.siteName,
    keywords: privacy.seo.keywords,
  });
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const [common, privacy] = await Promise.all([
    getCommonMessages(locale),
    getPrivacyMessages(locale),
  ]);

  const jsonLd = buildSubpageJsonLd({
    locale,
    path: "/privacy",
    title: privacy.seo.title,
    description: privacy.seo.description,
    pageType: "WebPage",
    homeLabel: common.nav.home,
    pageLabel: common.nav.privacy,
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <PrivacyPageView locale={locale} common={common} messages={privacy} />
    </>
  );
}
