// Which posts are price guides, newest first. Pure so node --test can cover it.

/** A post is a price guide when it carries the "Price guide" tag or its slug says price/value guide. */
export function isPriceGuide(post) {
  if ((post.tags || []).some((tag) => String(tag).toLowerCase() === "price guide")) return true;
  return /(?:^|-)(?:price-guide|value-guide)(?:-|$)|-value$/.test(post.slug || "");
}

function sortKey(post) {
  return post.updated || post.date || "";
}

/** Price guides sorted newest first (by date, then updated, then title). */
export function getPriceGuides(posts) {
  return posts
    .filter(isPriceGuide)
    .sort((a, b) => (b.date || "").localeCompare(a.date || "") || sortKey(b).localeCompare(sortKey(a)) || (a.title || "").localeCompare(b.title || ""));
}
