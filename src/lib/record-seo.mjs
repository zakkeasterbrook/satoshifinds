/**
 * Record and landing-page SEO helpers shared by App Router pages and tests.
 *
 * Document titles stay at or under TITLE_MAX characters, including the
 * " | Satoshi Finds" suffix, by shortening the page label or dropping the
 * suffix when there is no other way to fit.
 *
 * Meta descriptions are built from record data, kept unique, and clamped to
 * DESCRIPTION_MIN–DESCRIPTION_MAX characters.
 *
 * INDEXABLE_ITEM_MINIMUM is the default number of published items a thin
 * landing page (/blog and empty collection hubs) must have before it is
 * indexed and listed in the sitemap. INDEXABLE_ITEM_MINIMUM_BY_ROUTE
 * overrides that default for specific paths: /gifts is a curated landing
 * page, so it becomes indexable at 2 published gift guides. Every other
 * route stays at 3. Counts are computed at render time so noindex lifts
 * automatically once a route reaches its minimum.
 */

export const TITLE_SUFFIX = " | Satoshi Finds";
export const TITLE_MAX = 60;
export const DESCRIPTION_MIN = 70;
export const DESCRIPTION_MAX = 160;

/** Default minimum published items before a thin landing page is indexed. */
export const INDEXABLE_ITEM_MINIMUM = 3;

/**
 * Per-route overrides of INDEXABLE_ITEM_MINIMUM.
 * /gifts is a curated seasonal landing page, so a lower threshold is enough.
 * Unlisted routes, including /blog and collection hubs, stay at the default of 3.
 */
export const INDEXABLE_ITEM_MINIMUM_BY_ROUTE = {
  "/gifts": 2,
};

/** Indexable minimum for a path, falling back to INDEXABLE_ITEM_MINIMUM. */
export function indexableItemMinimum(path) {
  if (path && Object.prototype.hasOwnProperty.call(INDEXABLE_ITEM_MINIMUM_BY_ROUTE, path)) {
    return INDEXABLE_ITEM_MINIMUM_BY_ROUTE[path];
  }
  return INDEXABLE_ITEM_MINIMUM;
}

export function isIndexableCount(count, path) {
  return Number(count) >= indexableItemMinimum(path);
}

export function alreadyHasTitleSuffix(title) {
  const trimmed = String(title || "").trim();
  return trimmed.endsWith(TITLE_SUFFIX);
}

function truncateAtWord(text, max) {
  const value = String(text || "").replace(/\s+/g, " ").trim();
  if (value.length <= max) return value;
  const slice = value.slice(0, Math.max(0, max));
  const cut = Math.max(slice.lastIndexOf(" · "), slice.lastIndexOf(" "), slice.lastIndexOf("·"));
  const trimmed = (cut >= Math.min(12, max) ? slice.slice(0, cut) : slice).replace(/[ ,;:·.\-–—]+$/u, "");
  return trimmed || value.slice(0, max);
}

/**
 * Build a document title of at most `max` characters.
 * Prefers keeping TITLE_SUFFIX; shortens the page label first; drops the
 * suffix only when the label itself already fills the budget.
 */
export function fitSiteTitle(title, max = TITLE_MAX) {
  const trimmed = String(title || "").trim();
  const base = alreadyHasTitleSuffix(trimmed) ? trimmed.slice(0, -TITLE_SUFFIX.length).trim() : trimmed;
  const withSuffix = `${base}${TITLE_SUFFIX}`;
  if (withSuffix.length <= max) return withSuffix || TITLE_SUFFIX.trim();
  const budget = max - TITLE_SUFFIX.length;
  if (budget >= 12) {
    const shortened = truncateAtWord(base, budget);
    const fitted = `${shortened}${TITLE_SUFFIX}`;
    if (fitted.length <= max) return fitted;
    return `${shortened.slice(0, budget)}${TITLE_SUFFIX}`;
  }
  return truncateAtWord(base, max);
}

