import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PhotoTool from "../../PhotoTool";
import {
  LANG_META,
  getHreflangAlternates,
  getRegionalPreset,
  getRegionalStaticParams,
  toPhotoPreset,
} from "../../regionalPresets";
import SetHtmlLang from "./SetHtmlLang";

const SITE_URL = "https://www.cropmyid.com";

type PageProps = {
  params: Promise<{ lang: string; slug: string }>;
};


export function generateStaticParams() {
  return getRegionalStaticParams();
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  const preset = getRegionalPreset(lang, slug);
  if (!preset) return {};

  const url = `${SITE_URL}/${preset.lang}/${preset.slug}`;
  const meta = LANG_META[preset.lang];

  return {
    title: preset.title,
    description: preset.description,
    alternates: {
      canonical: url,
      languages: getHreflangAlternates(preset.hreflangGroup, SITE_URL),
    },
    openGraph: {
      title: preset.title,
      description: preset.description,
      url,
      siteName: "CropMyID",
      locale: meta.ogLocale,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: preset.title,
      description: preset.description,
    },
    robots: { index: true, follow: true },
  };
}

export default async function RegionalToolPage({ params }: PageProps) {
  const { lang, slug } = await params;
  const preset = getRegionalPreset(lang, slug);

  if (!preset) notFound();

  const url = `${SITE_URL}/${preset.lang}/${preset.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "CropMyID", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: preset.name,
            item: url,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: preset.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
    ],
  };

  return (
    <>
      <SetHtmlLang lang={LANG_META[preset.lang].htmlLang} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PhotoTool initialPreset={toPhotoPreset(preset)} />
    </>
  );
}