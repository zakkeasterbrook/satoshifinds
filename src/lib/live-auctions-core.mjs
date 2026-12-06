/**
 * Pure helpers for live eBay auction lots ("Ending soon" and the article
 * "Live on eBay" module). No network access here, so Node tests can import it.
 *
 * eBay reuses ended item URLs for other listings, so every surface that shows
 * a lot must drop it the moment its end time passes: the server filters with
 * filterActiveLots() at request time and the client hides lots on a timer.
 */

import { AFFILIATE_REL, buildAffiliateLink, numberedPosition, withAffiliateTags } from "./affiliates-core.mjs";

/** Only these eBay leaf categories count as cards or sealed product. */
export const CARD_LEAF_CATEGORIES = new Set([
  // Toys & Hobbies > Collectible Card Games
  "183454", // CCG Individual Cards
  "183456", // CCG Sealed Packs
  "261044", // CCG Sealed Boxes
  "261045", // CCG Sealed Cases
  "183457", // CCG Sealed Decks & Kits
  "183459", // CCG Sets
  // Sports Mem, Cards & Fan Shop > Sports Trading Cards
  "261328", // Trading Card Singles
  "261331", // Sealed Trading Card Packs
  "261332", // Sealed Trading Card Boxes
  "261333", // Sealed Trading Card Cases
  "261330", // Trading Card Sets
  // Collectibles > Non-Sport Trading Cards
  "183050", // Trading Card Singles
]);

/** Parent categories searched through the Browse API (one category per request). */
export const SEARCH_CATEGORIES = {
  ccg: "2536", // Collectible Card Games
  sports: "212", // Sports Trading Cards
  nonSport: "183050", // Non-Sport Trading Card Singles
};

// Supplies, gear and things that are not the card or sealed product itself.
const EXCLUDE = new RegExp(
  [
    "sleeves?", "binders?", "portfolios?", "albums?", "toploaders?", "top[\\s-]?loaders?", "one[\\s-]?touch",
    "magnetic holders?", "card savers?", "penny sleeves?", "deck ?box(es)?", "storage", "playmats?", "play mats?",
    "display cases?", "acrylic( case| display| protector)?", "protectors?", "slab case", "graded card case",
    "empty (box|tin|case)", "box only", "no cards", "wrappers? only", "\\bdice\\b", "coins? only", "counters",
    "proxy", "proxies", "custom( card)?", "orica", "replica", "reprint", "\\bfan ?made\\b", "\\bart card\\b",
    "\\bnft\\b", "digital", "code cards?", "online codes?", "\\bptcg(o|l)\\b",
    "poster", "print only", "sticker sheet", "\\bbreak\\b", "\\bbreaks\\b", "random (pack|card) from", "mystery",
    "repack", "lot of \\d{2,}", "bulk", "you pick", "pick your", "choose your",
  ].join("|"),
  "i",
);

