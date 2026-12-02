import carddass from "../data/carddass/catalog.json";
import specials from "../data/carddass/specials.json";
import { cards as pikachuCards, marketing } from "./pikachu";
import projects from "../data/projects.generated.json";
import { makeSearchEntry, type SearchEntry } from "./search-query";

export type CardSearchEntry = SearchEntry;

export function getCardSearchIndex(): SearchEntry[] {
  const index: SearchEntry[] = [];

  for (const card of carddass) {
    index.push(makeSearchEntry({
      type: "card",
      id: `carddass:${card.id}`,
      title: card.title,
      href: `/carddass/${encodeURIComponent(card.id)}`,
      subtitle: `No. ${card.id} · Part ${card.part} · 1996 Carddass`,
      q: `bandai pocket monsters carddass ${card.prism ? "prism" : ""} ${card.itoh ? "itoh" : ""}`,
    }));
  }

  for (const card of specials) {
    index.push(makeSearchEntry({
      type: "card",
      id: `carddass:${card.id}`,
      title: card.title,
      href: `/carddass/${encodeURIComponent(card.id)}`,
      subtitle: `Special · Part ${card.part} · 1996 Carddass`,
      q: "bandai pocket monsters carddass special",
    }));
  }

  for (const card of [marketing, ...pikachuCards]) {
    index.push(makeSearchEntry({
      type: "card",
      id: `pikachu:${card.id}`,
      title: card.title,
      href: `/pikachu/${encodeURIComponent(card.id)}`,
      subtitle: `${card.id} · ${card.year} · ${card.kind} · Pikachu archive`,
      q: `${card.language} ${card.family ?? ""}`,
    }));
  }

  for (const project of projects) {
    for (const card of project.cards) {
      index.push(makeSearchEntry({
        type: "card",
        id: `research:${project.slug}:${card.id}`,
        title: card.title,
        href: `/research/${encodeURIComponent(project.slug)}/cards/${encodeURIComponent(card.id)}`,
        subtitle: [card.number && `No. ${card.number}`, project.category, project.title].filter(Boolean).join(" · "),
        q: `${project.slug} ${(card.tags || []).join(" ")}`,
      }));
    }
  }

  return index;
}
