export const AFFILIATE_REL: "sponsored nofollow noopener";
export const PROGRAM_KEYS: readonly ["ebay", "bcw", "ultrapro", "tcgplayer", "buyee", "amazon"];

export type ProgramKey = (typeof PROGRAM_KEYS)[number];

export type ProgramDefinition = {
  key: ProgramKey;
  name: string;
  network: string;
  envVar: string;
  defaultUrl: string;
};

export const PROGRAMS: Record<ProgramKey, ProgramDefinition>;

export type AffiliateEnv = Record<string, string | undefined>;

export type AffiliateLinkResult = {
  href: string;
  affiliate: boolean;
  program: ProgramKey;
  rel: string;
};

export type PlaceholderResult = {
  content: string;
  urls: string[];
  hasAffiliates: boolean;
};

export function normalizeProgramKey(value: string): ProgramKey | null;
export function programId(program: ProgramKey, env?: AffiliateEnv): string;
export function isProgramApproved(program: string, env?: AffiliateEnv): boolean;
export function ebayLink(query: string, env?: AffiliateEnv): AffiliateLinkResult;
export function ebaySoldLink(query: string, env?: AffiliateEnv): AffiliateLinkResult;
export function buildAffiliateLink(programKey: string, destination?: string, env?: AffiliateEnv): AffiliateLinkResult;
export function resolveAffiliatePlaceholders(
  markdown: string,
  options?: { env?: AffiliateEnv; source?: string; placement?: string; slug?: string },
): PlaceholderResult;

export function withEbayPlacement(result: AffiliateLinkResult, placement: string): AffiliateLinkResult;
export function isEbayComUrl(value: string): boolean;
export function isEbayStorefrontUrl(value: string): boolean;
export function affiliateEbayLink(
  destination: string,
  placement?: string,
  env?: AffiliateEnv,
): AffiliateLinkResult & { skipped: boolean };
export function rewriteEbayUrlsInMarkdown(markdown: string, placement?: string, env?: AffiliateEnv): string;
export function renderedEbayHrefs(
  markdown: string,
  options?: { env?: AffiliateEnv; source?: string; placement?: string; slug?: string },
): string[];

export const TCGPLAYER_AFFILIATE_BASE: "https://partner.tcgplayer.com/yZYLab";
export const TCGPLAYER_SEARCH_URL: "https://www.tcgplayer.com/search/all/product";
export const EBAY_STOREFRONT_URL: "https://www.ebay.com/inf/satoshifinds";
export const AMAZON_TAG: "satoshifinds-20";
export const AMAZON_ASIN_PATTERN: RegExp;
export const AMAZON_ASSOCIATE_DISCLOSURE: "As an Amazon Associate I earn from qualifying purchases.";
export const CLICK_SOURCE_STORAGE_KEY: "satoshifinds:click_source:v1";
export const CLICK_SOURCES: readonly ["x", "ig", "fb", "organic", "direct"];

export type ClickSource = (typeof CLICK_SOURCES)[number];
export type AffiliateRetailer = "ebay" | "tcgplayer" | "amazon";
export type AffiliateTags = { slug?: string; position?: string };

export function normalizeAffiliateToken(value: unknown, max?: number): string;
export function pageSlugFromPath(pathname: string): string;
export function mapClickSource(input?: { utmSource?: string; referrer?: string }): ClickSource;
export function resolveClickSource(input?: {
  search?: string;
  referrer?: string;
  storage?: { getItem(key: string): string | null; setItem(key: string, value: string): void };
}): ClickSource;
export function numberedPosition(base: string, index: number): string;
export function tcgplayerCanonicalUrl(target: string): string;
export function tcgplayerSearchUrl(query: string): string;
export function normalizeAmazonAsin(value: unknown): string;
export function buildAmazonLink(asin: string): AffiliateLinkResult & { asin: string };
export function buildTcgplayerLink(targetUrl?: string, tags?: AffiliateTags, env?: AffiliateEnv): AffiliateLinkResult & { slug: string; position: string };
export function withAffiliateTags(result: AffiliateLinkResult, tags?: AffiliateTags): AffiliateLinkResult & { slug: string; position: string };
export function affiliateLinkAttrs(input: {
  retailer: AffiliateRetailer;
  item?: string;
  position?: string;
  slug?: string;
}): {
  "data-affiliate": AffiliateRetailer;
  "data-affiliate-item": string;
  "data-affiliate-position": string;
  "data-affiliate-slug"?: string;
};
export function ebayStorefrontLink(tags?: AffiliateTags, env?: AffiliateEnv): AffiliateLinkResult & { slug: string; position: string };
