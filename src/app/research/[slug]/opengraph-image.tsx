import { notFound } from "next/navigation";

import { getProject, projectAssetUrl } from "../../../lib/projects";
import { ogContentType, ogImageResponse, ogSize } from "../../../lib/og-image";

export const alt = "Research report from Satoshi Finds";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const cover = project.cover || project.cards[0]?.front;
  return ogImageResponse({
    title: project.title,
    label: `${project.category} / ${project.kind}`,
    description: project.excerpt,
    image: cover ? projectAssetUrl(project.slug, cover) : undefined,
  });
}
