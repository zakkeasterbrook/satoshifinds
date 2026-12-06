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
const BUYING = new Set(["auction", "fixed"]);

function band(min, max, where) {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min < 0 || !(min < max)) {
    throw new Error(`${where}: price band must be numbers with 0 <= min < max (got ${min}..${max}).`);
  }
}

const positiveInt = (value) => Number.isInteger(value) && value > 0;

/** Throws a readable error when data/shop-taxonomy.json is malformed. Returns it unchanged. */
export function validateTaxonomy(taxonomy) {
  if (!taxonomy || typeof taxonomy !== "object") throw new Error("shop taxonomy: not an object.");
  const d = taxonomy.defaults || {};
  band(d.minPrice, d.maxPrice, "shop taxonomy defaults");
  for (const key of ["revalidateSeconds", "listingCacheSeconds", "endingSoonCacheSeconds", "landingLimit", "categoryLimit", "previewLimit", "maxWatchlistCalls"]) {
    if (!positiveInt(d[key])) throw new Error(`shop taxonomy defaults.${key} must be a positive integer.`);
  }
  if (d.revalidateSeconds < 300 || d.endingSoonCacheSeconds < 300 || d.listingCacheSeconds < 300) throw new Error("shop taxonomy: cache and revalidate times must be at least 300 seconds to stay inside eBay API limits.");
  const q = taxonomy.quality || {};
  if (!(q.minSellerFeedbackScore >= 0) || !(q.minSellerFeedbackPercent >= 0 && q.minSellerFeedbackPercent <= 100)) throw new Error("shop taxonomy quality: seller feedback thresholds are required.");
  if (!positiveInt(q.minImages) || !positiveInt(q.maxPerSeller) || !positiveInt(q.maxPerTitle)) throw new Error("shop taxonomy quality: minImages, maxPerSeller and maxPerTitle must be positive integers.");
  const api = taxonomy.api || {};
  if (!/^EBAY_[A-Z]{2}$/.test(api.marketplaceId || "") || !positiveInt(api.limit) || api.limit > 200) throw new Error("shop taxonomy api: marketplaceId and limit (1-200) are required.");
  if (!Array.isArray(taxonomy.excludeKeywords) || !taxonomy.excludeKeywords.length) throw new Error("shop taxonomy: excludeKeywords is required.");
  for (const word of ["reseal", "proxy", "custom", "reprint", "orica", "sleeves", "binder", "toploader", "case", "storage"]) {
    if (!taxonomy.excludeKeywords.includes(word)) throw new Error(`shop taxonomy: excludeKeywords must include "${word}".`);
  }
  const ref = taxonomy.ebayReference || {};
  const cats = ref.categories || {};
  for (const [id, entry] of Object.entries(cats)) {
    if (!/^\d{2,7}$/.test(id) || !["singles", "sealed"].includes(entry?.group) || typeof entry.verify !== "boolean") throw new Error(`shop taxonomy ebayReference.categories.${id}: needs group (singles|sealed) and verify (true|false).`);
  }
  for (const key of ["conditions", "sorts"]) {
    for (const [id, entry] of Object.entries(ref[key] || {})) if (typeof entry?.verify !== "boolean") throw new Error(`shop taxonomy ebayReference.${key}.${id}: verify (true|false) is required.`);
  }
  const storefrontUrl = String(taxonomy.storefront?.url || "");
  const officialStorefront = "https://ebay.com/inf/satoshifinds?mkcid=1&mkrid=711-53200-19255-0&siteid=0&campid=5339268282&toolid=80008&mkevt=1";
  if (storefrontUrl !== officialStorefront) throw new Error(`shop taxonomy storefront.url must be the official EPN storefront link exactly (${officialStorefront}).`);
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
      for (const key of ["title", "intro", "query", "shopKey"]) if (!clean(section[key])) throw new Error(`${sw}: ${key} is required.`);
      if (!BUYING.has(section.buying)) throw new Error(`${sw}: buying must be auction or fixed.`);
      if (!Array.isArray(section.categoryIds) || !section.categoryIds.length || !section.categoryIds.every((id) => cats[id])) throw new Error(`${sw}: categoryIds must list categories from ebayReference.categories.`);
      if (section.conditionIds != null && (!Array.isArray(section.conditionIds) || !section.conditionIds.every((id) => ref.conditions?.[id]))) throw new Error(`${sw}: conditionIds must come from ebayReference.conditions.`);
      if (!ref.sorts?.[section.sort]) throw new Error(`${sw}: sort must come from ebayReference.sorts.`);
      if (!positiveInt(section.show)) throw new Error(`${sw}: show must be a positive integer.`);
      if (section.endWithinHours != null && !positiveInt(section.endWithinHours)) throw new Error(`${sw}: endWithinHours must be a positive integer.`);
      band(section.minPrice ?? d.minPrice, section.maxPrice ?? d.maxPrice, sw);
      if (section.titleExcludeExtra != null && (!Array.isArray(section.titleExcludeExtra) || !section.titleExcludeExtra.every((w) => clean(w)))) throw new Error(`${sw}: titleExcludeExtra must be a list of words.`);
      if (section.watchlist != null) {
        if (!Array.isArray(section.watchlist)) throw new Error(`${sw}: watchlist must be a list.`);
        for (const entry of section.watchlist) {
          if (!clean(entry?.name)) throw new Error(`${sw}: every watchlist entry needs a name.`);
          if (entry.market != null && !(Number(entry.market) > 0)) throw new Error(`${sw} watchlist "${entry.name}": market must be a positive number.`);
        }
        if (section.maxVsMarket != null && !(section.maxVsMarket >= 1)) throw new Error(`${sw}: maxVsMarket must be at least 1.`);
        if (section.watchQuery != null && !section.watchQuery.includes("{name}")) throw new Error(`${sw}: watchQuery must contain {name}.`);
      }
      if (section.guide != null && !SLUG.test(section.guide)) throw new Error(`${sw}: guide must be a blog slug.`);
      if (section.guide != null && !clean(section.guideLabel)) throw new Error(`${sw}: guideLabel is required with guide.`);
      if (!Array.isArray(section.tiles) || !section.tiles.length) throw new Error(`${sw}: at least one fallback tile is required.`);
      for (const tile of section.tiles) {
        if (!clean(tile?.label) || !clean(tile?.query)) throw new Error(`${sw}: every tile needs a label and query.`);
        if (tile.categoryId != null && !/^\d{2,7}$/.test(tile.categoryId)) throw new Error(`${sw} tile "${tile.label}": categoryId must be an eBay category ID.`);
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

/** Category IDs whose eBay reference group is "sealed". */
export function sealedCategoryIds(taxonomy) {
  return new Set(Object.entries(taxonomy.ebayReference?.categories || {}).filter(([, entry]) => entry.group === "sealed").map(([id]) => id));
}

/** Every unconfirmed eBay value (verify: true) the verify script should test. */
export function unverifiedReferences(taxonomy) {
  const ref = taxonomy.ebayReference || {};
  const out = [];
  for (const [id, entry] of Object.entries(ref.categories || {})) if (entry.verify) out.push({ kind: "category", value: id, name: entry.name });
  for (const [id, entry] of Object.entries(ref.conditions || {})) if (entry.verify) out.push({ kind: "condition", value: id, name: entry.name });
  for (const [id, entry] of Object.entries(ref.sorts || {})) if (entry.verify) out.push({ kind: "sort", value: id, name: id });
  if (ref.queryOrSyntax?.verify) out.push({ kind: "query-or", value: ref.queryOrSyntax.example, name: "OR syntax in q" });
  return out;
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

/** image + additionalImages. */
export function imageCount(summary) {
  return (summary?.image?.imageUrl ? 1 : 0) + (Array.isArray(summary?.additionalImages) ? summary.additionalImages.filter((img) => img?.imageUrl).length : 0);
}

/** Larger eBay photo size from a thumbnail URL (s-l225 -> s-l500). */
export function listingPhoto(url) {
  const value = clean(url);
  if (!/^https:\/\/i\.ebayimg\.com\//.test(value)) return "";
  return value.replace(/\/s-l\d+\.(jpg|jpeg|png|webp)$/i, "/s-l500.$1");
}

/** The tagged itemAffiliateWebUrl when it is an https eBay URL, else "". */
export function affiliateWebUrl(summary) {
  const value = clean(summary?.itemAffiliateWebUrl);
  try {
    const url = new URL(value);
    return url.protocol === "https:" && /(^|\.)ebay\.com$/.test(url.hostname) ? url.href : "";
  } catch {
    return "";
  }
}

/** The watchlist entry a title matches: every `must` term (default: every word of the name) present, no `not` term. */
export function watchEntryFor(title, watchlist) {
  if (!watchlist?.length) return null;
  const text = ` ${ascii(title).toLowerCase().replace(/[^a-z0-9#'&.\/-]+/g, " ")} `;
  const has = (term) => text.includes(` ${ascii(term).toLowerCase().trim()}`) || text.includes(ascii(term).toLowerCase().trim());
  for (const entry of watchlist) {
    const must = entry.must?.length ? entry.must : ascii(entry.name).toLowerCase().replace(/\([^)]*\)/g, " ").split(/\s+/).filter((w) => w && w !== "#");
    if (must.every(has) && !(entry.not || []).some(has)) return entry;
  }
  return null;
}

/**
 * Why a Browse item summary is rejected for a section, or "" when it qualifies.
 * rules: { leaves:Set, exclude:RegExp, sectionExclude:RegExp|null, mustMatch, minPrice, maxPrice, buying,
 *          seller:{minPercent,minScore}, minImages, enforceImages, watchlist, maxVsMarket, now, graceMs }
 */
export function shopRejectReason(summary, rules) {
  if (!summary || typeof summary !== "object") return "not an item";
  const options = Array.isArray(summary.buyingOptions) ? summary.buyingOptions : [];
  const isAuction = options.includes("AUCTION");
  const isFixed = options.includes("FIXED_PRICE") || options.includes("BEST_OFFER");
  if (rules.buying === "auction" && !isAuction) return "not an auction";
  if (rules.buying === "fixed" && (!isFixed || isAuction)) return "not Buy It Now";
  if (!legacyId(summary)) return "no item id";
  const leaves = leafIds(summary);
  if (!leaves.length || !leaves.every((id) => rules.leaves.has(id))) return "not a card or sealed category";
  const title = clean(summary.title);
  if (!title) return "no title";
  if (excludedKeyword(title, rules.exclude) || excludedKeyword(title, rules.sectionExclude)) return "excluded keyword";
  if (!matchesCategory(title, rules.mustMatch)) return "off-category title";
  if (!sellerQualifies(summary, rules.seller)) return "seller feedback below bar";
  if (rules.enforceImages !== false && rules.minImages && imageCount(summary) < rules.minImages) return "too few photos";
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
  const watch = watchEntryFor(title, rules.watchlist);
  if (watch?.market && rules.maxVsMarket && price.value > watch.market * rules.maxVsMarket) return "above market cap";
  if (!listingPhoto(summary.image?.imageUrl || summary.thumbnailImages?.[0]?.imageUrl)) return "no photo";
  return "";
}

/** Browse item summary -> the minimal listing the shop renders (no link yet). */
export function toShopListing(summary, sealedIds, watchlist) {
  const options = summary.buyingOptions || [];
  const isAuction = options.includes("AUCTION");
  const itemId = legacyId(summary);
  const price = priceOf(summary, isAuction);
  const grade = gradeFromTitle(summary.title);
  const sealed = leafIds(summary).some((id) => sealedIds?.has(id)) || clean(summary.conditionId) === "1000" && !grade;
  const condition = clean(summary.condition);
  const kind = sealed ? "sealed" : grade || /^graded$/i.test(condition) || clean(summary.conditionId) === "2750" ? "graded" : "raw";
  return {
    itemId,
    title: clean(summary.title),
    image: listingPhoto(summary.image?.imageUrl || summary.thumbnailImages?.[0]?.imageUrl),
    price: price.value,
    currency: price.currency,
    auction: isAuction,
    buyItNow: !isAuction,
    bidCount: isAuction && Number.isFinite(Number(summary.bidCount)) ? Number(summary.bidCount) : null,
    endTime: isAuction ? new Date(Date.parse(summary.itemEndDate)).toISOString() : null,
    grade: grade ? grade.label : null,
    gradeValue: grade ? grade.grade : null,
    kind,
    seller: clean(summary.seller?.username).toLowerCase(),
    watched: Boolean(watchEntryFor(summary.title, watchlist)),
    affiliateUrl: affiliateWebUrl(summary),
    url: `https://www.ebay.com/itm/${itemId}`,
  };
}

/**
 * Listings still buyable at `now`: auctions within `graceMs` of their end are
 * dropped (eBay reuses ended item URLs). Fixed-price listings have no end here.
 * De-duplicated by item ID; order kept.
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

/** At most `maxPerSeller` listings per seller and `maxPerTitle` per identical title, in order. */
export function dedupeListings(listings, { maxPerSeller = 1, maxPerTitle = 2 } = {}) {
  const sellers = new Map();
  const titles = new Map();
  const out = [];
  for (const item of listings || []) {
    const fingerprint = ascii(item.title).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (item.seller && (sellers.get(item.seller) || 0) >= maxPerSeller) continue;
    if ((titles.get(fingerprint) || 0) >= maxPerTitle) continue;
    if (item.seller) sellers.set(item.seller, (sellers.get(item.seller) || 0) + 1);
    titles.set(fingerprint, (titles.get(fingerprint) || 0) + 1);
    out.push(item);
  }
  return out;
}

/** Section order: watchlist matches first (Shop's high-velocity SKUs), then the section's sort. */
export function orderListings(listings, sort) {
  const value = (item) => (sort === "price" ? item.price : sort === "-price" ? -item.price : sort === "endingSoonest" ? Date.parse(item.endTime || "") || Infinity : 0);
  return [...listings].sort((a, b) => Number(b.watched) - Number(a.watched) || (sort === "newlyListed" ? 0 : value(a) - value(b)));
}

/** ISO bound for itemEndDate, rounded up to the hour so request URLs stay cacheable. */
export function endBound(hours, now = Date.now()) {
  const ms = now + hours * 3_600_000;
  return new Date(Math.ceil(ms / 3_600_000) * 3_600_000).toISOString().replace(/\.\d{3}Z$/, "Z");
}

/** Browse API search parameters for one section and one category (one category per request). */
export function browseParams(section, taxonomy, { categoryId = section.categoryIds[0], q = section.query, now = Date.now() } = {}) {
  const range = sectionRange(section, taxonomy.defaults);
  const g = taxonomy.api.globalFilter || {};
  const filters = [`price:[${range.minPrice}..${range.maxPrice}]`, `priceCurrency:${g.priceCurrency || "USD"}`];
  if (g.itemLocationCountry) filters.push(`itemLocationCountry:${g.itemLocationCountry}`);
  if (g.deliveryCountry) filters.push(`deliveryCountry:${g.deliveryCountry}`);
  filters.push(section.buying === "auction" ? "buyingOptions:{AUCTION}" : `buyingOptions:{${(taxonomy.api.fixedBuyingOptions || ["FIXED_PRICE"]).join("|")}}`);
  if (section.conditionIds?.length) filters.push(`conditionIds:{${section.conditionIds.join("|")}}`);
  if (section.endWithinHours) filters.push(`itemEndDate:[..${endBound(section.endWithinHours, now)}]`);
  return new URLSearchParams({ q, category_ids: categoryId, filter: filters.join(","), sort: section.sort, limit: String(taxonomy.api.limit) });
}

/** The extra watchlist searches for a section (capped), as query strings. */
export function watchlistQueries(section, max) {
  if (!section.watchQuery || !section.watchlist?.length) return [];
  return section.watchlist.slice(0, max).map((entry) => section.watchQuery.replace("{name}", entry.name.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim()));
}

/** X-EBAY-C-ENDUSERCTX value so Browse returns itemAffiliateWebUrl tagged with our campaign. */
export function endUserContext(campaignId, referenceId) {
  const id = clean(campaignId);
  if (!/^\d{6,12}$/.test(id)) return "";
  const ref = clean(referenceId).replace(/[^a-z0-9_-]/gi, "-").slice(0, 64);
  return ref ? `affiliateCampaignId=${id},affiliateReferenceId=${ref}` : `affiliateCampaignId=${id}`;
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
  url.searchParams.set("_sacat", tile.categoryId || section.categoryIds[0]);
  url.searchParams.set("_udlo", String(range.minPrice));
  url.searchParams.set("_udhi", String(range.maxPrice));
  if (section.buying === "auction") {
    url.searchParams.set("LH_Auction", "1");
    url.searchParams.set("_sop", "1");
  }
  else url.searchParams.set("LH_BIN", "1");
  return { href: url.href, rel: base.rel, affiliate: base.affiliate, minPrice: range.minPrice, maxPrice: range.maxPrice };
}

export { PRICE_BANDS, GRADE_BANDS, applyShopFilters, formatCountdownShort } from "./shop-format.mjs";

/** Search box input: 2–80 characters, letters, digits and simple punctuation. */
export function cleanSearchQuery(value) {
  const q = ascii(value).replace(/[^\w\s#/&'.-]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
  return q.length >= 2 ? q : "";
}
