import type { MetadataRoute } from "next";
import { PRESETS } from "./presets";
import { REGIONAL_PRESETS, getHreflangAlternates } from "./regionalPresets";

const SITE_URL = "https://www.cropmyid.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const english: MetadataRoute.Sitemap = PRESETS.map((preset) => ({
    url: `${SITE_URL}/${preset.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: preset.category === "global-visa" ? 0.9 : 0.8,
  }));

  const regional: MetadataRoute.Sitemap = REGIONAL_PRESETS.map((preset) => ({
    url: `${SITE_URL}/${preset.lang}/${preset.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.7,
    alternates: {
      languages: getHreflangAlternates(preset.hreflangGroup, SITE_URL),
    },
  }));

  return [
    { url: SITE_URL, lastModified, changeFrequency: "weekly", priority: 1 },
    ...english,
    ...regional,
  ];
}