export function clampDescription(text, min = DESCRIPTION_MIN, max = DESCRIPTION_MAX) {
  let value = String(text || "").replace(/\s+/g, " ").trim();
  if (!value) return value;
  if (value.length > max) {
    const slice = value.slice(0, max);
    const sentence = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("; "));
    const comma = slice.lastIndexOf(", ");
    const space = slice.lastIndexOf(" ");
    const cut = sentence >= min - 5 ? sentence + 1 : comma >= min - 5 ? comma : space >= min - 5 ? space : max;
    value = slice.slice(0, cut).replace(/[ ,;:·.\-–—]+$/u, "");
    if (!/[.!?]$/.test(value)) value += ".";
  }
  return value;
}

function padDescription(text, extra, min = DESCRIPTION_MIN, max = DESCRIPTION_MAX) {
  let value = String(text || "").replace(/\s+/g, " ").trim();
  const addition = String(extra || "").replace(/\s+/g, " ").trim();
  if (value.length < min && addition) {
    const sep = /[.!?]$/.test(value) ? " " : ". ";
    value = `${value}${sep}${addition}`;
  }
  return clampDescription(value, min, max);
}

function languageLabel(language) {
  if (language === "JP") return "Japanese";
  if (language === "EN in JP") return "English, Japanese distribution";
  if (language === "EN") return "English";
  return language || "";
}

/** Compact foil / rank / edition phrase used to disambiguate sibling records. */
export function pikachuVariantClause(card) {
  const note = String(card?.note || "").replace(/\s+/g, " ").trim();
  const title = String(card?.title || "");
  if (/^topps movie/i.test(title)) {
    const foil = note.match(/\b(nonfoil|rainbow|silver|foil)\b/i);
    if (foil) return foil[1].toLowerCase();
  }
  if (/^bicycle playing cards$/i.test(title) && note) {
    return note.length <= 48 ? note : note.slice(0, 48);
  }
  const variants = Array.isArray(card?.variants) ? card.variants.map((item) => String(item).trim()).filter(Boolean) : [];
  if (variants.length === 1 && variants[0].length <= 32) return variants[0];
  return "";
}

/**
 * Unique visible heading / JSON-LD name / title base for a Pikachu record.
 * Always includes the catalog id and, when it helps, a short variant clause.
 */
export function pikachuRecordHeading(card) {
  const title = String(card?.title || "Pikachu record").trim();
  const id = String(card?.id || "").trim();
  const parts = [title];
  if (id && !title.includes(id)) parts.push(id);
  const variant = pikachuVariantClause(card);
  if (variant && !parts.some((part) => part.toLowerCase().includes(variant.toLowerCase()))) {
    parts.push(variant);
  }
  return parts.join(" · ");
}

/** The bibliography combines sources for the pictured front and the documented reverse. */
export function pikachuRecordSources(card) {
  return [...new Set([...(card.sources || []), ...(card.back?.sources || [])])];
}

export function pikachuRecordDescription(card) {
  const heading = pikachuRecordHeading(card);
  const kind = String(card?.kind || "catalog record").trim();
  const language = languageLabel(card?.language);
  const date = String(card?.date || "").replace(/\s+/g, " ").trim();
  const note = String(card?.note || "").replace(/\s+/g, " ").trim();
  const variant = pikachuVariantClause(card);
  const details = [kind, language, card?.year ? String(card.year) : ""].filter(Boolean);
  let text = `Pikachu archive record ${card?.id}: ${heading}`;
  if (details.length) text += `. ${details.join(", ")}`;
  if (date) text += `. ${date}`;
  if (note && note !== variant) text += `. ${note}`;
  text = padDescription(
    text,
    "A documented specimen in the Satoshi Finds Pikachu card archive.",
  );
  return text;
}

