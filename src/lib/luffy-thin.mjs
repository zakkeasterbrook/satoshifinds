// Thin Luffy card files: every record in the file lacks a printed card number
// ("Number unlisted"). They stay live and linked, but are noindex,follow and out
// of the sitemap until they are enriched with a number, image evidence and source.
// Spec: seo/webdev-fixes.md P0-5 (b).

export const UNLISTED_NUMBER = "Number unlisted";

export function isThinLuffyFile(file) {
  const records = file?.records || [];
  return records.length > 0 && records.every((record) => !record.number || record.number.trim() === UNLISTED_NUMBER);
}
