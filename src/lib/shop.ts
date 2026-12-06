/**
 * /shop data layer: the typed taxonomy (data/shop-taxonomy.json) and live
 * eBay listings from the Browse API, reusing the OAuth token from
 * src/lib/live-auctions.ts (PR #104). Without EBAY_CLIENT_ID and
 * EBAY_CLIENT_SECRET nothing is fetched and every row shows its curated
 * affiliate search tiles instead.
 *
 * API budget (every Browse call sends X-EBAY-C-ENDUSERCTX so itemAffiliateWebUrl
 * comes back tagged with our campaign): each row is one request per category ID
 * plus up to defaults.maxWatchlistCalls named-SKU requests, 58 distinct requests
 * across the whole store. Auction rows cache for 600 s, other rows for 1,800 s
 * (Shop's 30-minute TTL), and pages share requests (same URL), so the worst case
 * is about 7 x 144 + 51 x 48 = 3,456 calls a day, plus about 170 extra from the
 * hourly itemEndDate bound, inside the Browse API's default 5,000 calls a day.
 */
import { cache } from "react";
import taxonomyJson from "../../data/shop-taxonomy.json";
import { AFFILIATE_REL, buildAffiliateLink, withEbayPlacement } from "./affiliates";
import { browseToken, isLiveAuctionSourceConfigured } from "./live-auctions";
import {
  browseParams,
  buildExcludePattern,
  dedupeListings,
  endUserContext,
  fallbackSearchLink,
  filterLiveListings,
  orderListings,
  sealedCategoryIds,
  sectionRange,
  shopRejectReason,
  toShopListing,
  validateTaxonomy,
  watchlistQueries,
  type ShopCategory,
  type ShopListing,
  type ShopSection,
  type ShopTaxonomy,
  type WatchEntry,
} from "./shop-core.mjs";

export type { ShopCategory, ShopSection, ShopListing } from "./shop-core.mjs";

export const taxonomy = validateTaxonomy(taxonomyJson as unknown as ShopTaxonomy);
export const shopDefaults = taxonomy.defaults;
export const shopCategories: ShopCategory[] = taxonomy.categories;
export const pokemonCategory = shopCategories[0];
export const otherCategories = shopCategories.slice(1);
export const shopStorefront = taxonomy.storefront;

export const getShopCategory = (slug: string) => shopCategories.find((category) => category.slug === slug);
export const shopCategoryPath = (category: ShopCategory) => `/shop/${category.slug}`;
export const sectionAnchor = (category: ShopCategory, section: ShopSection) => `${category.slug}-${section.id}`;

/** Search targets for /api/shop-search: each category's card and sealed leaf categories (never supplies). */
export const SEARCHABLE = shopCategories.map((category) => {
  const ids = [...new Set(category.sections.flatMap((section) => section.categoryIds))];
  return { slug: category.slug, label: category.label, categoryId: ids.find((id) => taxonomy.ebayReference.categories[id]?.group === "singles") || ids[0], mustMatch: category.mustMatch, leaves: ids };
});

const exclude = buildExcludePattern(taxonomy.excludeKeywords);
const sealedIds = sealedCategoryIds(taxonomy);

/** Auctions this close to their end are left off cached pages; the client hides the rest at their end time. */
export const SHOP_END_GRACE_MS = 5 * 60_000;

/** What client components render: listing plus its outbound link. */
export type ShopListingView = Omit<ShopListing, "url" | "affiliateUrl" | "seller" | "watched"> & { href: string; rel: string };

export function isShopLive() {
  return isLiveAuctionSourceConfigured();
}

/** Prefer eBay's own itemAffiliateWebUrl (tagged via X-EBAY-C-ENDUSERCTX); fall back to the EPN helper. */
function toView(listing: ShopListing, placement: string): ShopListingView {
  const { url, affiliateUrl, seller: _seller, watched: _watched, ...rest } = listing;
  void _seller;
  void _watched;
  const href = affiliateUrl || withEbayPlacement(buildAffiliateLink("ebay", url), `${placement}-${listing.itemId}`).href;
  return { ...rest, href, rel: AFFILIATE_REL };
}

/** One Browse request. Cached in the Next data cache for `revalidate` seconds, keyed by URL and headers. */
async function browse(params: URLSearchParams, reference: string, revalidate: number): Promise<unknown[]> {
  const bearer = await browseToken();
  const headers: Record<string, string> = { Authorization: `Bearer ${bearer}`, "X-EBAY-C-MARKETPLACE-ID": (process.env.EBAY_MARKETPLACE_ID || "").trim() || taxonomy.api.marketplaceId };
  const context = endUserContext(process.env.NEXT_PUBLIC_EBAY_CAMPAIGN_ID, `${taxonomy.api.affiliateReferencePrefix}${reference}`);
  if (context) headers["X-EBAY-C-ENDUSERCTX"] = context;
  const response = await fetch(`https://api.ebay.com/buy/browse/v1/item_summary/search?${params}`, {
    headers,
    next: { revalidate, tags: ["shop-listings"] },
  });
  if (!response.ok) throw new Error(`eBay Browse returned ${response.status}`);
  const body = (await response.json()) as { itemSummaries?: unknown[] };
  return body.itemSummaries || [];
}

type Rules = { leaves: Set<string>; mustMatch: string[]; minPrice: number; maxPrice: number; buying: ShopSection["buying"]; sectionExclude?: RegExp | null; watchlist?: WatchEntry[]; maxVsMarket?: number };

