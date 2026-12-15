import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PRESETS } from "../presets";
import PhotoTool from "../PhotoTool";

export async function generateStaticParams() {
  return PRESETS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const preset = PRESETS.find((p) => p.slug === slug);
  if (!preset) return {};
  return {
    title: preset.title,
    description: preset.description,
  };
}

export default async function CountryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const preset = PRESETS.find((p) => p.slug === slug);
  if (!preset) notFound();

  return <PhotoTool initialPreset={preset} />;
}