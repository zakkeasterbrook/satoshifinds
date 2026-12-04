export const TITLE_SUFFIX: " | Satoshi Finds";
export const TITLE_MAX: 60;
export const DESCRIPTION_MIN: 70;
export const DESCRIPTION_MAX: 160;
export const INDEXABLE_ITEM_MINIMUM: 3;
export const INDEXABLE_ITEM_MINIMUM_BY_ROUTE: { "/gifts": 2 };

export const PROJECT_SEO_TITLES: Record<string, string>;
export const CHECKLIST_SEO_TITLES: Record<string, string>;

export function indexableItemMinimum(path?: string): number;
export function isIndexableCount(count: number, path?: string): boolean;
export function alreadyHasTitleSuffix(title: string): boolean;
export function fitSiteTitle(title: string, max?: number): string;
export function clampDescription(text: string, min?: number, max?: number): string;
export function pikachuVariantClause(card: {
  title?: string;
  note?: string;
  variants?: string[];
}): string;
export function pikachuRecordHeading(card: {
  id?: string;
  title?: string;
  note?: string;
  variants?: string[];
}): string;
export function pikachuRecordSources(card: { sources?: string[]; back?: { sources?: string[] } | null }): string[];
export function pikachuRecordDescription(card: {
  id?: string;
  title?: string;
  note?: string;
  variants?: string[];
  kind?: string;
  language?: string;
  year?: number;
  date?: string;
}): string;
export function carddassRecordHeading(card: { id?: string; title?: string }): string;
export function carddassRecordDescription(card: {
  id?: string;
  title?: string;
  part?: number;
  prism?: boolean;
  itoh?: boolean;
}): string;
export function researchProjectHeading(project: { slug?: string; title?: string }): string;
export function researchCardHeading(
  card: { title?: string },
  project: { slug?: string; title?: string },
): string;
export function researchCardDescription(
  card: { title?: string; number?: string; id?: string; note?: string },
  project: { slug?: string; title?: string; excerpt?: string },
): string;
export function checklistHeading(checklist: { slug?: string; title?: string }): string;
export function checklistDescription(checklist: {
  slug?: string;
  title?: string;
  cards?: unknown[];
}): string;
export function notFoundMetadataInput(): {
  title: string;
  description: string;
};
