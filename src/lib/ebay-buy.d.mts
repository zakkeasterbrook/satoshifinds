export type EbayBuyGrades = Record<string, string>;

export type EbayBuyButton = {
  label: string;
  query: string;
  tcgplayerUrl?: string;
  tcgplayerProductId?: string;
};

export type AmazonProductType = "sealed" | "book" | "display";

export type EbayBuyConfig = {
  off?: boolean;
  replace?: boolean;
  raw?: string;
  graded?: string;
  grades?: EbayBuyGrades;
  buttons?: EbayBuyButton[];
  tcgplayerUrl?: string;
  tcgplayerProductId?: string;
  amazonAsin?: string;
  productType?: AmazonProductType;
};

export type EbayBuyLink = {
  href: string;
  affiliate: boolean;
  rel: string;
  query: string;
  slug?: string;
  position?: string;
};

export function normalizeGradeLabel(value: unknown): string;
export function isRawGrade(label: unknown): boolean;
export function joinGradeQuery(gradedQuery: string, gradeLabel: unknown): string;
export function queryForGrade(config: EbayBuyConfig | null | undefined, gradeLabel: unknown): string;
export function parseEbayBuy(value: unknown, name?: string): EbayBuyConfig | undefined;
export function isPriceByGradeTable(headers: unknown[] | null | undefined): boolean;
export function isMainPriceTable(headers: unknown[] | null | undefined): boolean;
export function splitArticleIntro(content: string | null | undefined): { intro: string; rest: string };
export function splitBuyBoxSlots(content: string | null | undefined): { disclosure: string; mid: string; rest: string; afterTable: boolean };
export function buttonLabelForToken(label: unknown, query: string, line?: string): string;
export function extractEbayBuyTokens(markdown: string | null | undefined): EbayBuyButton[];
export function resolveBuyButtons(config: EbayBuyConfig | null | undefined, markdown: string | null | undefined): EbayBuyButton[];
export function ebayBuyLink(
  query: string,
  tags?: string | { slug?: string; position?: string },
  env?: Record<string, string | undefined>,
): EbayBuyLink;
export function tcgplayerDestination(button?: EbayBuyButton | null, config?: EbayBuyConfig | null): string;
export function tcgplayerBuyLink(
  button: EbayBuyButton | null | undefined,
  tags?: { slug?: string; position?: string },
  config?: EbayBuyConfig | null,
  env?: Record<string, string | undefined>,
): { href: string; affiliate: boolean; program: string; rel: string; slug: string; position: string };
export const AMAZON_PRODUCT_TYPES: readonly ["sealed", "book", "display"];
export function isAmazonProductType(value: unknown): value is AmazonProductType;
export function amazonBuyLink(
  config?: EbayBuyConfig | null,
): { href: string; affiliate: boolean; program: string; rel: string; asin: string } | null;
