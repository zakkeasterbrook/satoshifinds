import test from "node:test";
import assert from "node:assert/strict";

import {
  RELATED_BLOG_POST_LIMIT,
  sharedTagCount,
  sameCategory,
  getRelatedBlogPosts,
} from "../src/lib/blog-related.mjs";

function post(overrides) {
  return {
    slug: "post",
    title: "Post",
    date: "2026-01-01",
    tags: [],
    draft: false,
    ...overrides,
  };
}

const now = new Date("2026-12-02T17:00:00-05:00");
const production = { now, env: { VERCEL_ENV: "production" } };
const preview = { now, env: { VERCEL_ENV: "preview" } };

const current = post({
  slug: "storage-guide",
  title: "How to store vintage cards",
  date: "2026-12-05",
  tags: ["Pokémon", "Storage"],
  category: "Guides",
});

test("sharedTagCount counts unique overlapping tags, ignoring accents and case", () => {
  assert.equal(sharedTagCount(current, post({ tags: ["pokemon", "Binders"] })), 1);
  assert.equal(sharedTagCount(current, post({ tags: ["Pokémon", "storage", "How-to"] })), 2);
  assert.equal(sharedTagCount(current, post({ tags: ["Gift guide"] })), 0);
  assert.equal(sharedTagCount(current, post({ tags: ["Pokémon", "Pokémon"] })), 1);
});

test("sameCategory is true only when both posts have the same category", () => {
  assert.equal(sameCategory(current, post({ category: "guides" })), true);
  assert.equal(sameCategory(current, post({ category: "Price guides" })), false);
  assert.equal(sameCategory(current, post({})), false);
  assert.equal(sameCategory(post({ slug: "a" }), post({ slug: "b" })), false);
});

test("ranks by shared tag count, then same category, then recency", () => {
  const oneTagOlder = post({
    slug: "sleeves",
    title: "Sleeves",
    date: "2026-11-03",
    tags: ["Pokémon", "Supplies"],
    category: "Guides",
  });
  const oneTagNewerOtherCategory = post({
    slug: "fakes",
    title: "Spot fakes",
    date: "2026-11-14",
    tags: ["Pokémon", "Authentication"],
    category: "Buying",
  });
  const twoTagsOlder = post({
    slug: "binders",
    title: "Binders",
    date: "2026-11-01",
    tags: ["Storage", "Pokémon"],
    category: "Buying",
  });
  const oneTagSameCategoryNewer = post({
    slug: "display",
    title: "Display cases",
    date: "2026-11-12",
    tags: ["Pokémon"],
    category: "Guides",
  });

  const ranked = getRelatedBlogPosts(current, [
    oneTagOlder,
    oneTagNewerOtherCategory,
    twoTagsOlder,
    oneTagSameCategoryNewer,
  ], production);

  assert.deepEqual(
    ranked.map((item) => item.slug),
    ["binders", "display", "sleeves"],
  );
  assert.equal(ranked.length, RELATED_BLOG_POST_LIMIT);
});

test("a same-category post outranks a newer post in another category when tag counts match", () => {
  const sameCategoryOlder = post({
    slug: "sleeves",
    title: "Sleeves",
    date: "2026-11-03",
    tags: ["Pokémon"],
    category: "Guides",
  });
  const otherCategoryNewer = post({
    slug: "fakes",
    title: "Spot fakes",
    date: "2026-11-14",
    tags: ["Pokémon"],
    category: "Buying",
  });
  const ranked = getRelatedBlogPosts(current, [otherCategoryNewer, sameCategoryOlder], production);
  assert.deepEqual(ranked.map((item) => item.slug), ["sleeves", "fakes"]);
});

test("when tag counts and category match, the newer post comes first", () => {
  const older = post({
    slug: "older",
    title: "Older",
    date: "2026-11-01",
    tags: ["Pokémon"],
    category: "Guides",
  });
  const newer = post({
    slug: "newer",
    title: "Newer",
    date: "2026-11-20",
    tags: ["Pokémon"],
    category: "Guides",
  });
  const ranked = getRelatedBlogPosts(current, [older, newer], production);
  assert.deepEqual(ranked.map((item) => item.slug), ["newer", "older"]);
});

