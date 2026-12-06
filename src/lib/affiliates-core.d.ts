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
  options?: { env?: AffiliateEnv; source?: string; placement?: string },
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
  options?: { env?: AffiliateEnv; source?: string; placement?: string },
): string[];
