export const SITEMAP_IDS: string[];
export const ARCHIVE_PREFIXES: string[];
export function sitemapGroup(pathname: string): "guides" | "archive";
export function sitemapGroupOfUrl(url: string): "guides" | "archive";
export function latestLastModified(entries: { lastModified?: Date | string }[]): Date | undefined;
export function childSitemapUrl(origin: string, id: string): string;
export function sitemapIndexXml(origin: string, children: { id: string; lastModified?: Date | string }[]): string;
export function sharedLastModProblems(entries: { lastModified?: Date | string }[], maxShared?: number): string[];