const CARD_SIGNAL = /\b(psa|cgc|bgs|sgc|tag|beckett|graded|holo|1st edition|first edition|shadowless|promo|rookie|rc\b|#\s?\d|\d{1,3}\/\d{1,3}|card|booster|sealed|factory sealed|etb|elite trainer|pack|box|set)\b/i;

const clean = (value) => (value == null ? "" : String(value)).replace(/\s+/g, " ").trim();

/** Legacy numeric eBay item ID (the number in /itm/<id>), from either id style. */
export function legacyItemId(summary) {
  const direct = clean(summary?.legacyItemId);
  if (/^\d{9,15}$/.test(direct)) return direct;
  const match = /^v1\|(\d{9,15})\|/.exec(clean(summary?.itemId));
  return match ? match[1] : "";
}

function leafCategoryIds(summary) {
  const ids = new Set();
  for (const id of summary?.leafCategoryIds || []) ids.add(clean(id));
  if (!ids.size) {
    // Item summaries list the leaf category first when leafCategoryIds is absent.
    const first = summary?.categories?.[0]?.categoryId;
    if (first) ids.add(clean(first));
  }
  return [...ids].filter(Boolean);
}

/** Why a Browse API item summary is rejected, or "" when it qualifies. */
export function rejectReason(summary, { minBid = 0, maxBid = Infinity } = {}) {
  if (!summary || typeof summary !== "object") return "not an item";
  if (!Array.isArray(summary.buyingOptions) || !summary.buyingOptions.includes("AUCTION")) return "not an auction";
  if (!legacyItemId(summary)) return "no item id";
  const leaves = leafCategoryIds(summary);
  if (!leaves.length || !leaves.every((id) => CARD_LEAF_CATEGORIES.has(id))) return "not a card or sealed category";
  const title = clean(summary.title);
  if (!title) return "no title";
  if (EXCLUDE.test(title)) return "supplies or excluded keyword";
  if (!CARD_SIGNAL.test(title)) return "no card or sealed signal in title";
  const end = Date.parse(summary.itemEndDate || "");
  if (!Number.isFinite(end)) return "no end time";
  const bid = Number(summary.currentBidPrice?.value);
  if (!Number.isFinite(bid)) return "no current bid";
  if (bid < minBid) return "below minimum bid";
  if (bid > maxBid) return "above maximum bid";
  const image = summary.image?.imageUrl || summary.thumbnailImages?.[0]?.imageUrl;
  if (!image) return "no photo";
  return "";
}

/** Larger eBay photo size from a thumbnail URL (s-l225 -> s-l500). */
export function ebayPhoto(url) {
  const value = clean(url);
  if (!/^https:\/\/i\.ebayimg\.com\//.test(value)) return "";
  return value.replace(/\/s-l\d+\.(jpg|jpeg|png|webp)$/i, "/s-l500.$1");
}

/** Browse API item summary -> the minimal lot shape the site renders. */
export function toLot(summary) {
  const itemId = legacyItemId(summary);
  return {
    itemId,
    title: clean(summary.title),
    image: ebayPhoto(summary.image?.imageUrl || summary.thumbnailImages?.[0]?.imageUrl),
    currentBid: Number(summary.currentBidPrice.value),
    currency: clean(summary.currentBidPrice.currency) || "USD",
    bidCount: Number.isFinite(Number(summary.bidCount)) ? Number(summary.bidCount) : null,
    endTime: new Date(Date.parse(summary.itemEndDate)).toISOString(),
    condition: clean(summary.condition) || null,
    url: `https://www.ebay.com/itm/${itemId}`,
  };
}

/**
 * Lots still running at `now`. A lot that ends within `graceMs` is dropped too,
 * so a page rendered a moment ago never links an auction that has just closed.
 * Sorted by end time, de-duplicated by item ID.
 */
export function filterActiveLots(lots, now = Date.now(), { graceMs = 0, limit = Infinity } = {}) {
  const at = now instanceof Date ? now.getTime() : Number(now);
  const seen = new Set();
  const out = [];
  for (const lot of lots || []) {
    const end = Date.parse(lot?.endTime || "");
    if (!lot?.itemId || !Number.isFinite(end) || end - graceMs <= at) continue;
    if (seen.has(lot.itemId)) continue;
    seen.add(lot.itemId);
    out.push(lot);
  }
  out.sort((a, b) => Date.parse(a.endTime) - Date.parse(b.endTime));
  return Number.isFinite(limit) ? out.slice(0, limit) : out;
}

/** Milliseconds until a lot ends (negative once ended). */
export function msUntilEnd(lot, now = Date.now()) {
  return Date.parse(lot.endTime) - (now instanceof Date ? now.getTime() : Number(now));
}

/** "2d 4h", "3h 12m", "4m 09s" or "Ended". */
export function formatCountdown(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return "Ended";
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  return `${m}m ${String(sec).padStart(2, "0")}s`;
}

/** End time in Eastern Time, e.g. "Sat, Dec 5, 9:41 PM ET". */
export function formatEndTimeET(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const text = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
  return `${text} ET`;
}

// Tags that describe the article type rather than the subject on sale.
const GENERIC_TAGS = new Set([
  "auction results", "market news", "price guide", "price guides", "buying guide", "buying guides", "gift guide",
  "christmas", "grading", "graded cards", "psa", "cgc", "bgs", "sgc", "tag", "collector research", "rare finds",
  "collecting news", "provenance", "history", "release news", "authentication", "fakes", "guide", "investing",
  "beginner", "beginners", "how to", "storage", "supplies", "japan", "japanese", "english", "vintage",
  "proxy services", "buyee", "yahoo auctions", "afa", "wata", "heritage", "goldin", "ebay", "toy history",
]);

const ascii = (value) => clean(value).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w\s#/'.-]/g, " ").replace(/\s+/g, " ").trim();

/**
 * Search terms for an article's "Live on eBay" module.
 * Override with frontmatter `liveEbayQuery` ("off" disables the module).
 * Otherwise: the first two subject tags (type tags such as "Price guide" are skipped).
 */
export function deriveArticleQuery(post) {
  const override = clean(post?.liveEbayQuery);
  if (override) return override.toLowerCase() === "off" ? "" : ascii(override);
  const subjects = (post?.tags || []).map(clean).filter((tag) => tag && !GENERIC_TAGS.has(tag.toLowerCase()));
  if (!subjects.length) return "";
  // Tags run broad -> narrow ("Neo Genesis", "Lugia"); the first two name the subject.
  const picked = subjects.slice(0, 2);
  const words = [];
  for (const tag of picked) for (const word of ascii(tag).split(" ")) if (word && !words.some((w) => w.toLowerCase() === word.toLowerCase())) words.push(word);
  return words.join(" ").slice(0, 80);
}

/** Site default USD band for "Live on eBay" when an article has no frontmatter override. */
export const DEFAULT_ARTICLE_PRICE_RANGE = { minPrice: 30, maxPrice: 500 };

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * Validate optional frontmatter `liveEbayPriceMin` / `liveEbayPriceMax`.
 * Unset is fine. If either is set, both must be finite numbers with min < max.
 * `source` (a filename) is prefixed on errors for check-blog / blog.ts.
 */
export function parseArticlePriceOverride(post, source) {
  const prefix = source ? `${source}: ` : "";
  const hasMin = post?.liveEbayPriceMin != null && post.liveEbayPriceMin !== "";
  const hasMax = post?.liveEbayPriceMax != null && post.liveEbayPriceMax !== "";
  if (!hasMin && !hasMax) return undefined;
  if (!hasMin || !hasMax) {
    throw new Error(`${prefix}liveEbayPriceMin and liveEbayPriceMax must both be set when either is used.`);
  }
  if (!isFiniteNumber(post.liveEbayPriceMin)) {
    throw new Error(`${prefix}liveEbayPriceMin must be a number.`);
  }
  if (!isFiniteNumber(post.liveEbayPriceMax)) {
    throw new Error(`${prefix}liveEbayPriceMax must be a number.`);
  }
  if (!(post.liveEbayPriceMin < post.liveEbayPriceMax)) {
    throw new Error(`${prefix}liveEbayPriceMin must be less than liveEbayPriceMax.`);
  }
  return { minPrice: post.liveEbayPriceMin, maxPrice: post.liveEbayPriceMax };
}

/**
 * Price band (USD current bid) for an article's "Live on eBay" module.
 * Frontmatter `liveEbayPriceMin` / `liveEbayPriceMax` override the default ($30–$500).
 * /ending-soon always uses the site default, not this helper.
 */
export function articlePriceRange(post, defaults = DEFAULT_ARTICLE_PRICE_RANGE) {
  return parseArticlePriceOverride(post) || { minPrice: defaults.minPrice, maxPrice: defaults.maxPrice };
}

/**
 * Keep lots whose current bid is inside the article price band, in the given
 * order (already end-time sorted), up to `limit`. Fewer than `minCount` matching
 * lots looks broken, so the module stays hidden.
 */
export function pickArticleLots(lots, range, options = {}) {
  const min = range.minPrice;
  const max = range.maxPrice;
  const inBand = (lots || []).filter((lot) => lot.currentBid >= min && lot.currentBid <= max);
  const picked = inBand.slice(0, options.limit ?? inBand.length);
  if (options.minCount && picked.length < options.minCount) return [];
  return picked;
}

/** Which parent categories to search for a query. */
export function categoriesForQuery(query) {
  const q = ascii(query).toLowerCase();
  if (/\b(baseball|basketball|football|hockey|soccer|rookie|topps chrome|bowman|panini|prizm|fleer|upper deck|nba|nfl|mlb|nhl|jordan|mantle|griffey|henderson)\b/.test(q)) return [SEARCH_CATEGORIES.sports];
  if (/\b(star wars|spongebob|marvel|garbage pail|wacky packages|non[- ]sport|fortnite|1977 topps)\b/.test(q)) return [SEARCH_CATEGORIES.nonSport, SEARCH_CATEGORIES.ccg];
  return [SEARCH_CATEGORIES.ccg];
}

/** Lower-case, accent-free text for comp matching. */
export function normalizeTitle(value) {
  return ascii(value).toLowerCase();
}

/**
 * Sourced comps for a lot: notable sales whose `match` terms all appear in the
 * lot title. Grade terms are part of `match`, so a PSA 9 never borrows a PSA 10 sale.
 */
export function compsForTitle(title, sales, limit = 3) {
  const text = ` ${normalizeTitle(title)} `;
  return (sales || [])
    .filter((sale) => Array.isArray(sale.match) && sale.match.length > 0 && sale.match.every((term) => {
      const t = normalizeTitle(term);
      // "cgc 9" must not match "cgc 9.5", and "psa 1" must not match "psa 10".
      return t && new RegExp(`(^|[^a-z0-9.])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9]|\\.\\d)`).test(text);
    }))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, limit);
}

/**
 * Tag a live-lot eBay URL with customid=<page-slug>-<position>.
 * Positions are live, live-2, live-3, … so they match the sitewide convention.
 */
export function affiliateLotLink(url, slug, index, env = process.env, positionBase = "live") {
  const position = numberedPosition(positionBase || "live", index);
  const result = withAffiliateTags(buildAffiliateLink("ebay", url, env), { slug, position });
  return {
    href: result.href,
    rel: result.rel || AFFILIATE_REL,
    affiliate: Boolean(result.affiliate),
    slug: result.slug || "",
    position,
  };
}
