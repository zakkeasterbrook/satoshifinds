export const GIFT_TIME_ZONE: "America/New_York";
export const GIFT_SEASON_REVALIDATE_SECONDS: 3600;
export const GIFT_GUIDE_TAG_SLUGS: readonly ["gift-guide", "gifts"];

export type GiftAgeId = "young-kids" | "tweens" | "teens" | "adults" | "all-ages";
export type GiftBudgetId = "under-25" | "under-50" | "under-100" | "100-plus";

export type GiftBand<Id extends string = string> = {
  id: Id;
  label: string;
};

export const GIFT_AGES: readonly GiftBand<GiftAgeId>[];
export const GIFT_BUDGETS: readonly GiftBand<GiftBudgetId>[];
export const GIFT_AGE_IDS: readonly GiftAgeId[];
export const GIFT_BUDGET_IDS: readonly GiftBudgetId[];

export function isDecemberInNewYork(now?: Date | string | number): boolean;
export function isGiftGuideTag(tag: string): boolean;
export function isGiftGuidePost(post: { tags?: string[] } | null | undefined): boolean;
export function parseGiftIds(
  value: unknown,
  allowed: Iterable<string>,
  field: string,
  source: string,
): string[];
export function parseGiftAges(value: unknown, source: string): GiftAgeId[];
export function parseGiftBudgets(value: unknown, source: string): GiftBudgetId[];
export function getGiftGuidePosts<T extends { tags?: string[] }>(posts: T[] | null | undefined): T[];
export function groupPostsByGiftBand<T>(
  posts: T[] | null | undefined,
  bands: readonly GiftBand[],
  field: string,
): { id: string; label: string; posts: T[] }[];
