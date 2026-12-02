/**
 * Related-post ranking for the blog. Shared-tag count first, then the same
 * category, then recency. Visibility uses the existing publish helper so
 * production hides drafts and future-dated posts at render time.
 */

import { isPubliclyVisible, tagSlug } from "./blog-publish.mjs";

export const RELATED_BLOG_POST_LIMIT = 3;

function tagSet(post) {
  return new Set((post.tags || []).map((tag) => tagSlug(tag)).filter(Boolean));
}

export function sharedTagCount(post, other) {
  if (!post || !other) return 0;
  const theirs = tagSet(other);
  let count = 0;
  for (const tag of tagSet(post)) {
    if (theirs.has(tag)) count += 1;
  }
  return count;
}

export function sameCategory(post, other) {
  const left = tagSlug(post?.category || "");
  const right = tagSlug(other?.category || "");
  return Boolean(left) && left === right;
}

export function compareRelatedBlogPosts(current, a, b) {
  const tagDiff = sharedTagCount(current, b) - sharedTagCount(current, a);
  if (tagDiff !== 0) return tagDiff;
  const categoryDiff = Number(sameCategory(current, b)) - Number(sameCategory(current, a));
  if (categoryDiff !== 0) return categoryDiff;
  return b.date.localeCompare(a.date) || String(a.title || "").localeCompare(String(b.title || ""));
}

/**
 * Rank other visible posts for `current`. When none share a tag, falls back
 * to the most recent visible posts. Returns at most `limit` posts (default 3).
 * Pass `now` and `env` through to the publish helper.
 */
export function getRelatedBlogPosts(current, posts, options = {}) {
  const limit = options.limit ?? RELATED_BLOG_POST_LIMIT;
  const candidates = (posts || []).filter((post) => {
    if (!post || post.slug === current.slug) return false;
    return isPubliclyVisible(post, options);
  });
  if (!candidates.length || limit <= 0) return [];

  const tagged = candidates.filter((post) => sharedTagCount(current, post) > 0);
  const pool = tagged.length > 0 ? tagged : candidates;
  return [...pool].sort((a, b) => compareRelatedBlogPosts(current, a, b)).slice(0, limit);
}
