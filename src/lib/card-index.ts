import carddass from "../data/carddass/catalog.json";
import specials from "../data/carddass/specials.json";
import { cards as pikachuCards, marketing } from "./pikachu";
import projects from "../data/projects.generated.json";

export type CardSearchEntry = {
  id: string;
  title: string;
  href: string;
  collection: string;
  subtitle: string;
  text: string;
};

function normalize(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function entry(partial: Omit<CardSearchEntry, "text"> & { keywords?: string }): CardSearchEntry {
  const text = normalize(`${partial.title} ${partial.subtitle} ${partial.collection} ${partial.keywords ?? ""} ${partial.id}`);
  const { keywords: _keywords, ...rest } = partial;
  return { ...rest, text };
}

export function getCardSearchIndex(): CardSearchEntry[] {
  const index: CardSearchEntry[] = [];

  for (const card of carddass) {
    index.push(entry({
      id: `carddass:${card.id}`,
      title: card.title,
      href: `/carddass/${encodeURIComponent(card.id)}`,
      collection: "1996 Carddass",
      subtitle: `No. ${card.id} · Part ${card.part}`,
      keywords: `bandai pocket monsters carddass ${card.prism ? "prism" : "regular"} ${card.itoh ? "itoh" : ""}`,
    }));
  }

  for (const card of specials) {
    index.push(entry({
      id: `carddass:${card.id}`,
      title: card.title,
      href: `/carddass/${encodeURIComponent(card.id)}`,
      collection: "1996 Carddass",
      subtitle: `Special · Part ${card.part}`,
      keywords: "bandai pocket monsters carddass special title list map",
    }));
  }

  for (const card of [marketing, ...pikachuCards]) {
    index.push(entry({
      id: `pikachu:${card.id}`,
      title: card.title,
      href: `/pikachu/${encodeURIComponent(card.id)}`,
      collection: "Pikachu archive",
      subtitle: `${card.id} · ${card.year} · ${card.kind}`,
      keywords: `${card.date} ${card.language} ${card.note} ${card.variants.join(" ")} ${card.family ?? ""}`,
    }));
  }

  for (const project of projects) {
    for (const card of project.cards) {
      index.push(entry({
        id: `research:${project.slug}:${card.id}`,
        title: card.title,
        href: `/research/${encodeURIComponent(project.slug)}/cards/${encodeURIComponent(card.id)}`,
        collection: project.title,
        subtitle: [card.number && `No. ${card.number}`, project.category, ...(card.tags || [])].filter(Boolean).join(" · "),
        keywords: `${project.slug} ${card.note} ${(card.tags || []).join(" ")}`,
      }));
    }
  }

  return index;
}

const INDEX = getCardSearchIndex();

export function cardSearchCount() {
  return INDEX.length;
}

export function searchCards(query: string, limit = 12): CardSearchEntry[] {
  const terms = normalize(query).split(" ").filter(Boolean);
  if (!terms.length) return [];

  const ranked = INDEX.flatMap((card) => {
    if (!terms.every((term) => card.text.includes(term))) return [];
    const title = normalize(card.title);
    const joined = terms.join(" ");
    let score = 0;
    if (title === joined) score += 8;
    if (title.startsWith(joined)) score += 4;
    if (title.startsWith(terms[0])) score += 2;
    if (normalize(card.subtitle).includes(joined)) score += 1;
    return [{ card, score }];
  });

  ranked.sort((a, b) => b.score - a.score || a.card.title.localeCompare(b.card.title) || a.card.subtitle.localeCompare(b.card.subtitle));
  return ranked.slice(0, limit).map((item) => item.card);
}
