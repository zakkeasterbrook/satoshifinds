import type { TopicTile } from "../components/BlogEditorial";
import { HUBS, hiddenHubNavHrefs, type CollectionCategory } from "./categories";
import { isDecemberInNewYork } from "./gifts.mjs";
import { cards as pikachuCards, coverageLabel } from "./pikachu";

const HUB_BLURBS: Record<CollectionCategory, string> = {
  pokemon: "Pikachu, Carddass, KFC and the history behind them.",
  "one-piece": "One Piece cards and collectible finds.",
  spongebob: "SpongeBob cards and unusual collectibles.",
  "sports-cards": "Sports-card sets, specimens and research.",
  other: "Games, toys, pop culture and whatever is next.",
};

const HUB_ORDER: CollectionCategory[] = ["pokemon", "one-piece", "spongebob", "sports-cards", "other"];

/**
 * Tiles linking to existing category hubs and archives. Hubs with no published
 * content stay hidden, the same rule the header navigation uses, and the gift
 * guide only appears during December in New York.
 */
export function getTopicTiles(options?: { now?: Date; env?: Record<string, string | undefined> }): TopicTile[] {
  const hidden = new Set(hiddenHubNavHrefs(options));
  const tiles: TopicTile[] = HUB_ORDER.map((id) => HUBS[id])
    .filter((hub) => !hidden.has(hub.path))
    .map((hub) => ({ href: hub.path, title: hub.name, blurb: HUB_BLURBS[hub.id] }));

  tiles.push({
    href: "/pikachu",
    title: "Pikachu archive",
    blurb: `${pikachuCards.length} cataloged cards, ${coverageLabel}.`,
  });
  tiles.push({ href: "/checklists", title: "Set checklists", blurb: "Track what you have and what is missing." });
  if (isDecemberInNewYork(options?.now)) {
    tiles.push({ href: "/gifts", title: "Gift guide", blurb: "Pokémon gift ideas by age and budget." });
  }
  tiles.push({ href: "/stories", title: "Research reports", blurb: "Long-form stories with sources and scans." });
  return tiles;
}
