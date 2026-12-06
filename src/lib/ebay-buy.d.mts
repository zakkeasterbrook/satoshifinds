export type EbayBuyGrades = Record<string, string>;

export type EbayBuyButton = {
  label: string;
  query: string;
  tcgplayerUrl?: string;
  tcgplayerProductId?: string;
  tcgplayerPrinting?: string;
  tcgplayerName?: string;
  pagePrinting?: string;
};

export type EbayBuyConfig = {
  off?: boolean;
  replace?: boolean;
  raw?: string;
  graded?: string;
  grades?: EbayBuyGrades;
  buttons?: EbayBuyButton[];
  tcgplayerUrl?: string;
  tcgplayerProductId?: string;
  tcgplayerPrinting?: string;
  tcgplayerName?: string;
  pagePrinting?: string;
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
export function normalizePrinting(value: unknown): string;
export function isFirstOrShadowlessPrinting(value: unknown): boolean;
export function isUnlimitedPrinting(value: unknown): boolean;
export function tcgplayerExactIdAllowed(productPrinting?: string, pagePrinting?: string): boolean;
export function inferButtonPrinting(button?: EbayBuyButton | null): string;
export function tcgplayerPagePrinting(button?: EbayBuyButton | null, config?: EbayBuyConfig | null): string;
export function tcgplayerHasExactId(button?: EbayBuyButton | null, config?: EbayBuyConfig | null): boolean;
export function shortenCardName(value: unknown): string;
export function tcgplayerCardName(button?: EbayBuyButton | null, config?: EbayBuyConfig | null): string;
export function tcgplayerButtonLabel(button?: EbayBuyButton | null, config?: EbayBuyConfig | null): string;
export function tcgplayerDestination(button?: EbayBuyButton | null, config?: EbayBuyConfig | null): string;
export function tcgplayerBuyLink(
  button: EbayBuyButton | null | undefined,
  tags?: { slug?: string; position?: string },
  config?: EbayBuyConfig | null,
  env?: Record<string, string | undefined>,
): { href: string; affiliate: boolean; program: string; rel: string; slug: string; position: string };
