import records from "../data/pikachu/cards.json";
import supplemental from "../data/pikachu/details.json";

export type CardBack = {image:string; width:number; height:number; rotation?:number; crop?:number[]; kind:"paired" | "variant-reference" | "design-reference"; note:string; sources:string[]};
export type CardDetails = {history?:string[]; family?:string; timelineRole?:string; back?:CardBack | null};
const DETAILS = supplemental as Record<string, CardDetails>;

export type Card = {
  id: string; year: number; title: string; date: string; language: string;
  kind: string; note: string; variants: string[]; sources: string[];
  width: number; height: number; thumbnail: string; image: string; imageRotation?: number;
  tcgplayerProductId?: string;
  tcgplayerPrinting?: string;
  history?:string[]; family?:string; timelineRole?:string; back?:CardBack | null;
};

// Append verified records to cards.json. Years, counts, groups, and routes derive from it.
export const cards: Card[] = records.map(card => ({...card, ...DETAILS[card.id]})).sort((a, b) => a.year - b.year);
export const years = [...new Set(cards.map((card) => card.year))].sort((a, b) => a - b);
export const coverageLabel = years.length === 0 ? "Catalog in progress" : years.length === 1 ? String(years[0]) : `${years[0]}–${years[years.length - 1]}`;

export const marketing: Card = {
  ...DETAILS.P004,
  id: "P004", year: 1996, title: "Ivy Pikachu · marketing sample",
  date: "1996 marketing appearance · printing date unknown", language: "JP", kind: "Marketing sample",
  note: "A documented physical variant with shifted artwork, exposed leaves below the foot, and the correct Kinebuchi credit. No documented public release. The advertising appearance does not establish an earliest printing or a distribution date.",
  variants: ["Shifted illustration; visible leaves below the foot; correct Kinebuchi credit."],
  sources: ["https://www.cgcgrading.com/news/articles/ivy-pikachu-variant-guide-2rcgd5Y1tdEpv53E1FkQgu/"],
  width: 268, height: 353, thumbnail: "/archive/pikachu/thumbs/P004.webp", image: "/archive/pikachu/scans/P004.jpg",
};

export const yearNotes: Record<number, string> = {
  1996: "The beginning: licensed cards, early promotions, and the Japanese TCG.",
  1997: "New artwork, stamp rallies, prizes, and a growing world of licensed cards.",
  1998: "Vending cards, travel promotions, special distributions, KFC, and the English Demo Game.",
  1999: "English Base Set, the first movie, and an expanding international audience.",
  2000: "New sets, foil parallels, anniversary collections, and personalized awards.",
};

export function findCard(id: string) { return [marketing, ...cards].find((card) => card.id === id); }
