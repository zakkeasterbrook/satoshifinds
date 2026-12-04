/**
 * Editorial selection for the blog index and homepage: the featured story,
 * the "Latest market news" strip, and the remaining posts for the grid.
 *
 * Visibility goes through the same publish helper as every other public
 * surface, so production hides drafts and future-dated posts at render time.
 *
 * News posts are identified by the tag "Market news" (or "News"), compared by
 * tag slug, so "market-news" style spellings also match.
 */

import { isPubliclyVisible, tagSlug } from "./blog-publish.mjs";

export const NEWS_TAG_SLUGS = ["market-news", "news"];
export const NEWS_STRIP_LIMIT = 3;

export function isNewsPost(post) {
  return (post?.tags || []).some((tag) => NEWS_TAG_SLUGS.includes(tagSlug(tag)));
}

function byNewest(a, b) {
  return b.date.localeCompare(a.date) || String(a.title || "").localeCompare(String(b.title || ""));
}

/**
 * Featured story: the newest post marked `featured: true`; otherwise the
 * newest post. Among posts sharing the newest date, a post with a hero image
 * wins so the hero never falls back to the placeholder when a photo exists.
 * `posts` must already be visible.
 */
export function pickFeaturedPost(posts) {
  const sorted = [...(posts || [])].sort(byNewest);
  const flagged = sorted.find((post) => post.featured === true);
  if (flagged) return flagged;
  if (!sorted.length) return undefined;
  const newestDate = sorted[0].date;
  const sameDay = sorted.filter((post) => post.date === newestDate);
  return sameDay.find((post) => post.heroImage) || sorted[0];
}

/** The most recent news posts, newest first. `posts` must already be visible. */
export function pickNewsPosts(posts, limit = NEWS_STRIP_LIMIT) {
  return [...(posts || [])].sort(byNewest).filter(isNewsPost).slice(0, Math.max(0, limit));
}

/**
 * Everything the editorial layout needs from the full post list.
 * `rest` is every visible post except the featured one, newest first.
 */
export function getEditorialLayout(posts, options = {}) {
  const visible = (posts || []).filter((post) => isPubliclyVisible(post, options)).sort(byNewest);
  const featured = pickFeaturedPost(visible);
  const news = pickNewsPosts(visible, options.newsLimit ?? NEWS_STRIP_LIMIT);
  const rest = visible.filter((post) => post !== featured);
  return { featured, news, rest, visible };
}
