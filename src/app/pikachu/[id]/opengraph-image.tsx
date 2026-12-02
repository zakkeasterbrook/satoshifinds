import { notFound } from "next/navigation";

import { findCard } from "../../../lib/pikachu";
import { ogContentType, ogImageResponse, ogSize } from "../../../lib/og-image";

export const alt = "Pikachu archive specimen from Satoshi Finds";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const card = findCard((await params).id);
  if (!card) notFound();
  return ogImageResponse({
    title: card.title,
    label: `The Pikachu Archive · ${card.kind} · ${card.year}`,
    description: `${card.date}. ${card.note}`,
    image: card.image,
    rotation: card.imageRotation,
  });
}