/** Quality gates (Shop's config): seller 500+/99%+, photos, excludes, price band and market cap, applied after the fetch. */
export function qualify(items: unknown[], rules: Rules, now = Date.now()): ShopListing[] {
  const q = taxonomy.quality;
  // Apply the photo-count gate only when the response reports additionalImages at all.
  const enforceImages = items.some((item) => Array.isArray((item as { additionalImages?: unknown[] })?.additionalImages));
  return items
    .filter((item) => !shopRejectReason(item, { ...rules, exclude, seller: { minPercent: q.minSellerFeedbackPercent, minScore: q.minSellerFeedbackScore }, minImages: q.minImages, enforceImages, now, graceMs: SHOP_END_GRACE_MS }))
    .map((item) => toShopListing(item, sealedIds, rules.watchlist));
}

/** Batched requests for one row: its query per category ID plus up to maxWatchlistCalls named-SKU searches. Shared by every page that shows the row. */
const fetchSection = cache(async (categorySlug: string, sectionId: string): Promise<ShopListing[]> => {
  if (!isShopLive()) return [];
  const category = getShopCategory(categorySlug);
  const section = category?.sections.find((item) => item.id === sectionId);
  if (!category || !section) return [];
  const revalidate = section.buying === "auction" ? shopDefaults.endingSoonCacheSeconds : shopDefaults.listingCacheSeconds;
  const queries = [section.query, ...watchlistQueries(section, shopDefaults.maxWatchlistCalls)];
  const requests = section.categoryIds.flatMap((categoryId, index) => (index === 0 ? queries : [section.query]).map((q) => browseParams(section, taxonomy, { categoryId, q })));
  const results = await Promise.allSettled(requests.map((params) => browse(params, section.shopKey, revalidate)));
  const items = results.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
  for (const result of results) if (result.status === "rejected") console.error(`Shop ${categorySlug}/${sectionId}: ${(result.reason as Error).message}`);
  const range = sectionRange(section, shopDefaults);
  const listings = qualify(items, {
    leaves: new Set(section.categoryIds),
    mustMatch: category.mustMatch,
    buying: section.buying,
    sectionExclude: buildExcludePattern(section.titleExcludeExtra || []),
    watchlist: section.watchlist,
    maxVsMarket: section.maxVsMarket,
    ...range,
  });
  const unique = filterLiveListings(listings, Date.now(), { graceMs: SHOP_END_GRACE_MS });
  return dedupeListings(orderListings(unique, section.sort), { maxPerSeller: taxonomy.quality.maxPerSeller, maxPerTitle: taxonomy.quality.maxPerTitle });
});

/** `limit` caps the row (landing preview); the row never shows more than its configured `show`. */
export async function getSectionListings(category: ShopCategory, section: ShopSection, limit: number): Promise<ShopListingView[]> {
  const listings = await fetchSection(category.slug, section.id);
  return filterLiveListings(listings, Date.now(), { graceMs: SHOP_END_GRACE_MS, limit: Math.min(limit, section.show) }).map((item) => toView(item, `shop-${category.slug}-${section.id}`));
}

export type TileView = { label: string; href: string; rel: string; minPrice: number; maxPrice: number; auction: boolean };

export function sectionTiles(category: ShopCategory, section: ShopSection): TileView[] {
  return section.tiles.map((tile, index) => {
    const link = fallbackSearchLink(tile, section, shopDefaults, `shop-${category.slug}-${section.id}-tile-${index + 1}`);
    return { label: tile.label, href: link.href, rel: link.rel === "noopener" ? "nofollow noopener" : link.rel, minPrice: link.minPrice, maxPrice: link.maxPrice, auction: section.buying === "auction" };
  });
}

/** Live search for the search box (server route only). */
export async function searchListings(slug: string, query: string): Promise<ShopListingView[]> {
  const target = SEARCHABLE.find((item) => item.slug === slug) || SEARCHABLE[0];
  const section = { id: "search", shopKey: `search_${target.slug}`, title: "", intro: "", buying: "fixed", query, categoryIds: [target.categoryId], minPrice: shopDefaults.minPrice, maxPrice: 10000, sort: "newlyListed", show: 24, tiles: [] } as ShopSection;
  const items = await browse(browseParams(section, taxonomy), section.shopKey, 600);
  const listings = qualify(items, { leaves: new Set(target.leaves), mustMatch: target.mustMatch, buying: "fixed", minPrice: shopDefaults.minPrice, maxPrice: 10000 });
  return dedupeListings(filterLiveListings(listings, Date.now(), { graceMs: SHOP_END_GRACE_MS, limit: 48 }), taxonomy.quality).slice(0, 24).map((item) => toView(item, `shop-search-${target.slug}`));
}

/** Guides that link to a shop row, and the "Shop live listings" link back from each guide. */
export function shopLinkForGuide(slug: string): { href: string; label: string } | null {
  for (const category of shopCategories) {
    for (const section of category.sections) {
      if (section.guide === slug) return { href: `${shopCategoryPath(category)}#${sectionAnchor(category, section)}`, label: `${category.label}: ${section.title}` };
    }
  }
  return null;
}

/** Guide link for a row, only when that post is published (so a staged guide never 404s). */
export function guideForSection(section: ShopSection, visibleSlugs: Set<string>) {
  if (!section.guide || !visibleSlugs.has(section.guide)) return null;
  return { href: `/blog/${section.guide}`, title: section.guideLabel || section.title };
}