test("excludes the current post", () => {
  const other = post({ slug: "other", tags: ["Pokémon"], date: "2026-11-01" });
  const ranked = getRelatedBlogPosts(current, [current, other], production);
  assert.deepEqual(ranked.map((item) => item.slug), ["other"]);
});

test("in production, drafts and future-dated posts are excluded at the given now", () => {
  const live = post({ slug: "live", tags: ["Pokémon"], date: "2026-11-01" });
  const draft = post({ slug: "draft", tags: ["Pokémon", "Storage"], date: "2026-01-15", draft: true });
  const scheduled = post({ slug: "scheduled", tags: ["Pokémon", "Storage"], date: "2026-12-14" });
  const ranked = getRelatedBlogPosts(current, [live, draft, scheduled], production);
  assert.deepEqual(ranked.map((item) => item.slug), ["live"]);
});

test("in preview, drafts and scheduled posts stay in the ranking", () => {
  const live = post({ slug: "live", tags: ["Pokémon"], date: "2026-11-01" });
  const draft = post({ slug: "draft", tags: ["Pokémon", "Storage"], date: "2026-01-15", draft: true });
  const scheduled = post({ slug: "scheduled", tags: ["Pokémon", "Storage"], date: "2026-12-14" });
  const ranked = getRelatedBlogPosts(current, [live, draft, scheduled], preview);
  assert.deepEqual(ranked.map((item) => item.slug), ["scheduled", "draft", "live"]);
});

test("a scheduled post enters the list once now passes its New York publish time", () => {
  const live = post({ slug: "live", tags: ["Storage"], date: "2026-11-01" });
  const scheduled = post({ slug: "scheduled", tags: ["Storage", "Pokémon"], date: "2026-12-05" });
  const before = getRelatedBlogPosts(current, [live, scheduled], {
    now: new Date("2026-12-04T23:59:00-05:00"),
    env: { VERCEL_ENV: "production" },
  });
  const after = getRelatedBlogPosts(current, [live, scheduled], {
    now: new Date("2026-12-05T00:00:01-05:00"),
    env: { VERCEL_ENV: "production" },
  });
  assert.deepEqual(before.map((item) => item.slug), ["live"]);
  assert.deepEqual(after.map((item) => item.slug), ["scheduled", "live"]);
});

test("falls back to the most recent visible posts when nothing shares a tag", () => {
  const older = post({ slug: "older", title: "Older", date: "2026-10-01", tags: ["Grading"] });
  const newer = post({ slug: "newer", title: "Newer", date: "2026-11-01", tags: ["Buyee"] });
  const middle = post({ slug: "middle", title: "Middle", date: "2026-10-15", tags: ["Display"] });
  const ranked = getRelatedBlogPosts(current, [older, newer, middle], production);
  assert.deepEqual(ranked.map((item) => item.slug), ["newer", "middle", "older"]);
});

test("does not fill with untagged posts when at least one post shares a tag", () => {
  const tagged = post({ slug: "tagged", tags: ["Storage"], date: "2026-10-01" });
  const recent = post({ slug: "recent", tags: ["Grading"], date: "2026-11-20" });
  const ranked = getRelatedBlogPosts(current, [tagged, recent], production);
  assert.deepEqual(ranked.map((item) => item.slug), ["tagged"]);
});

test("returns an empty list when there are no other visible posts", () => {
  assert.deepEqual(getRelatedBlogPosts(current, [], production), []);
  assert.deepEqual(getRelatedBlogPosts(current, [current], production), []);
  const onlyDraft = post({ slug: "draft", tags: ["Pokémon"], date: "2026-01-15", draft: true });
  assert.deepEqual(getRelatedBlogPosts(current, [onlyDraft], production), []);
});

test("never returns more than three posts", () => {
  const posts = [1, 2, 3, 4, 5].map((n) =>
    post({ slug: `post-${n}`, title: `Post ${n}`, date: `2026-11-0${n}`, tags: ["Pokémon"] }),
  );
  const ranked = getRelatedBlogPosts(current, posts, production);
  assert.equal(ranked.length, 3);
  assert.deepEqual(ranked.map((item) => item.slug), ["post-5", "post-4", "post-3"]);
});
