/**
 * Live eBay auction lots behind a small data-adapter interface.
 *
 * Today's adapter is the eBay Browse API (buyingOptions:{AUCTION}, itemEndDate,
 * currentBidPrice). It needs two server-only environment variables from an
 * approved eBay developer keyset (production):
 *   EBAY_CLIENT_ID      App ID (Client ID)
 *   EBAY_CLIENT_SECRET  Cert ID (Client Secret)
 * Without them every surface shows its empty state and nothing is fetched.
 * No eBay HTML is scraped.
 */
import { cache } from "react";
import { AFFILIATE_REL } from "./affiliates";
import {
  articlePriceRange,
  categoriesForQuery,
  compsForTitle,
  filterActiveLots,
  pickArticleLots,
  rejectReason,
  SEARCH_CATEGORIES,
  toLot,
  type LiveLot,
  affiliateLotLink,
} from "./live-auctions-core.mjs";
import { formatSalePrice, displaySaleDate, type NotableSale } from "./notable-sales.mjs";
import { getNotableSales } from "./sales";
import { ENDING_SOON_CONFIG as CONFIG } from "./ending-soon-config";
import { affiliateWebUrl, endUserContext } from "./shop-core.mjs";

export type AuctionQuery = {
  q: string;
  categoryIds: string[];
  /** Ignore lots whose current bid is below this (USD). */
  minBid: number;
  /** Ignore lots whose current bid is above this (USD). */
  maxBid?: number;
  /** Only auctions ending within this many hours. */
  endWithinHours: number;
  /** Seconds the upstream response may be cached. */
  revalidate: number;
};

export interface LiveAuctionSource {
  id: string;
  /** Shown in the page footer note. */
  label: string;
  configured(): boolean;
  search(query: AuctionQuery): Promise<LiveLot[]>;
}

/** Sourced comp attached to a lot (server-side, from data/notable-sales.json). */
export type LotComp = {
  id: string;
  price: string;
  grade: string;
  venue: string;
  date: string;
  sourceUrl: string;
  sourceLabel: string;
  article: string;
};

/** What the client components render. `href` is already an EPN link with customid=<slug>-<position>. */
export type LotView = Omit<LiveLot, "url" | "affiliateUrl"> & { href: string; rel: string; comps: LotComp[]; slug: string; position: string };

/** Ended lots are dropped a minute early so a link never lands on a closed auction. */
export const END_GRACE_MS = 60_000;

const env = (key: string) => (process.env[key] || "").trim();

// ---------------------------------------------------------------- eBay Browse
let token: { value: string; expiresAt: number } | null = null;

export async function browseToken(): Promise<string> {
  if (token && token.expiresAt > Date.now() + 60_000) return token.value;
  const credentials = Buffer.from(`${env("EBAY_CLIENT_ID")}:${env("EBAY_CLIENT_SECRET")}`).toString("base64");
  const response = await fetch("https://api.ebay.com/identity/v1/oauth2/token", {
    method: "POST",
    headers: { Authorization: `Basic ${credentials}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", scope: "https://api.ebay.com/oauth/api_scope" }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`eBay OAuth returned ${response.status}`);
  const body = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!body.access_token) throw new Error("eBay OAuth returned no access token");
  token = { value: body.access_token, expiresAt: Date.now() + (body.expires_in || 7200) * 1000 };
  return token.value;
}

/** Upper bound for itemEndDate, rounded up to the hour so the request URL stays cacheable. */
function endBound(hours: number) {
  const ms = Date.now() + hours * 3_600_000;
  return new Date(Math.ceil(ms / 3_600_000) * 3_600_000).toISOString().replace(/\.\d{3}Z$/, "Z");
}

export const ebayBrowseSource: LiveAuctionSource = {
  id: "ebay-browse",
  label: "eBay Browse API",
  configured: () => Boolean(env("EBAY_CLIENT_ID") && env("EBAY_CLIENT_SECRET")),
  async search(query) {
    const bearer = await browseToken();
    const results = await Promise.all(query.categoryIds.map(async (categoryId) => {
      const params = new URLSearchParams({
        q: query.q,
        category_ids: categoryId,
        filter: `buyingOptions:{AUCTION},itemEndDate:[..${endBound(query.endWithinHours)}],price:[${query.minBid}..${query.maxBid ?? ""}],priceCurrency:USD`,
        sort: "endingSoonest",
        limit: "100",
      });
      const response = await fetch(`https://api.ebay.com/buy/browse/v1/item_summary/search?${params}`, {
        headers: {
          Authorization: `Bearer ${bearer}`,
          "X-EBAY-C-MARKETPLACE-ID": env("EBAY_MARKETPLACE_ID") || "EBAY_US",
          // Tags itemAffiliateWebUrl with our EPN campaign (eBay Browse API end-user context).
          ...(endUserContext(env("NEXT_PUBLIC_EBAY_CAMPAIGN_ID"), "ending-soon") ? { "X-EBAY-C-ENDUSERCTX": endUserContext(env("NEXT_PUBLIC_EBAY_CAMPAIGN_ID"), "ending-soon") } : {}),
        },
        next: { revalidate: query.revalidate, tags: ["live-auctions"] },
      });
      if (!response.ok) throw new Error(`eBay Browse returned ${response.status} for "${query.q}"`);
      const body = (await response.json()) as { itemSummaries?: unknown[] };
      return (body.itemSummaries || []).filter((item) => !rejectReason(item, { minBid: query.minBid, maxBid: query.maxBid })).map((item) => ({ ...toLot(item), affiliateUrl: affiliateWebUrl(item) }));
    }));
    return results.flat();
  },
};

