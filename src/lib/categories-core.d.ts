export const NAMED_HUB_IDS: readonly ["pokemon", "one-piece", "spongebob", "sports-cards"];
export const HUB_IDS: readonly ["pokemon", "one-piece", "spongebob", "sports-cards", "other"];

export type NamedHubId = (typeof NAMED_HUB_IDS)[number];
export type HubId = (typeof HUB_IDS)[number];

export const HUB_ALIASES: Record<HubId, readonly string[]>;
export const HUB_CATEGORY_LABELS: Record<HubId, string>;

export type BlogHubRef = {
  category?: HubId;
  tags?: string[];
};

export function normalize(value: string): string;
export function matchesAlias(value: string, category: HubId): boolean;
export function resolveHubCategory(value: string): HubId | null;
export function allowedCategoryHint(): string;
export function parseBlogCategory(value: unknown, source: string): HubId | undefined;
export function labelsBelongToHub(category: HubId, labels?: string[]): boolean;
export function blogBelongsToHub(category: HubId, post: BlogHubRef): boolean;
