import { notFound } from "next/navigation";

import cards from "../../../data/carddass/catalog.json";
import specials from "../../../data/carddass/specials.json";
import { ogContentType, ogImageResponse, ogSize } from "../../../lib/og-image";

const catalog = [...cards, ...specials];
const find = (id: string) => catalog.find((card) => card.id === id);

export const alt = "1996 Pocket Monsters Carddass card from Satoshi Finds";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const card = find((await params).id);
  if (!card) notFound();
  const image = "prism" in card ? `/archive/carddass/fronts/${card.id}-green.png` : card.front;
  return ogImageResponse({
    title: card.title,
    label: `1996 Pocket Monsters Carddass · Part ${card.part}`,
    description:
      "prism" in card
        ? `No. ${card.id} · ${card.prism ? "Prism sticker" : "Regular card"}${card.itoh ? " · Itoh reverse" : ""}`
        : "Single-version special card",
    image,
  });
}
