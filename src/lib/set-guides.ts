import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

import {
  CARD_IMAGE_CREDIT,
  chasePosition,
  formatPriceDate,
  formatUsd,
  priceAttribution,
  printedNumber,
  setGuideBuyLinks,
  setGuidePageSlug,
  tcgplayerProductIdForCard,
} from "./set-guide-links.mjs";

export { CARD_IMAGE_CREDIT, formatPriceDate, formatUsd, priceAttribution, printedNumber, setGuidePageSlug };

export const SET_REVALIDATE_SECONDS = 86_400;

export type SetCardPrice = {
  market: number;
  variant?: string | null;
  source: string;
  date?: string | null;
};

export type SetCard = {
  id: string;
  number: string;
  name: string;
  rarity: string | null;
  supertype: string | null;
  artist: string | null;
  image: { small: string; large: string } | null;
  tcgplayerProductId: number | string | null;
  price: SetCardPrice | null;
};

export type SealedProduct = {
  productId: number;
  name: string;
  market: number | null;
};

export type SetEditorial = {
  setId: string;
  title: string;
  seoTitle: string;
  description: string;
  intro: string;
  chase: string;
  sealedVerdict: string;
  sources: string;
};

export type SetGuide = {
  setId: string;
  slug: string;
  name: string;
  series: string;
  ptcgoCode: string | null;
  releaseDate: string | null;
  printedTotal: number | null;
  total: number | null;
  images: { symbol?: string; logo?: string } | null;
  tcgcsvGroupId: number;
  sources: {
    cards: string;
    prices: string | null;
    tcgcsvUpdated: string | null;
    generatedAt: string;
  };
  sealed: {
    etb: SealedProduct | null;
    boosterBox: SealedProduct | null;
    boosterBundle: SealedProduct | null;
    source: string;
    date: string | null;
  } | null;
  cards: SetCard[];
  editorial: SetEditorial | null;
};

const DATA_DIR = path.join(process.cwd(), "src/data/sets");
const CONTENT_DIR = path.join(process.cwd(), "content/sets");

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

