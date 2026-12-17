import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutPageView } from "@/features/landing/presentation/pages/AboutPageView";
import { JsonLd } from "@/shared/ui/JsonLd";
import {
  getAboutMessages,
  getCommonMessages,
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
  const [common, about] = await Promise.all([
    getCommonMessages(locale),
    getAboutMessages(locale),
  ]);

  return buildLocaleMetadata({
    locale,
    path: "/about",
    title: about.seo.title,
    description: about.seo.description,
    siteName: common.seo.siteName,
    keywords: about.seo.keywords,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const [common, about] = await Promise.all([
    getCommonMessages(locale),
    getAboutMessages(locale),
  ]);

  const jsonLd = buildSubpageJsonLd({
    locale,
    path: "/about",
    title: about.seo.title,
    description: about.seo.description,
    pageType: "AboutPage",
    homeLabel: common.nav.home,
    pageLabel: common.nav.about,
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <AboutPageView locale={locale} common={common} messages={about} />
    </>
  );
}
