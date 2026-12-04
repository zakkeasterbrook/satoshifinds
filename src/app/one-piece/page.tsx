import type { Metadata } from "next";

import CollectionHub from "../../components/CollectionHub";
import { collectionHubMetadata } from "../../lib/categories";

export const revalidate = 3600;

export function generateMetadata(): Metadata {
  return collectionHubMetadata("one-piece");
}

export default function OnePiecePage() {
  return <CollectionHub category="one-piece" features={[{
    href: "/luffy-files", title: "The Luffy Files", label: "CHARACTER ARCHIVE",
    description: "Trace Monkey D. Luffy from a 1998 Japanese magazine card and 1999 Bandai giveaways to modern tournament prizes and parallel art.",
    meta: "Card files · Source-linked checklist · Specimen scan desk",
    image: "/_projects/1999-bandai-one-piece/assets/pages/023.webp", alt: "The original illustrated comparison of Luffy cards C01 and C02", width: 1500, height: 2000,
  }]} />;
}
