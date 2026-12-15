import type { MetadataRoute } from "next";
import { PRESETS } from "./presets";

const BASE_URL = "https://visa-photo-maker-hazel.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const countryPages = PRESETS.map((preset) => ({
    url: `${BASE_URL}/${preset.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...countryPages,
  ];
}