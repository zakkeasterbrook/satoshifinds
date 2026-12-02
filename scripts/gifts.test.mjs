import test from "node:test";
import assert from "node:assert/strict";

import {
  GIFT_AGES,
  GIFT_AGE_IDS,
  GIFT_BUDGETS,
  GIFT_BUDGET_IDS,
  getGiftGuidePosts,
  groupPostsByGiftBand,
  isDecemberInNewYork,
  isGiftGuidePost,
  isGiftGuideTag,
  parseGiftAges,
  parseGiftBudgets,
} from "../src/lib/gifts.mjs";

function atNewYork(isoUtc) {
  return new Date(isoUtc);
}

test("isDecemberInNewYork is true for the whole of December, Eastern Time", () => {
  // 2026-12-01 00:00 EST = 05:00 UTC
  assert.equal(isDecemberInNewYork(atNewYork("2026-12-01T05:00:00Z")), true);
  assert.equal(isDecemberInNewYork(atNewYork("2026-12-15T17:00:00Z")), true);
  // 2026-12-31 23:59:59 EST = 2027-01-01 04:59:59 UTC
  assert.equal(isDecemberInNewYork(atNewYork("2027-01-01T04:59:59Z")), true);
});

test("isDecemberInNewYork is false outside December, Eastern Time", () => {
  // 2026-11-30 23:59:59 EST = 2026-12-01 04:59:59 UTC (still November in New York)
  assert.equal(isDecemberInNewYork(atNewYork("2026-12-01T04:59:59Z")), false);
  // 2027-01-01 00:00 EST = 05:00 UTC
  assert.equal(isDecemberInNewYork(atNewYork("2027-01-01T05:00:00Z")), false);
  assert.equal(isDecemberInNewYork(atNewYork("2026-07-04T16:00:00Z")), false);
});

test("Gift guide and gifts tags both qualify a post, other tags do not", () => {
  assert.equal(isGiftGuideTag("Gift guide"), true);
  assert.equal(isGiftGuideTag("gift guide"), true);
  assert.equal(isGiftGuideTag("gifts"), true);
  assert.equal(isGiftGuideTag("Gifts"), true);
  assert.equal(isGiftGuideTag("Pokémon"), false);
  assert.equal(isGiftGuideTag("Buying guide"), false);
  assert.equal(isGiftGuidePost({ tags: ["Pokémon", "Gift guide"] }), true);
  assert.equal(isGiftGuidePost({ tags: ["gifts"] }), true);
  assert.equal(isGiftGuidePost({ tags: ["Pokémon", "Buying guide"] }), false);
  assert.equal(isGiftGuidePost({ tags: [] }), false);
});

test("parseGiftAges and parseGiftBudgets keep canonical order and drop duplicates", () => {
  assert.deepEqual(parseGiftAges(["teens", "young-kids", "teens"], "test.md"), ["young-kids", "teens"]);
  assert.deepEqual(parseGiftBudgets(["100-plus", "under-25"], "test.md"), ["under-25", "100-plus"]);
  assert.deepEqual(parseGiftAges(undefined, "test.md"), []);
  assert.deepEqual(parseGiftBudgets(null, "test.md"), []);
});

test("unknown giftAges or giftBudgets IDs throw a clear error", () => {
  assert.throws(() => parseGiftAges(["6-8"], "guide.md"), /guide\.md: giftAges value "6-8"/);
  assert.throws(() => parseGiftBudgets(["25-50"], "guide.md"), /guide\.md: giftBudgets value "25-50"/);
  assert.throws(() => parseGiftAges("young-kids", "guide.md"), /guide\.md: giftAges must be a list of strings/);
});

test("getGiftGuidePosts and groupPostsByGiftBand only use tagged posts and known bands", () => {
  const posts = [
    { slug: "a", tags: ["Gift guide"], giftAges: ["young-kids", "tweens"], giftBudgets: ["under-25"] },
    { slug: "b", tags: ["gifts"], giftAges: ["teens"], giftBudgets: ["under-100", "100-plus"] },
    { slug: "c", tags: ["Pokémon"], giftAges: ["adults"], giftBudgets: ["under-50"] },
    { slug: "d", tags: ["Gift guide"], giftAges: [], giftBudgets: [] },
  ];
  const featured = getGiftGuidePosts(posts);
  assert.deepEqual(featured.map((post) => post.slug), ["a", "b", "d"]);

  const byAge = groupPostsByGiftBand(featured, GIFT_AGES, "giftAges");
  assert.deepEqual(byAge.map((band) => band.id), [...GIFT_AGE_IDS]);
  assert.deepEqual(byAge.find((band) => band.id === "young-kids").posts.map((post) => post.slug), ["a"]);
  assert.deepEqual(byAge.find((band) => band.id === "tweens").posts.map((post) => post.slug), ["a"]);
  assert.deepEqual(byAge.find((band) => band.id === "teens").posts.map((post) => post.slug), ["b"]);
  assert.deepEqual(byAge.find((band) => band.id === "adults").posts, []);
  assert.deepEqual(byAge.find((band) => band.id === "all-ages").posts, []);

  const byBudget = groupPostsByGiftBand(featured, GIFT_BUDGETS, "giftBudgets");
  assert.deepEqual(byBudget.map((band) => band.id), [...GIFT_BUDGET_IDS]);
  assert.deepEqual(byBudget.find((band) => band.id === "under-25").posts.map((post) => post.slug), ["a"]);
  assert.deepEqual(byBudget.find((band) => band.id === "under-50").posts, []);
  assert.deepEqual(byBudget.find((band) => band.id === "under-100").posts.map((post) => post.slug), ["b"]);
  assert.deepEqual(byBudget.find((band) => band.id === "100-plus").posts.map((post) => post.slug), ["b"]);
});
