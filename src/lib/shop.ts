/**
 * /shop data layer: the typed taxonomy (data/shop-taxonomy.json) and live
 * eBay listings from the Browse API, reusing the OAuth token from
 * src/lib/live-auctions.ts (PR #104). Without EBAY_CLIENT_ID and
 * EBAY_CLIENT_SECRET nothing is fetched and every row shows its curated
 * affiliate search tiles instead.
 *
 * API budget: one Browse request per row, cached in the Next data cache for
 * defaults.revalidateSeconds (600 s). The landing page shares the Pokémon
 * rows and each category's "ending soon" row with the category pages (same
 * request URL), so the whole store is at most ~24 distinct requests per
 * window, about 3,500 a day at the worst case, inside the Browse API's
 * default 5,000 calls a day.
 */
import { cache } from "react";
import taxonomyJson from "../../data/shop-taxonomy.json";
import { AFFILIATE_REL, buildAffiliateLink, withEbayPlacement } from "./affiliates";
import { browseToken, isLiveAuctionSourceConfigured } from "./live-auctions";
import {
  browseParams,
  buildExcludePattern,
  fallbackSearchLink,
  filterLiveListings,
  sectionRange,
  shopRejectReason,
  toShopListing,
  validateTaxonomy,
  type ShopCategory,
  type ShopListing,
  type ShopSection,
  type ShopTaxonomy,
} from "./shop-core.mjs";

export type { ShopCategory, ShopSection, ShopListing } from "./shop-core.mjs";

export const taxonomy = validateTaxonomy(taxonomyJson as unknown as ShopTaxonomy);
export const shopDefaults = taxonomy.defaults;
export const shopCategories: ShopCategory[] = taxonomy.categories;
export const pokemonCategory = shopCategories[0];
export const otherCategories = shopCategories.slice(1);
export const shopStorefront = taxonomy.storefront;
export const SHOP_REVALIDATE = shopDefaults.revalidateSeconds;

export const getShopCategory = (slug: string) => shopCategories.find((category) => category.slug === slug);
export const shopCategoryPath = (category: ShopCategory) => `/shop/${category.slug}`;
export const sectionAnchor = (category: ShopCategory, section: ShopSection) => `${category.slug}-${section.id}`;

/** Search categories the /api/shop-search route may query (never supplies). */
export const SEARCHABLE = shopCategories.map((category) => ({
  slug: category.slug,
  label: category.label,
  categoryId: category.sections.find((section) => section.id !== "ending-soon")?.categoryId || category.sections[0].categoryId,
  mustMatch: category.mustMatch,
  leaves: [...new Set(category.sections.flatMap((section) => section.leaves))],
}));

const exclude = buildExcludePattern(taxonomy.excludeKeywords);
const sealedLeaves = new Set(Object.entries(taxonomy.leafGroups).filter(([name]) => /sealed/i.test(name)).flatMap(([, ids]) => ids));
const leafSet = (names: string[]) => new Set(names.flatMap((name) => taxonomy.leafGroups[name] || []));

/** Auctions this close to their end are left off cached pages; the client hides the rest at their end time. */
export const SHOP_END_GRACE_MS = 5 * 60_000;

/** What client components render: listing plus its EPN link. */
export type ShopListingView = Omit<ShopListing, "url"> & { href: string; rel: string };

export function isShopLive() {
  return isLiveAuctionSourceConfigured();
}

function toView(listing: ShopListing, placement: string): ShopListingView {
  const { url, ...rest } = listing;
  const link = withEbayPlacement(buildAffiliateLink("ebay", url), `${placement}-${listing.itemId}`);
  return { ...rest, href: link.href, rel: AFFILIATE_REL };
}

async function browse(params: URLSearchParams): Promise<unknown[]> {
  const bearer = await browseToken();
  const response = await fetch(`https://api.ebay.com/buy/browse/v1/item_summary/search?${params}`, {
    headers: { Authorization: `Bearer ${bearer}`, "X-EBAY-C-MARKETPLACE-ID": (process.env.EBAY_MARKETPLACE_ID || "").trim() || "EBAY_US" },
    next: { revalidate: SHOP_REVALIDATE, tags: ["shop-listings"] },
  });
  if (!response.ok) throw new Error(`eBay Browse returned ${response.status}`);
  const body = (await response.json()) as { itemSummaries?: unknown[] };
  return body.itemSummaries || [];
}

type Rules = { leaves: Set<string>; mustMatch: string[]; minPrice: number; maxPrice: number; buying: ShopSection["buying"] };

export function qualify(items: unknown[], rules: Rules, now = Date.now()): ShopListing[] {
  const seller = { minPercent: shopDefaults.minSellerFeedbackPercent, minScore: shopDefaults.minSellerFeedbackScore };
  return items
    .filter((item) => !shopRejectReason(item, { ...rules, exclude, seller, now, graceMs: SHOP_END_GRACE_MS }))
    .map((item) => toShopListing(item, sealedLeaves));
}

/** One batched Browse request per row; the same URL is shared by every page that shows the row. */
const fetchSection = cache(async (categorySlug: string, sectionId: string): Promise<ShopListing[]> => {
  if (!isShopLive()) return [];
  const category = getShopCategory(categorySlug);
  const section = category?.sections.find((item) => item.id === sectionId);
  if (!category || !section) return [];
  try {
    const items = await browse(browseParams(section, shopDefaults, { limit: 50 }));
    const range = sectionRange(section, shopDefaults);
    return qualify(items, { leaves: leafSet(section.leaves), mustMatch: category.mustMatch, buying: section.buying, ...range });
  } catch (error) {
    console.error(`Shop ${categorySlug}/${sectionId}: ${(error as Error).message}`);
    return [];
  }
});

export async function getSectionListings(category: ShopCategory, section: ShopSection, limit: number): Promise<ShopListingView[]> {
  const listings = await fetchSection(category.slug, section.id);
  return filterLiveListings(listings, Date.now(), { graceMs: SHOP_END_GRACE_MS, limit }).map((item) => toView(item, `shop-${category.slug}-${section.id}`));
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
  const params = new URLSearchParams({
    q: query,
    category_ids: target.categoryId,
    filter: `price:[${shopDefaults.minPrice}..10000],priceCurrency:USD,buyingOptions:{FIXED_PRICE|AUCTION}`,
    limit: "50",
  });
  const items = await browse(params);
  const listings = qualify(items, { leaves: leafSet(target.leaves), mustMatch: target.mustMatch, buying: "any", minPrice: shopDefaults.minPrice, maxPrice: 10000 });
  return filterLiveListings(listings, Date.now(), { graceMs: SHOP_END_GRACE_MS, limit: 24 }).map((item) => toView(item, `shop-search-${target.slug}`));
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
