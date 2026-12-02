export type ParsedBlogLink = {
  slug: string;
  hash: string;
  search: string;
  pathname: string;
};

export type ExtractedBlogLink = ParsedBlogLink & { href: string };

export type BlogLinkCatalogEntry = {
  slug: string;
  date: string;
  draft?: boolean;
};

export type BlogLinkState = {
  kind: "not-internal" | "missing" | "live" | "unpublished";
  linked?: boolean;
  hint?: "coming soon" | "Scheduled" | "Draft" | null;
  post?: BlogLinkCatalogEntry;
  slug?: string;
  hash?: string;
  search?: string;
  pathname?: string;
};

export function parseInternalBlogLink(href: string, options?: { origin?: string }): ParsedBlogLink | null;
export function extractMarkdownHrefs(markdown: string): string[];
export function extractInternalBlogLinks(markdown: string, options?: { origin?: string }): ExtractedBlogLink[];
export function findBrokenInternalBlogLinks(
  markdown: string,
  knownSlugs: Iterable<string> | Set<string>,
  source: string,
  options?: { origin?: string },
): string[];
export function internalBlogLinkState(
  href: string,
  catalog: Iterable<BlogLinkCatalogEntry> | Map<string, BlogLinkCatalogEntry>,
  options?: { now?: Date; env?: Record<string, string | undefined>; origin?: string },
): BlogLinkState;