export function carddassRecordHeading(card) {
  const title = String(card?.title || "Carddass record").trim();
  const id = String(card?.id || "").trim();
  if (!id || title.includes(id) || /^venusaur-title|charizard-title|blastoise-title-ex|list-\d+$/i.test(id)) {
    return `${title} · 1996 Carddass`;
  }
  return `${title} · No. ${id} · 1996 Carddass`;
}

export function carddassRecordDescription(card) {
  const title = String(card?.title || "Carddass record").trim();
  const id = String(card?.id || "").trim();
  const part = card?.part;
  const regular = card != null && Object.prototype.hasOwnProperty.call(card, "prism");
  if (regular) {
    const finish = card.prism ? "prism sticker" : "regular card";
    const extra = card.itoh ? " with an Itoh reverse" : "";
    return padDescription(
      `${title}, No. ${id}, a ${finish}${extra} from 1996 Bandai Pocket Monsters Carddass Part ${part}.`,
    );
  }
  return padDescription(
    `${title} (${id}), a single-version special card from 1996 Bandai Pocket Monsters Carddass Part ${part}.`,
  );
}

/** Short set labels used in titles so the site suffix still fits in 60 characters. */
export const PROJECT_SEO_TITLES = {
  "1998-kfc-pokemon": "1998 KFC Pokémon promotion",
};

export const CHECKLIST_SEO_TITLES = {
  "1998-kfc-pokemon": "1998 KFC Pokémon",
  "world-challenge-summer-2000": "World Challenge 2000",
  "topps-tv-series-1": "Topps TV Series 1",
  "topps-tv-series-2": "Topps TV Series 2",
  "topps-tv-series-3": "Topps TV Series 3",
};

export function researchProjectHeading(project) {
  const slug = String(project?.slug || "");
  return PROJECT_SEO_TITLES[slug] || String(project?.title || "Research").trim();
}

export function researchCardHeading(card, project) {
  const name = String(card?.title || "Card").trim();
  const setLabel = PROJECT_SEO_TITLES[project?.slug] || researchProjectHeading(project);
  const shortSet = setLabel.replace(/ promotion$/i, "").replace(/^1998 /, "1998 ");
  // Keep the set label compact: "1998 KFC Pokémon" rather than the full essay title.
  const compact =
    project?.slug === "1998-kfc-pokemon" ? "1998 KFC" : shortSet.length > 28 ? truncateAtWord(shortSet, 24) : shortSet;
  return `${name} · ${compact}`;
}

export function researchCardDescription(card, project) {
  const name = String(card?.title || "Card").trim();
  const number = card?.number ? `No. ${card.number}` : card?.id ? `record ${card.id}` : "";
  const setName = PROJECT_SEO_TITLES[project?.slug] || String(project?.title || "this research collection").trim();
  const note = String(card?.note || "").replace(/\s+/g, " ").trim();
  const excerpt = String(project?.excerpt || "").replace(/\s+/g, " ").trim();
  const lead = number ? `${name} (${number}) from the ${setName}.` : `${name} from the ${setName}.`;
  return padDescription(`${lead} ${note || excerpt}`);
}

export function checklistHeading(checklist) {
  const slug = String(checklist?.slug || "");
  const name = CHECKLIST_SEO_TITLES[slug] || String(checklist?.title || "Set").trim();
  return `${name} checklist`;
}

export function checklistDescription(checklist) {
  const name = CHECKLIST_SEO_TITLES[checklist?.slug] || String(checklist?.title || "set").trim();
  const count = Array.isArray(checklist?.cards) ? checklist.cards.length : 0;
  const countText = count === 1 ? "1 documented card" : `${count} documented cards`;
  return padDescription(
    `Printable ${name} checklist with ${countText}. Names, numbers, and variants follow the sourced Satoshi Finds roster.`,
  );
}

/** 404 metadata. Robots are omitted so Next.js emits a single `noindex` tag. */
export function notFoundMetadataInput() {
  return {
    title: "Page not found",
    description: "This page is not in the Satoshi Finds catalog. The URL may be mistyped, or the record may have moved.",
  };
}
