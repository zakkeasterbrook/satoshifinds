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
  normalizeProgramKey,
  programId,
  isProgramApproved,
  ebayLink,
  ebaySoldLink,
  withEbayPlacement,
  buildAffiliateLink,
  resolveAffiliatePlaceholders,
  isEbayComUrl,
  isEbayStorefrontUrl,
  affiliateEbayLink,
  rewriteEbayUrlsInMarkdown,
  renderedEbayHrefs,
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