function sectionMap(content: string) {
  const sections: Record<string, string> = {};
  const parts = String(content || "").split(/^##\s+/m);
  for (const part of parts.slice(1)) {
    const newline = part.indexOf("\n");
    const title = (newline === -1 ? part : part.slice(0, newline)).trim().toLowerCase();
    const body = (newline === -1 ? "" : part.slice(newline + 1)).trim();
    if (title) sections[title] = body;
  }
  return sections;
}

function loadEditorial(setId: string): SetEditorial | null {
  const file = path.join(CONTENT_DIR, `${setId}.md`);
  if (!fs.existsSync(file)) return null;
  const parsed = matter(fs.readFileSync(file, "utf8"));
  const data = parsed.data as Record<string, unknown>;
  const sections = sectionMap(parsed.content);
  return {
    setId: String(data.setId || setId),
    title: String(data.title || "").trim(),
    seoTitle: String(data.seoTitle || "").trim(),
    description: String(data.description || "").trim(),
    intro: sections.intro || "",
    chase: sections["chase cards"] || "",
    sealedVerdict: sections["etb and booster box verdict"] || "",
    sources: sections.sources || "",
  };
}

function loadSet(setId: string): SetGuide | null {
  const file = path.join(DATA_DIR, `${setId}.json`);
  if (!fs.existsSync(file)) return null;
  const data = readJson<SetGuide>(file);
  return { ...data, editorial: loadEditorial(data.setId || setId) };
}

export function getSetGuides(): SetGuide[] {
  const index = readJson<{ sets: string[] }>(path.join(DATA_DIR, "index.json"));
  return (index.sets || [])
    .map(loadSet)
    .filter((set): set is SetGuide => Boolean(set))
    .sort(
      (a, b) =>
        String(b.releaseDate || "").localeCompare(String(a.releaseDate || "")) ||
        a.name.localeCompare(b.name),
    );
}

export function getSetBySlug(slug: string): SetGuide | null {
  return getSetGuides().find((set) => set.slug === slug) || null;
}

export function displaySetName(set: Pick<SetGuide, "name" | "slug">) {
  return set.slug === "151" || set.name === "151" ? "Pokemon 151" : set.name;
}

export function cardCountLabel(set: Pick<SetGuide, "printedTotal" | "total" | "cards">) {
  if (set.printedTotal && set.total) return `${set.printedTotal}/${set.total}`;
  return String(set.cards.length);
}

export function chaseCards(set: SetGuide, count = 3): SetCard[] {
  return [...set.cards]
    .filter((card) => typeof card.price?.market === "number")
    .sort((a, b) => (b.price?.market || 0) - (a.price?.market || 0))
    .slice(0, count);
}

export function sealedPrice(set: SetGuide, product: SealedProduct | null | undefined): SetCardPrice | null {
  if (!product || product.market == null || !set.sealed) return null;
  return { market: product.market, source: set.sealed.source, date: set.sealed.date };
}

/** Document title without the site suffix; pageMetadata adds " | Satoshi Finds". */
export function setGuideTitle(set: SetGuide, year = new Date().getFullYear()) {
  const editorial = set.editorial?.seoTitle || set.editorial?.title;
  if (editorial) return editorial.replace(/\s*\|\s*Satoshi Finds\s*$/i, "").trim();
  const name = displaySetName(set);
  const preferred = `${name} Card List & Prices ${year}`;
  if (`${preferred} | Satoshi Finds`.length <= 60) return preferred;
  return `${name} Card List ${year}`;
}

export function setGuideHeading(set: SetGuide) {
  if (set.slug === "151") return "Pokemon 151 card list, chase cards, and ETB prices";
  if (set.slug === "scarlet-violet") return "Scarlet & Violet base set card list, chase cards, and prices";
  return `${set.name} card list, chase cards, and prices`;
}

function clampMeta(text: string, max = 155) {
  const trimmed = text.replace(/\s+/g, " ").trim();
  if (trimmed.length <= max) return trimmed;
  const short = trimmed.slice(0, max - 1);
  const cut = short.lastIndexOf(" ");
  return `${(cut > 80 ? short.slice(0, cut) : short).trim()}…`;
}

export function setGuideDescription(set: SetGuide) {
  if (set.editorial?.description) return clampMeta(set.editorial.description);
  const counts = `${cardCountLabel(set)} cards`;
  const chase = chaseCards(set)[0];
  const etb = sealedPrice(set, set.sealed?.etb);
  const box = sealedPrice(set, set.sealed?.boosterBox);
  const bundle = sealedPrice(set, set.sealed?.boosterBundle);
  const price = etb || box || bundle;
  const top = chase ? `Top chase: ${chase.name} ${printedNumber(chase.number, set.printedTotal)}.` : "";
  const date = formatPriceDate(price?.date) || "";
  const sourceDate = date ? `TCGplayer market via tcgcsv.com, ${date}` : "TCGplayer market via tcgcsv.com";
  if (etb) return clampMeta(`${set.name} (${counts}): ${sourceDate} ETB ${formatUsd(etb.market)}. ${top} Full checklist.`);
  if (box) return clampMeta(`${set.name} (${counts}): ${sourceDate} booster box ${formatUsd(box.market)}. ${top} Full checklist.`);
  if (bundle) return clampMeta(`${set.name} (${counts}): ${sourceDate} booster bundle ${formatUsd(bundle.market)}. ${top} Full checklist.`);
  const year = set.releaseDate?.slice(0, 4);
  return clampMeta(`${set.name} English checklist (${counts}${year ? `, released ${year}` : ""}). Chase cards and dated prices added as they are verified.`);
}

export function setGuideKicker(set: SetGuide) {
  const bits = [
    set.releaseDate ? `English release ${set.releaseDate}` : null,
    `${cardCountLabel(set)} cards`,
    set.sealed?.date || set.sources.tcgcsvUpdated
      ? `prices as of ${formatPriceDate(set.sealed?.date || set.sources.tcgcsvUpdated)}`
      : null,
  ].filter(Boolean);
  return bits.join(" · ");
}

export function affiliateCounts(guides: SetGuide[] = getSetGuides()) {
  let exact = 0;
  let fallback = 0;
  for (const set of guides) {
    const sealed = [set.sealed?.etb, set.sealed?.boosterBox, set.sealed?.boosterBundle].filter(Boolean) as SealedProduct[];
    for (const product of sealed) {
      if (product.productId) exact += 1;
      else fallback += 1;
    }
    for (const card of set.cards) {
      if (tcgplayerProductIdForCard(card)) exact += 1;
      else fallback += 1;
    }
  }
  return { exact, fallback, total: exact + fallback };
}

export function setBuyLinks(set: SetGuide) {
  const slug = set.slug;
  const setName = set.name;
  const printedTotal = set.printedTotal;
  const chases = chaseCards(set).map((card, index) => ({
    card,
    links: setGuideBuyLinks({
      kind: "card",
      item: card,
      setName,
      printedTotal,
      slug,
      position: chasePosition(index),
    }),
  }));
  const sealed = [
    set.sealed?.etb
      ? {
          key: "etb" as const,
          heading: "Elite Trainer Box",
          product: set.sealed.etb,
          price: sealedPrice(set, set.sealed.etb),
          links: setGuideBuyLinks({
            kind: "etb",
            item: set.sealed.etb,
            setName,
            printedTotal,
            slug,
            position: "sealed-etb",
          }),
        }
      : null,
    set.sealed?.boosterBox
      ? {
          key: "box" as const,
          heading: "Booster box",
          product: set.sealed.boosterBox,
          price: sealedPrice(set, set.sealed.boosterBox),
          links: setGuideBuyLinks({
            kind: "box",
            item: set.sealed.boosterBox,
            setName,
            printedTotal,
            slug,
            position: "sealed-box",
          }),
        }
      : null,
    !set.sealed?.boosterBox && set.sealed?.boosterBundle
      ? {
          key: "bundle" as const,
          heading: "Booster bundle",
          product: set.sealed.boosterBundle,
          price: sealedPrice(set, set.sealed.boosterBundle),
          links: setGuideBuyLinks({
            kind: "bundle",
            item: set.sealed.boosterBundle,
            setName,
            printedTotal,
            slug,
            position: "sealed-box",
          }),
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item != null);
  return { chases, sealed };
}
