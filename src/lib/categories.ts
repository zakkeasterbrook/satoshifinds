import type { Metadata } from "next";

import carddass from "../data/carddass/catalog.json";
import specials from "../data/carddass/specials.json";
import { blogBelongsToHub, labelsBelongToHub } from "./categories-core.mjs";
import { getVisibleBlogPosts, type BlogPost } from "./blog";
import { getProjects, projectAssetUrl, type ResearchProject } from "./projects";
import { pageMetadata } from "./page-metadata";
import { isIndexableCount } from "./record-seo.mjs";
import { cards as pikachuCards, marketing } from "./pikachu";
import { getReports, reportMetas, type Report, type ReportMeta } from "./reports";

export type CollectionCategory = "pokemon" | "one-piece" | "spongebob" | "sports-cards" | "other";
export {
  HUB_ALIASES,
  HUB_CATEGORY_LABELS,
  HUB_IDS,
  NAMED_HUB_IDS,
  allowedCategoryHint,
  blogBelongsToHub,
  labelsBelongToHub,
  matchesAlias,
  normalize,
  parseBlogCategory,
  resolveHubCategory,
} from "./categories-core.mjs";

export type HubCard = {
  id: string;
  title: string;
  href: string;
  collection: string;
  subtitle: string;
  image?: string;
};

export type HubDefinition = {
  id: CollectionCategory;
  path: string;
  name: string;
  subtitle: string;
  description: string;
  upcoming: string;
  metaTitle: string;
  metaDescription: string;
};

export const HUBS: Record<CollectionCategory, HubDefinition> = {
  pokemon: {
    id: "pokemon",
    path: "/pokemon",
    name: "Pokémon",
    subtitle: "A closer look.",
    description: "Cards, promotions, forgotten details, and the evidence behind them. Choose an archive, follow a timeline, or open a report on the history of a particular find.",
    upcoming: "New Pokémon reports will appear here as they are published.",
    metaTitle: "Pokémon Research & Archives",
    metaDescription: "Explore Satoshi Finds Pokémon research: the Pikachu timeline, 1996 Pocket Monsters Carddass, Before the Booster, and the 1998 KFC promotion.",
  },
  "one-piece": {
    id: "one-piece",
    path: "/one-piece",
    name: "One Piece",
    subtitle: "Follow the story.",
    description: "Explore the 1999 Bandai Carddass Hyper Battle vending set and early promos. Open a card record to compare the photographed details, then follow the sources behind its release.",
    upcoming: "One Piece reports are coming to Satoshi Finds. Published research will appear here, with a dedicated page for each documented story.",
    metaTitle: "One Piece Collectible Research",
    metaDescription: "Explore 1999 Bandai One Piece Carddass Hyper Battle, 52 documented card records, the illustrated research book and modern One Piece gift guides.",
  },
  spongebob: {
    id: "spongebob",
    path: "/spongebob",
    name: "SpongeBob",
    subtitle: "Look a little closer.",
    description: "Cards, promotional objects, unexpected finds, and the details worth documenting. A dedicated place for SpongeBob collectible research.",
    upcoming: "SpongeBob reports are coming to Satoshi Finds. This collection will grow with documented specimens, source material, and detailed reports.",
    metaTitle: "SpongeBob Collectible Research",
    metaDescription: "SpongeBob cards, unusual collectibles, and research reports from Satoshi Finds. A growing home for documented discoveries.",
  },
  "sports-cards": {
    id: "sports-cards",
    path: "/sports-cards",
    name: "Sports Cards",
    subtitle: "The next chapter.",
    description: "A home for sports-card research: sets, specimens, and the evidence behind them. Each documented find will have room for its images, sources, and history.",
    upcoming: "Sports-card coverage is coming to Satoshi Finds. Published research, stories, cards, and guides will appear here as they are documented.",
    metaTitle: "Sports Card Research",
    metaDescription: "Sports cards and the research behind them, from Satoshi Finds. Published reports, cards, and guides will appear here as coverage grows.",
  },
  other: {
    id: "other",
    path: "/other",
    name: "Other Finds",
    subtitle: "Curiosity keeps going.",
    description: "Games, toys, cards, pop culture, and whatever turns up next. Collecting doesn't stay in one category, and neither does the research.",
    upcoming: "More collections and reports are coming. Every documented find can have its own page here, with room for the images and evidence behind its story.",
    metaTitle: "Other Finds & Collectible Research",
    metaDescription: "Games, toys, pop culture collectibles, and unexpected discoveries. Explore research beyond the main collections at Satoshi Finds.",
  },
};

/** Existing live archives, shown from empty hubs so visitors have somewhere to go. */
export const EXISTING_ARCHIVES = [
  { href: "/pokemon", title: "Pokémon research" },
  { href: "/pikachu", title: "The Pikachu archive" },
  { href: "/carddass", title: "1996 Carddass & Before the Booster" },
  { href: "/research/1998-kfc-pokemon", title: "The 1998 KFC promotion" },
  { href: "/stories", title: "Stories & reports" },
  { href: "/blog", title: "The blog" },
  { href: "/collections", title: "All research collections" },
] as const;

