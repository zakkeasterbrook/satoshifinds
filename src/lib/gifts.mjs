/**
 * Gift-guide landing helpers. Featured posts are those tagged
 * "Gift guide" or "gifts". Optional giftAges / giftBudgets frontmatter
 * place a post into the age and budget sections on /gifts.
 * The header link and home banner appear only during December
 * in America/New_York.
 */

import { tagSlug } from "./blog-publish.mjs";

export const GIFT_TIME_ZONE = "America/New_York";
export const GIFT_SEASON_REVALIDATE_SECONDS = 3600;

/** Canonical tag plus a short alias. Matching is done after tagSlug(). */
export const GIFT_GUIDE_TAG_SLUGS = Object.freeze(["gift-guide", "gifts"]);

export const GIFT_AGES = Object.freeze([
  Object.freeze({ id: "young-kids", label: "Young kids (about 6+)" }),
  Object.freeze({ id: "tweens", label: "Tweens" }),
  Object.freeze({ id: "teens", label: "Teens" }),
  Object.freeze({ id: "adults", label: "Adults" }),
  Object.freeze({ id: "all-ages", label: "Any age" }),
]);

export const GIFT_BUDGETS = Object.freeze([
  Object.freeze({ id: "under-25", label: "Under $25" }),
  Object.freeze({ id: "under-50", label: "Under $50" }),
  Object.freeze({ id: "under-100", label: "Under $100" }),
  Object.freeze({ id: "100-plus", label: "$100 and up" }),
]);

export const GIFT_AGE_IDS = Object.freeze(GIFT_AGES.map((item) => item.id));
export const GIFT_BUDGET_IDS = Object.freeze(GIFT_BUDGETS.map((item) => item.id));

const AGE_SET = new Set(GIFT_AGE_IDS);
const BUDGET_SET = new Set(GIFT_BUDGET_IDS);

export function isDecemberInNewYork(now = new Date()) {
  const instant = now instanceof Date ? now : new Date(now);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: GIFT_TIME_ZONE,
    month: "numeric",
  }).formatToParts(instant);
  return parts.find((part) => part.type === "month")?.value === "12";
}

export function isGiftGuideTag(tag) {
  return GIFT_GUIDE_TAG_SLUGS.includes(tagSlug(tag));
}

export function isGiftGuidePost(post) {
  return Array.isArray(post?.tags) && post.tags.some(isGiftGuideTag);
}

/**
 * Validate a list of age or budget IDs. Unknown values throw so typos
 * fail the content check and the build. Returns unique IDs in the
 * canonical band order.
 */
export function parseGiftIds(value, allowed, field, source) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    throw new Error(`${source}: ${field} must be a list of strings.`);
  }
  const allowedSet = allowed instanceof Set ? allowed : new Set(allowed);
  const seen = new Set();
  for (const raw of value) {
    const id = String(raw).trim();
    if (!id) continue;
    if (!allowedSet.has(id)) {
      const valid = [...allowedSet].join(", ");
      throw new Error(`${source}: ${field} value "${id}" is not recognized. Use one of: ${valid}.`);
    }
    seen.add(id);
  }
  return [...allowedSet].filter((id) => seen.has(id));
}

export function parseGiftAges(value, source) {
  return parseGiftIds(value, AGE_SET, "giftAges", source);
}

export function parseGiftBudgets(value, source) {
  return parseGiftIds(value, BUDGET_SET, "giftBudgets", source);
}

export function getGiftGuidePosts(posts) {
  return (posts || []).filter(isGiftGuidePost);
}

export function groupPostsByGiftBand(posts, bands, field) {
  return bands.map((band) => ({
    id: band.id,
    label: band.label,
    posts: (posts || []).filter((post) => Array.isArray(post[field]) && post[field].includes(band.id)),
  }));
}
