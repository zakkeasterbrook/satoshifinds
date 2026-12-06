/**
 * Pure helpers for /shop (no network, no Next imports) so Node tests can load
 * them. The taxonomy itself lives in data/shop-taxonomy.json.
 *
 * Rules every listing must pass:
 *  - a card or sealed product in an allowed eBay leaf category (never supplies),
 *  - no excluded keyword in the title (reseal, proxy, custom, reprint, orica,
 *    sleeves, binder, toploader, case, storage...),
 *  - the seller clears the feedback bar where the API reports it,
 *  - inside the section's price band, with a real eBay photo,
 *  - auctions are dropped once they end, because eBay reuses ended item URLs.
 */
import { ebayLink, withEbayPlacement } from "./affiliates-core.mjs";

const clean = (value) => (value == null ? "" : String(value)).replace(/\s+/g, " ").trim();
const ascii = (value) => clean(value).normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ------------------------------------------------------------------ taxonomy
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CATEGORY_ID = /^\d{2,7}$/;
const BUYING = new Set(["auction", "any", "fixed"]);

function band(min, max, where) {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min < 0 || !(min < max)) {
    throw new Error(`${where}: price band must be numbers with 0 <= min < max (got ${min}..${max}).`);
  }
}

/** Throws a readable error when data/shop-taxonomy.json is malformed. Returns it unchanged. */
export function validateTaxonomy(taxonomy) {
  if (!taxonomy || typeof taxonomy !== "object") throw new Error("shop taxonomy: not an object.");
  const d = taxonomy.defaults || {};
  band(d.minPrice, d.maxPrice, "shop taxonomy defaults");
  for (const key of ["revalidateSeconds", "landingLimit", "categoryLimit", "previewLimit"]) {
    if (!Number.isInteger(d[key]) || d[key] <= 0) throw new Error(`shop taxonomy defaults.${key} must be a positive integer.`);
  }
  if (d.revalidateSeconds < 300) throw new Error("shop taxonomy defaults.revalidateSeconds must be at least 300 to stay inside eBay API limits.");
  if (!Array.isArray(taxonomy.excludeKeywords) || !taxonomy.excludeKeywords.length) throw new Error("shop taxonomy: excludeKeywords is required.");
  for (const word of ["reseal", "proxy", "custom", "reprint", "orica", "sleeves", "binder", "toploader", "case", "storage"]) {
    if (!taxonomy.excludeKeywords.includes(word)) throw new Error(`shop taxonomy: excludeKeywords must include "${word}".`);
  }
  const groups = taxonomy.leafGroups || {};
  for (const [name, ids] of Object.entries(groups)) {
    if (!Array.isArray(ids) || !ids.length || !ids.every((id) => CATEGORY_ID.test(id))) throw new Error(`shop taxonomy leafGroups.${name}: list eBay leaf category IDs.`);
  }
  if (!/^https:\/\/(www\.)?ebay\.com\//.test(taxonomy.storefront?.url || "")) throw new Error("shop taxonomy storefront.url must be an https ebay.com URL.");
  const categories = taxonomy.categories;
  if (!Array.isArray(categories) || !categories.length) throw new Error("shop taxonomy: categories is required.");
  if (categories[0].slug !== "pokemon") throw new Error("shop taxonomy: Pokémon must be the first category.");
  const slugs = new Set();
  for (const category of categories) {
    const where = `shop taxonomy category "${category?.slug}"`;
    if (!SLUG.test(category?.slug || "")) throw new Error(`${where}: slug must be lower-case-kebab.`);
    if (slugs.has(category.slug)) throw new Error(`${where}: duplicate slug.`);
    slugs.add(category.slug);
    for (const key of ["label", "eyebrow", "title", "description", "intro"]) {
      if (!clean(category[key])) throw new Error(`${where}: ${key} is required.`);
    }
    if (category.title.length > 44) throw new Error(`${where}: title is over 44 characters (the page title adds " | Satoshi Finds").`);
    if (category.description.length > 155) throw new Error(`${where}: description is over 155 characters.`);
    if (!Array.isArray(category.mustMatch)) throw new Error(`${where}: mustMatch must be a list (may be empty).`);
    if (!Array.isArray(category.sections) || !category.sections.length) throw new Error(`${where}: sections is required.`);
    if (category.sections[0].id !== "ending-soon" || category.sections[0].buying !== "auction") throw new Error(`${where}: the first section must be the "ending-soon" auction row.`);
    const ids = new Set();
    for (const section of category.sections) {
      const sw = `${where} section "${section?.id}"`;
      if (!SLUG.test(section?.id || "")) throw new Error(`${sw}: id must be lower-case-kebab.`);
      if (ids.has(section.id)) throw new Error(`${sw}: duplicate id.`);
      ids.add(section.id);
      for (const key of ["title", "intro", "query"]) if (!clean(section[key])) throw new Error(`${sw}: ${key} is required.`);
      if (!BUYING.has(section.buying)) throw new Error(`${sw}: buying must be auction, any or fixed.`);
      if (!CATEGORY_ID.test(section.categoryId || "")) throw new Error(`${sw}: categoryId must be an eBay category ID.`);
      if (!Array.isArray(section.leaves) || !section.leaves.length || !section.leaves.every((name) => groups[name])) throw new Error(`${sw}: leaves must name leafGroups.`);
      const range = sectionRange(section, d);
      band(range.minPrice, range.maxPrice, sw);
      if (section.guide != null && !SLUG.test(section.guide)) throw new Error(`${sw}: guide must be a blog slug.`);
      if (section.guide != null && !clean(section.guideLabel)) throw new Error(`${sw}: guideLabel is required with guide.`);
      if (!Array.isArray(section.tiles) || !section.tiles.length) throw new Error(`${sw}: at least one fallback tile is required.`);
      for (const tile of section.tiles) {
        if (!clean(tile?.label) || !clean(tile?.query)) throw new Error(`${sw}: every tile needs a label and query.`);
        if (tile.categoryId != null && !CATEGORY_ID.test(tile.categoryId)) throw new Error(`${sw} tile "${tile.label}": categoryId must be an eBay category ID.`);
        const t = tileRange(tile, section, d);
        band(t.minPrice, t.maxPrice, `${sw} tile "${tile.label}"`);
      }
    }
  }
  return taxonomy;
}

export function sectionRange(section, defaults) {
  return { minPrice: section.minPrice ?? defaults.minPrice, maxPrice: section.maxPrice ?? defaults.maxPrice };
}

export function tileRange(tile, section, defaults) {
  const s = sectionRange(section, defaults);
  return { minPrice: tile.minPrice ?? s.minPrice, maxPrice: tile.maxPrice ?? s.maxPrice };
}

// ------------------------------------------------------------------ title rules
/** One case-insensitive regex for the exclude list; multi-word entries allow any spacing or hyphen. */
export function buildExcludePattern(words) {
  const parts = (words || []).map((word) => ascii(word).toLowerCase()).filter(Boolean)
    .map((word) => word.split(/[\s-]+/).map(escapeRegExp).join("[\\s-]*"));
  if (!parts.length) return null;
  return new RegExp(`(?:^|[^a-z0-9])(?:${parts.join("|")})(?![a-z0-9])`, "i");
}

/** The first excluded keyword in a title, or "" when it is clean. */
export function excludedKeyword(title, pattern) {
  if (!pattern) return "";
  const match = pattern.exec(ascii(title).toLowerCase());
  return match ? match[0].replace(/^[^a-z0-9]/, "") : "";
}

/** True when the title names the category (any mustMatch term), or the category has no terms. */
export function matchesCategory(title, terms) {
  if (!terms?.length) return true;
  const text = ascii(title).toLowerCase();
  return terms.some((term) => text.includes(ascii(term).toLowerCase()));
}

const GRADE = /\b(PSA|BGS|CGC|SGC|TAG|BECKETT|HGA|ACE)\s*(?:GEM\s*(?:MINT|MT)\s*|MINT\s*|NM-?MT\s*|PRISTINE\s*|BLACK\s*LABEL\s*)?(10|9\.5|9|8\.5|8|7\.5|7|6\.5|6|5\.5|5|4\.5|4|3\.5|3|2\.5|2|1\.5|1)(?![\d.])/i;

/** "PSA 10", "BGS 9.5" etc. from the title (or an aspect value), else null. */
export function gradeFromTitle(title) {
  const match = GRADE.exec(clean(title));
  if (!match) return null;
  const company = match[1].toUpperCase() === "BECKETT" ? "BGS" : match[1].toUpperCase();
  return { company, grade: Number(match[2]), label: `${company} ${match[2]}` };
}

// ------------------------------------------------------------------ Browse API
/** Seller passes when the API omits a figure; fails only on a reported figure below the bar. */
export function sellerQualifies(summary, { minPercent = 99, minScore = 500 } = {}) {
  const seller = summary?.seller || {};
  const percent = seller.feedbackPercentage == null || seller.feedbackPercentage === "" ? NaN : Number(seller.feedbackPercentage);
  const score = seller.feedbackScore == null || seller.feedbackScore === "" ? NaN : Number(seller.feedbackScore);
  if (Number.isFinite(percent) && percent < minPercent) return false;
  if (Number.isFinite(score) && score < minScore) return false;
  return true;
}

function legacyId(summary) {
  const direct = clean(summary?.legacyItemId);
  if (/^\d{9,15}$/.test(direct)) return direct;
  const match = /^v1\|(\d{9,15})\|/.exec(clean(summary?.itemId));
  return match ? match[1] : "";
}

function leafIds(summary) {
  const ids = new Set((summary?.leafCategoryIds || []).map(clean).filter(Boolean));
  if (!ids.size && summary?.categories?.[0]?.categoryId) ids.add(clean(summary.categories[0].categoryId));
  return [...ids];
}

function priceOf(summary, isAuction) {
  const source = isAuction ? summary?.currentBidPrice || summary?.price : summary?.price;
  const value = Number(source?.value);
  return Number.isFinite(value) ? { value, currency: clean(source?.currency) || "USD" } : null;
}

/** Larger eBay photo size from a thumbnail URL (s-l225 -> s-l500). */
export function listingPhoto(url) {
  const value = clean(url);
  if (!/^https:\/\/i\.ebayimg\.com\//.test(value)) return "";
  return value.replace(/\/s-l\d+\.(jpg|jpeg|png|webp)$/i, "/s-l500.$1");
}

/**
 * Why a Browse item summary is rejected for a section, or "" when it qualifies.
 * `rules`: { leaves:Set, exclude:RegExp, mustMatch:string[], minPrice, maxPrice, buying, seller:{minPercent,minScore}, now }
 */
export function shopRejectReason(summary, rules) {
  if (!summary || typeof summary !== "object") return "not an item";
  const options = Array.isArray(summary.buyingOptions) ? summary.buyingOptions : [];
  const isAuction = options.includes("AUCTION");
  if (rules.buying === "auction" && !isAuction) return "not an auction";
  if (rules.buying === "fixed" && !options.includes("FIXED_PRICE")) return "not Buy It Now";
  if (!isAuction && !options.includes("FIXED_PRICE")) return "no supported buying option";
  if (!legacyId(summary)) return "no item id";
  const leaves = leafIds(summary);
  if (!leaves.length || !leaves.every((id) => rules.leaves.has(id))) return "not a card or sealed category";
  const title = clean(summary.title);
  if (!title) return "no title";
  if (excludedKeyword(title, rules.exclude)) return "excluded keyword";
  if (!matchesCategory(title, rules.mustMatch)) return "off-category title";
  if (!sellerQualifies(summary, rules.seller)) return "seller feedback below bar";
  if (isAuction) {
    const end = Date.parse(summary.itemEndDate || "");
    if (!Number.isFinite(end)) return "no end time";
    if (end - (rules.graceMs ?? 60_000) <= (rules.now ?? Date.now())) return "auction ended";
  }
  const price = priceOf(summary, isAuction);
  if (!price) return "no price";
  if (price.currency !== "USD") return "not USD";
  if (price.value < rules.minPrice) return "below price band";
  if (price.value > rules.maxPrice) return "above price band";
  if (!listingPhoto(summary.image?.imageUrl || summary.thumbnailImages?.[0]?.imageUrl)) return "no photo";
  return "";
}

/** Browse item summary -> the minimal listing the shop renders (no link yet). */
export function toShopListing(summary, sealedLeaves) {
  const options = summary.buyingOptions || [];
  const isAuction = options.includes("AUCTION");
  const itemId = legacyId(summary);
  const price = priceOf(summary, isAuction);
  const grade = gradeFromTitle(summary.title);
  const sealed = leafIds(summary).some((id) => sealedLeaves?.has(id));
  const condition = clean(summary.condition);
  const kind = sealed ? "sealed" : grade || /^graded$/i.test(condition) || clean(summary.conditionId) === "2750" ? "graded" : "raw";
  return {
    itemId,
    title: clean(summary.title),
    image: listingPhoto(summary.image?.imageUrl || summary.thumbnailImages?.[0]?.imageUrl),
    price: price.value,
    currency: price.currency,
    auction: isAuction,
    buyItNow: options.includes("FIXED_PRICE"),
    bidCount: isAuction && Number.isFinite(Number(summary.bidCount)) ? Number(summary.bidCount) : null,
    endTime: isAuction ? new Date(Date.parse(summary.itemEndDate)).toISOString() : null,
    grade: grade ? grade.label : null,
    gradeValue: grade ? grade.grade : null,
    kind,
    url: `https://www.ebay.com/itm/${itemId}`,
  };
}

/**
 * Listings still buyable at `now`: auctions within `graceMs` of their end are
 * dropped (eBay reuses ended item URLs). Fixed-price listings have no end here.
 * De-duplicated by item ID; auctions keep end-time order.
 */
export function filterLiveListings(listings, now = Date.now(), { graceMs = 60_000, limit = Infinity } = {}) {
  const at = now instanceof Date ? now.getTime() : Number(now);
  const seen = new Set();
  const out = [];
  for (const item of listings || []) {
    if (!item?.itemId || seen.has(item.itemId)) continue;
    if (item.auction || item.endTime) {
      const end = Date.parse(item.endTime || "");
      if (!Number.isFinite(end) || end - graceMs <= at) continue;
    }
    seen.add(item.itemId);
    out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}

/** Browse API search parameters for a section (one category per request, as the API requires). */
export function browseParams(section, defaults, { limit = 50 } = {}) {
  const range = sectionRange(section, defaults);
  const filters = [`price:[${range.minPrice}..${range.maxPrice}]`, "priceCurrency:USD"];
  if (section.buying === "auction") filters.push("buyingOptions:{AUCTION}");
  else if (section.buying === "fixed") filters.push("buyingOptions:{FIXED_PRICE}");
  else filters.push("buyingOptions:{FIXED_PRICE|AUCTION}");
  return new URLSearchParams({
    q: section.query,
    category_ids: section.categoryId,
    filter: filters.join(","),
    sort: section.buying === "auction" ? "endingSoonest" : "newlyListed",
    limit: String(limit),
  });
}

// ------------------------------------------------------------------ fallback tiles
/**
 * eBay affiliate search URL for a no-keys fallback tile: the EPN-wrapped search
 * (campid from NEXT_PUBLIC_EBAY_CAMPAIGN_ID), category (_sacat), price band
 * (_udlo/_udhi) and, for auction rows, auctions only sorted ending soonest.
 */
export function fallbackSearchLink(tile, section, defaults, placement, env = process.env) {
  const range = tileRange(tile, section, defaults);
  const base = withEbayPlacement(ebayLink(tile.query, env), placement);
  const url = new URL(base.href);
  url.searchParams.set("_sacat", tile.categoryId || section.categoryId);
  url.searchParams.set("_udlo", String(range.minPrice));
  url.searchParams.set("_udhi", String(range.maxPrice));
  if (section.buying === "auction") {
    url.searchParams.set("LH_Auction", "1");
    url.searchParams.set("_sop", "1");
  }
  return { href: url.href, rel: base.rel, affiliate: base.affiliate, minPrice: range.minPrice, maxPrice: range.maxPrice };
}

export { PRICE_BANDS, GRADE_BANDS, applyShopFilters, formatCountdownShort } from "./shop-format.mjs";

/** Search box input: 2–80 characters, letters, digits and simple punctuation. */
export function cleanSearchQuery(value) {
  const q = ascii(value).replace(/[^\w\s#/&'.-]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  return q.length >= 2 ? q : "";
}
