import { notFound } from "next/navigation";

import { getProject, projectAssetUrl } from "../../../../../lib/projects";
import { ogContentType, ogImageResponse, ogSize } from "../../../../../lib/og-image";

export const alt = "Documented object from Satoshi Finds research";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";

export default async function Image({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const project = getProject(slug);
  const card = project?.cards.find((item) => item.id === id);
  if (!project || !card) notFound();
  return ogImageResponse({
    title: card.title,
    label: project.title,
    description: card.note || project.excerpt,
    image: card.front ? projectAssetUrl(project.slug, card.front) : undefined,
    rotation: card.frontRotation,
  });
}
