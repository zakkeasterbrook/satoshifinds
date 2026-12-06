export type EbayBuyGrades = Record<string, string>;

export type EbayBuyConfig = {
  raw: string;
  graded?: string;
  grades?: EbayBuyGrades;
};

export type EbayBuyLink = {
  href: string;
  affiliate: boolean;
  rel: string;
  query: string;
};

export function normalizeGradeLabel(value: unknown): string;
export function isRawGrade(label: unknown): boolean;
export function joinGradeQuery(gradedQuery: string, gradeLabel: unknown): string;
export function queryForGrade(config: EbayBuyConfig | null | undefined, gradeLabel: unknown): string;
export function parseEbayBuy(value: unknown, name?: string): EbayBuyConfig | undefined;
export function isPriceByGradeTable(headers: unknown[] | null | undefined): boolean;
export function splitArticleIntro(content: string | null | undefined): { intro: string; rest: string };
export function ebayBuyLink(
  query: string,
  placement?: string,
  env?: Record<string, string | undefined>,
): EbayBuyLink;