/** The active adapter. Swap or extend here (e.g. a second marketplace) without touching pages. */
export const liveAuctionSource: LiveAuctionSource = ebayBrowseSource;

export function isLiveAuctionSourceConfigured() {
  return liveAuctionSource.configured();
}

async function safeSearch(query: AuctionQuery): Promise<LiveLot[]> {
  if (!liveAuctionSource.configured()) return [];
  try {
    return await liveAuctionSource.search(query);
  } catch (error) {
    console.error(`Live auctions: ${(error as Error).message}`);
    return [];
  }
}


// ---------------------------------------------------------------- views
function compsFor(title: string, sales: NotableSale[]): LotComp[] {
  return compsForTitle(title, sales).map((sale) => ({
    id: sale.id,
    price: formatSalePrice(sale.price, sale.currency),
    grade: sale.grade,
    venue: sale.venue,
    date: sale.dateLabel || displaySaleDate(sale.date),
    sourceUrl: sale.sourceUrl,
    sourceLabel: sale.sourceLabel,
    article: sale.article,
  }));
}

/** `visibleArticles`: slugs of published posts, so comps never link an unpublished article. */
export function toLotViews(lots: LiveLot[], tags: { slug: string; position?: string }, visibleArticles: Set<string>): LotView[] {
  if (!lots.length) return [];
  const sales = getNotableSales().filter((sale) => visibleArticles.has(sale.article));
  const slug = tags.slug;
  return lots.map(({ url, affiliateUrl, ...lot }, index) => {
    // Prefer eBay's tagged itemAffiliateWebUrl, then apply customid=<slug>-<position>.
    const link = affiliateLotLink(affiliateUrl || url, slug, index, undefined, tags.position);
    return { ...lot, href: link.href, rel: link.rel || AFFILIATE_REL, comps: compsFor(lot.title, sales), slug: link.slug, position: link.position };
  });
}

// ---------------------------------------------------------------- surfaces
/** Searches behind /ending-soon (src/lib/ending-soon-config.ts): Pokémon singles and sealed product. */
export const ENDING_SOON_QUERIES: AuctionQuery[] = CONFIG.queries.map((q) => ({
  q, categoryIds: [SEARCH_CATEGORIES.ccg], minBid: CONFIG.minPrice, maxBid: CONFIG.maxPrice, endWithinHours: CONFIG.endWithinHours, revalidate: 300,
}));

export const ENDING_SOON_LIMIT = CONFIG.limit;

/** De-duplicated per request so generateMetadata and the page share one fetch. */
export const getEndingSoonLots = cache(async (): Promise<LiveLot[]> => {
  const batches = await Promise.all(ENDING_SOON_QUERIES.map(safeSearch));
  return filterActiveLots(batches.flat(), Date.now(), { graceMs: END_GRACE_MS, limit: ENDING_SOON_LIMIT });
});

export const ARTICLE_LOT_LIMIT = CONFIG.articleLimit;

/** Card or sealed lots for an article's "Live on eBay" module. Optional frontmatter liveEbayPriceMin / liveEbayPriceMax override the $30–$500 default. */
export async function getArticleLots(q: string, post?: { liveEbayPriceMin?: number; liveEbayPriceMax?: number }): Promise<LiveLot[]> {
  if (!q) return [];
  const range = articlePriceRange(post, { minPrice: CONFIG.minPrice, maxPrice: CONFIG.maxPrice });
  // One category per article query and a 30-minute cache keep upstream calls well inside eBay's daily quota.
  const lots = await safeSearch({ q, categoryIds: categoriesForQuery(q).slice(0, 1), minBid: range.minPrice, maxBid: range.maxPrice, endWithinHours: 72, revalidate: 1800 });
  const active = filterActiveLots(lots, Date.now(), { graceMs: END_GRACE_MS });
  return pickArticleLots(active, range, { limit: ARTICLE_LOT_LIMIT, minCount: CONFIG.articleMin });
}
