/** Use the reviewed photo search when a catalog page features a different item. */
export function baseSetCardSearch(card) {
  return card.catalogSearchQuery || `1999 Pokemon Base Set 1st Edition English ${card.name} ${card.number}/102${card.number === 8 ? " Shadowless" : ""}`;
}

/**
 * Build a keyword search for the collecting target. This describes the request;
 * it does not authenticate, filter, or confirm stock in eBay's returned offers.
 *
 * @param {{ id: string, searchQuery: string }} path
 * @param {{ card?: { number: number, name: string, catalogSearchQuery?: string }, grade?: "any" | "PSA 8" | "PSA 9" | "PSA 10" | "CGC", setSize?: "102" | "103" }} [choices]
 */
export function buildBuyingDeskQuery(path, choices = {}) {
  const { card, grade = "any", setSize = "103" } = choices;
  if (path.id === "raw-card" || path.id === "graded-card") {
    return [
      card ? baseSetCardSearch(card) : "1999 Pokemon Base Set 1st Edition English",
      path.id === "raw-card" ? "raw" : grade === "any" ? "graded" : grade,
    ].filter(Boolean).join(" ");
  }
  if (path.id === "complete-set") {
    return `Pokemon 1999 Base Set 1st Edition English complete set ${setSize}`;
  }
  return path.searchQuery;
}

/**
 * Change only the keywords in a trusted search URL supplied by the central
 * affiliate helper. Preserve campaign, placement, sort and sold-result fields.
 * URLSearchParams keeps special characters inside the query value.
 *
 * @param {string} href
 * @param {string} query
 */
export function withEbaySearchQuery(href, query) {
  const url = new URL(href);
  url.searchParams.set("_nkw", query);
  return url.href;
}
