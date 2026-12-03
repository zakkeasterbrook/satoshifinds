import type { Metadata } from "next";

import CollectionHub from "../../components/CollectionHub";
import { cards, coverageLabel } from "../../lib/pikachu";
import { collectionHubMetadata } from "../../lib/categories";
import { getVisibleBlogPost } from "../../lib/blog";

export const revalidate = 3600;

export function generateMetadata(): Metadata {
  return collectionHubMetadata("pokemon");
}

export default function PokemonPage() {
  const museum = getVisibleBlogPost("english-1st-edition-base-set");
  return (
    <CollectionHub
      category="pokemon"
      features={[
        ...(museum ? [{ href: `/blog/${museum.slug}`, title: "The first-edition Base Set museum", label: "ENGLISH POKÉMON / THE 1999 BEGINNING", description: "Explore all 102 numbered cards, compare printings in the edition lab, trace packs and distribution, and examine documented sales and the dated PSA snapshot.", meta: "102 cards · 16 holos · Sources throughout", image: museum.heroImage || "/images/blog/english-1st-edition-base-set/museum-hero.png", alt: museum.heroAlt || "Original Satoshi Finds map of the English first-edition Base Set collection", width: 1200, height: 630 }] : []),
        { href: "/pikachu", title: "The Pikachu archive", label: "A TIMELINE THAT KEEPS GROWING", description: "Japanese and English cards, variants, distributions, and marketing context. Flip the images and open an individual record for its history and sources.", meta: `${coverageLabel} · ${cards.length} cataloged entries`, image: "/archive/pikachu/thumbs/P006.webp", alt: "Japanese No Rarity Pikachu", width: 898, height: 1253 },
        { href: "/carddass", title: "Before the Booster", label: "1996 POCKET MONSTERS CARDDASS", description: "Part 1 and Part 2, photographed reverses, English interpretations, complete set views, and the illustrated reference book.", meta: "Bandai · Parts 1 & 2 · Japan", image: "/before-the-booster/cover.webp", alt: "Before the Booster book cover", width: 1100, height: 1556 },
        { href: "/research/1998-kfc-pokemon", title: "The 1998 KFC promotion", label: "CARDS, COLLECTIBLES & THE CAMPAIGN", description: "Explore the seven card designs, the promotion, and the collectibles that brought Pokémon to the dinner table.", meta: "1998 campaign · Seven card designs", image: "/archive/pikachu/thumbs/P050.webp", alt: "1998 KFC Pikachu promotional card", width: 600, height: 840 },
      ]}
    />
  );
}
