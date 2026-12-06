/**
 * Central affiliate config for Satoshi Finds.
 * Each program maps to a NEXT_PUBLIC_* env var. When that var is blank, link
 * builders return a plain (non-affiliate) destination URL. Partner IDs are
 * never hardcoded.
 */
export {
  AFFILIATE_REL,
  PROGRAM_KEYS,
  PROGRAMS,
  TCGPLAYER_AFFILIATE_BASE,
  TCGPLAYER_SEARCH_URL,
  EBAY_STOREFRONT_URL,
  AMAZON_TAG,
  AMAZON_ASIN_PATTERN,
  AMAZON_ASSOCIATE_DISCLOSURE,
  CLICK_SOURCE_STORAGE_KEY,
  CLICK_SOURCES,
  normalizeProgramKey,
  programId,
  isProgramApproved,
  ebayLink,
  ebaySoldLink,
  withEbayPlacement,
  withAffiliateTags,
  buildAffiliateLink,
  buildTcgplayerLink,
  tcgplayerCanonicalUrl,
  tcgplayerSearchUrl,
  normalizeAmazonAsin,
  buildAmazonLink,
  ebayStorefrontLink,
  resolveAffiliatePlaceholders,
  isEbayComUrl,
  isEbayStorefrontUrl,
  affiliateEbayLink,
  rewriteEbayUrlsInMarkdown,
  renderedEbayHrefs,
  normalizeAffiliateToken,
  pageSlugFromPath,
  mapClickSource,
  resolveClickSource,
  numberedPosition,
  affiliateLinkAttrs,
} from "./affiliates-core.mjs";

export type ProgramKey = "ebay" | "bcw" | "ultrapro" | "tcgplayer" | "buyee" | "amazon";

export type ProgramDefinition = {
  key: ProgramKey;
  name: string;
  network: string;
  envVar: string;
  defaultUrl: string;
};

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
