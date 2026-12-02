import type { Metadata } from "next";
import CollectionHub from "../../components/CollectionHub";
import { cards, coverageLabel } from "../../lib/pikachu";
import { pageMetadata } from "../../lib/page-metadata";
export const metadata: Metadata = pageMetadata({ title: "Pokémon Research & Archives", description: "Explore Satoshi Finds Pokémon research: the Pikachu timeline, 1996 Pocket Monsters Carddass, Before the Booster, and the 1998 KFC promotion.", path: "/pokemon" });
export default function PokemonPage() {
  return <CollectionHub category="pokemon" name="Pokémon" subtitle="A closer look." description="Cards, promotions, forgotten details, and the evidence behind them. Choose an archive, follow a timeline, or open a report on the history of a particular find." upcoming="New Pokémon reports will appear here as they are published." features={[
    { href: "/pikachu", title: "The Pikachu archive", label: "A TIMELINE THAT KEEPS GROWING", description: "Japanese and English cards, variants, distributions, and marketing context. Flip the images and open an individual record for its history and sources.", meta: `${coverageLabel} · ${cards.length} cataloged entries`, image: "/archive/pikachu/thumbs/P006.webp", alt: "Japanese No Rarity Pikachu", width: 898, height: 1253 },
    { href: "/carddass", title: "Before the Booster", label: "1996 POCKET MONSTERS CARDDASS", description: "Part 1 and Part 2, photographed reverses, English interpretations, complete set views, and the illustrated reference book.", meta: "Bandai · Parts 1 & 2 · Japan", image: "/before-the-booster/cover.webp", alt: "Before the Booster book cover", width: 1100, height: 1556 },
    { href: "/kfc", title: "The 1998 KFC promotion", label: "CARDS, COLLECTIBLES & THE CAMPAIGN", description: "Explore the seven card designs, the promotion, and the collectibles that brought Pokémon to the dinner table.", meta: "1998 campaign · Seven card designs", image: "/archive/pikachu/thumbs/P050.webp", alt: "1998 KFC Pikachu promotional card", width: 600, height: 840 },
  ]} />;
}
