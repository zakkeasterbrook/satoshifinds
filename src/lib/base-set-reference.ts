import reference from "../../public/data/base-set/english-first-edition.json";
import fieldGuide from "../../data/base-set/collector-field-guide.json";
import productAnatomy from "../../data/base-set/product-anatomy.json";
import visualGuide from "../../data/base-set/card-visual-guide.json";
import wrapperGuide from "../../data/base-set/wrapper-guide.json";
import releaseStory from "../../data/base-set/release-story.json";
import sealedGuide from "../../data/base-set/sealed-guide.json";
import { publisherOrganization } from "./structured-data";
import { siteOrigin } from "./site";

export const BASE_SET_SLUG = "english-1st-edition-base-set";
export const BASE_SET_REFERENCE_PATH = "/data/base-set/english-first-edition.json";
export const BASE_SET_REFERENCE_MARKDOWN_PATH = "/data/base-set/english-first-edition.md";

function museumUrl() {
  return new URL(`/blog/${BASE_SET_SLUG}`, siteOrigin()).href;
}

/** Only sources present in the article or its visible field notes become citations. */
export function baseSetArticleExtensions(content: string): Record<string, unknown> {
  const sourceHosts = new Set([
    "web.archive.org", "corporate.pokemon.com", "corporate.pokemon.co.jp", "www.pokemon.com", "support.pokemon.com", "www.pokemon-card.com",
    "www.psacard.com", "www.cgcgrading.com", "www.cgccards.com", "www.ha.com", "comics.ha.com",
    "www.fanaticscollect.com", "api.tcgdex.net", "github.com", "www.loc.gov",
  ]);
  const citations = new Set<string>();
  for (const match of content.matchAll(/\]\((https?:\/\/[^\s)]+)/g)) {
    try {
      const url = new URL(match[1]);
      if (sourceHosts.has(url.hostname)) citations.add(url.href);
    } catch {
      // A malformed editorial link must not enter otherwise valid JSON-LD.
    }
  }
  for (const note of [fieldGuide.sidebar, ...fieldGuide.sections]) {
    for (const source of note.sources) citations.add(source.url);
  }
  for (const source of productAnatomy.sources) citations.add(source.url);
  for (const source of [...releaseStory.sources, ...sealedGuide.sources]) citations.add(source.url);
  for (const source of [...visualGuide.sourceUrls, ...wrapperGuide.sourceUrls, ...reference.cardBack.sourceUrls]) citations.add(source);
  return {
    "@id": `${museumUrl()}#article`,
    author: publisherOrganization(),
    isAccessibleForFree: true,
    about: { "@type": "Thing", name: "English 1999 Pokémon Base Set, 1st Edition" },
    citation: [...citations],
    hasPart: { "@id": `${museumUrl()}#reference-data` },
  };
}

/** Editorial Dataset + ItemList. Historical results never become Product offers. */
export function baseSetReferenceJsonLd(): Record<string, unknown> {
  const url = museumUrl();
  const datasetId = `${url}#reference-data`;
  const checklistId = `${url}#numbered-card-reference`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Dataset",
        "@id": datasetId,
        name: reference.title,
        description: "A sourced reference to all 102 numbered English 1999 Base Set first-edition cards, historical card mechanics, the card back, seven card types, the retail launch, starter and theme decks, wrapper artworks, printing distinctions, seals, crimps, individual pack-weight observations, booster composition, approximate holo distribution, dated 16-holo PSA population observations and historical sales. Display colors are illustrative. Pack weights are individual observations, not universal holo thresholds. Historical records are not live inventory, current offers or appraisals.",
        url: `${url}#sources-method-and-the-questions-still-open`,
        identifier: new URL(BASE_SET_REFERENCE_PATH, siteOrigin()).href,
        version: reference.asOf,
        dateModified: reference.asOf,
        inLanguage: "en",
        creator: publisherOrganization(),
        publisher: publisherOrganization(),
        isAccessibleForFree: true,
        keywords: ["Pokémon", "English Base Set", "1st Edition", "1999", "card checklist", "PSA population snapshots", "historical auction results"],
        variableMeasured: ["Card number", "Card name", "Printing", "Rarity", "Illustrator", "Packs per booster display", "Cards per booster pack", "Approximate historical holo frequency", "Dated individual pack measurement", "Dated grading population", "Historical published sale result"],
        isBasedOn: reference.sourceUrls,
        mainEntity: { "@id": checklistId },
        isPartOf: { "@id": `${url}#article` },
        conditionsOfAccess: "Public reference. Third-party artwork and photographs retain their own rights and credits; no blanket image reuse license is granted.",
        distribution: [
          {
            "@type": "DataDownload",
            name: "English first-edition Base Set reference — JSON",
            encodingFormat: "application/json",
            contentUrl: new URL(BASE_SET_REFERENCE_PATH, siteOrigin()).href,
          },
          {
            "@type": "DataDownload",
            name: "English first-edition Base Set reference — Markdown",
            encodingFormat: "text/markdown",
            contentUrl: new URL(BASE_SET_REFERENCE_MARKDOWN_PATH, siteOrigin()).href,
          },
          {
            "@type": "DataDownload",
            name: "Complete 102-card checklist — CSV",
            encodingFormat: "text/csv",
            contentUrl: new URL("/downloads/base-set/complete-102-checklist.csv", siteOrigin()).href,
          },
        ],
      },
      {
        "@type": "ItemList",
        "@id": checklistId,
        name: "English first-edition Base Set: all 102 numbered cards",
        description: "Checklist order, not a ranking of rarity or value. Card #58 has two Pikachu cheek variants; the relevant #8 Machamp printing is shadowless.",
        numberOfItems: reference.cards.length,
        itemListOrder: "https://schema.org/ItemListOrderAscending",
        itemListElement: reference.cards.map((card) => {
          const cardUrl = `${url}#base-set-card-${String(card.number).padStart(3, "0")}`;
          return {
            "@type": "ListItem",
            position: card.number,
            name: `${card.name} ${card.printedNumber}`,
            url: cardUrl,
            item: {
              "@type": "CreativeWork",
              "@id": cardUrl,
              name: `${card.name} ${card.printedNumber} — ${card.printing}`,
              identifier: card.id,
              url: cardUrl,
              inLanguage: "en",
              genre: "Collectible trading card",
              description: [`${card.rarity}.`, card.illustrator ? `Illustrated by ${card.illustrator}.` : "", card.note].filter(Boolean).join(" "),
            },
          };
        }),
      },
    ],
  };
}