export const HUB_CARD_PREVIEW_LIMIT = 12;


function reportLabels(report: Pick<ReportMeta, "category" | "topics">) {
  return [report.category, ...report.topics];
}

function projectLabels(project: Pick<ResearchProject, "category" | "topics">) {
  return [project.category, ...project.topics];
}

export function storiesForCategory(category: CollectionCategory): Report[] {
  return getReports().filter((report) => labelsBelongToHub(category, reportLabels(report)));
}

export function researchForCategory(category: CollectionCategory): ResearchProject[] {
  return getProjects().filter((project) => labelsBelongToHub(category, projectLabels(project)));
}

/** Combined stories and research projects, newest first. Used by social previews. */
export function reportsForCategory(category: CollectionCategory): ReportMeta[] {
  return reportMetas().filter((report) => labelsBelongToHub(category, reportLabels(report)));
}

export function blogPostsForCategory(
  category: CollectionCategory,
  options?: { now?: Date; env?: Record<string, string | undefined> },
): BlogPost[] {
  return getVisibleBlogPosts(options).filter((post) => blogBelongsToHub(category, post));
}

function pokemonArchiveCards(): HubCard[] {
  const entries: HubCard[] = [];

  for (const card of carddass) {
    entries.push({
      id: `carddass:${card.id}`,
      title: card.title,
      href: `/carddass/${encodeURIComponent(card.id)}`,
      collection: "1996 Carddass",
      subtitle: `No. ${card.id} · Part ${card.part}`,
      image: `/archive/carddass/fronts/${card.id}-green.png`,
    });
  }

  for (const card of specials) {
    entries.push({
      id: `carddass:${card.id}`,
      title: card.title,
      href: `/carddass/${encodeURIComponent(card.id)}`,
      collection: "1996 Carddass",
      subtitle: `Special · Part ${card.part}`,
      image: card.front,
    });
  }

  for (const card of [marketing, ...pikachuCards]) {
    entries.push({
      id: `pikachu:${card.id}`,
      title: card.title,
      href: `/pikachu/${encodeURIComponent(card.id)}`,
      collection: "Pikachu archive",
      subtitle: `${card.id} · ${card.year} · ${card.kind}`,
      image: card.thumbnail || card.image,
    });
  }

  return entries;
}

export function cardsForCategory(category: CollectionCategory): HubCard[] {
  const entries: HubCard[] = [];

  if (category === "pokemon") {
    entries.push(...pokemonArchiveCards());
  }

  for (const project of researchForCategory(category)) {
    for (const card of project.cards) {
      entries.push({
        id: `research:${project.slug}:${card.id}`,
        title: card.title,
        href: `/research/${encodeURIComponent(project.slug)}/cards/${encodeURIComponent(card.id)}`,
        collection: project.title,
        subtitle: [card.number && `No. ${card.number}`, project.category].filter(Boolean).join(" · "),
        image: card.front ? projectAssetUrl(project.slug, card.front) : undefined,
      });
    }
  }

  return entries;
}

export type HubContent = {
  stories: Report[];
  research: ResearchProject[];
  cards: HubCard[];
  posts: BlogPost[];
};

export function getHubContent(
  category: CollectionCategory,
  options?: { now?: Date; env?: Record<string, string | undefined> },
): HubContent {
  return {
    stories: storiesForCategory(category),
    research: researchForCategory(category),
    cards: cardsForCategory(category),
    posts: blogPostsForCategory(category, options),
  };
}

export function hubItemCount(content: HubContent): number {
  return content.stories.length + content.research.length + content.cards.length + content.posts.length;
}

export function hubHasPublishedContent(
  category: CollectionCategory,
  options?: { now?: Date; env?: Record<string, string | undefined> },
): boolean {
  return hubItemCount(getHubContent(category, options)) > 0;
}

export function hubIsIndexable(
  category: CollectionCategory,
  options?: { now?: Date; env?: Record<string, string | undefined> },
): boolean {
  return isIndexableCount(hubItemCount(getHubContent(category, options)));
}

/** Hub paths that should appear in the sitemap (hubs with at least INDEXABLE_ITEM_MINIMUM published items). */
export function indexableHubPaths(options?: { now?: Date; env?: Record<string, string | undefined> }): string[] {
  return Object.values(HUBS)
    .filter((hub) => hubIsIndexable(hub.id, options))
    .map((hub) => hub.path);
}

/** Category hub hrefs to hide from the header until they have published content. */
export function hiddenHubNavHrefs(options?: { now?: Date; env?: Record<string, string | undefined> }): string[] {
  return Object.values(HUBS)
    .filter((hub) => !hubHasPublishedContent(hub.id, options))
    .map((hub) => hub.path);
}

export function collectionHubMetadata(
  category: CollectionCategory,
  options?: { now?: Date; env?: Record<string, string | undefined> },
): Metadata {
  const hub = HUBS[category];
  const indexable = hubIsIndexable(category, options);
  return pageMetadata({
    title: hub.metaTitle,
    description: hub.metaDescription,
    path: hub.path,
    robots: indexable ? undefined : { index: false, follow: true },
  });
}
