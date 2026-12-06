import test from "node:test";
import assert from "node:assert/strict";
import {
  compsForTitle,
  deriveArticleQuery,
  ebayPhoto,
  filterActiveLots,
  formatCountdown,
  formatEndTimeET,
  legacyItemId,
  rejectReason,
  toLot,
} from "../src/lib/live-auctions-core.mjs";

const NOW = Date.parse("2026-12-05T22:00:00Z");
const lot = (itemId, minutesFromNow) => ({ itemId, endTime: new Date(NOW + minutesFromNow * 60_000).toISOString() });

test("lots past their end time are removed at request time", () => {
  const lots = [lot("111111111111", -5), lot("222222222222", 30), lot("333333333333", 0)];
  assert.deepEqual(filterActiveLots(lots, NOW).map((l) => l.itemId), ["222222222222"]);
});

test("a lot ending exactly now is treated as ended, not live", () => {
  assert.equal(filterActiveLots([lot("444444444444", 0)], NOW).length, 0);
});

test("the grace period drops lots about to end so a link never lands on a closed auction", () => {
  const lots = [lot("111111111111", 0.5), lot("222222222222", 2)];
  assert.deepEqual(filterActiveLots(lots, NOW, { graceMs: 60_000 }).map((l) => l.itemId), ["222222222222"]);
});

test("filtering is relative to the clock it is given: a cached list re-filtered later loses its ended lots", () => {
  const lots = [lot("111111111111", 10), lot("222222222222", 90)];
  assert.equal(filterActiveLots(lots, NOW).length, 2);
  assert.deepEqual(filterActiveLots(lots, NOW + 11 * 60_000).map((l) => l.itemId), ["222222222222"]);
  assert.equal(filterActiveLots(lots, new Date(NOW + 91 * 60_000)).length, 0);
});

test("active lots are sorted by end time, de-duplicated and limited; malformed ones are dropped", () => {
  const lots = [lot("3", 50), lot("1", 10), lot("2", 20), lot("1", 10), { itemId: "9", endTime: "not a date" }, { endTime: lot("x", 5).endTime }];
  assert.deepEqual(filterActiveLots(lots, NOW, { limit: 2 }).map((l) => l.itemId), ["1", "2"]);
});

test("countdown text never shows time left once the auction has ended", () => {
  assert.equal(formatCountdown(0), "Ended");
  assert.equal(formatCountdown(-1000), "Ended");
  assert.equal(formatCountdown(NaN), "Ended");
  assert.equal(formatCountdown(65_000), "1m 05s");
  assert.equal(formatCountdown(3 * 3_600_000 + 12 * 60_000), "3h 12m");
  assert.equal(formatCountdown(2 * 86_400_000 + 4 * 3_600_000), "2d 4h");
});

test("end times are labelled in Eastern Time", () => {
  assert.equal(formatEndTimeET("2026-12-06T02:41:00Z"), "Sat, Dec 5, 9:41 PM ET");
  assert.equal(formatEndTimeET("2026-07-04T16:00:00Z"), "Sat, Jul 4, 12:00 PM ET");
});

const summary = (overrides = {}) => ({
  itemId: "v1|123456789012|0",
  title: "1999 Pokemon Base Set 1st Edition Charizard Holo #4 PSA 8",
  buyingOptions: ["AUCTION"],
  leafCategoryIds: ["183454"],
  itemEndDate: "2026-12-06T01:00:00.000Z",
  currentBidPrice: { value: "1250.00", currency: "USD" },
  bidCount: 14,
  image: { imageUrl: "https://i.ebayimg.com/images/g/abc/s-l225.jpg" },
  ...overrides,
});

test("only card and sealed auctions qualify; gear, supplies and non-auctions are rejected", () => {
  assert.equal(rejectReason(summary()), "");
  assert.equal(rejectReason(summary({ buyingOptions: ["FIXED_PRICE"] })), "not an auction");
  assert.equal(rejectReason(summary({ leafCategoryIds: ["183461"] })), "not a card or sealed category"); // CCG Card Sleeves
  assert.equal(rejectReason(summary({ leafCategoryIds: ["183465"] })), "not a card or sealed category"); // Albums & binders
  assert.equal(rejectReason(summary({ leafCategoryIds: ["183438"] })), "not a card or sealed category"); // Toploaders
  for (const title of ["Ultra Pro 9 pocket binder Pokemon", "100 penny sleeves Pokemon card", "Magnetic one touch holder 35pt", "PSA graded card display case acrylic", "Pokemon booster box EMPTY BOX only", "Charizard proxy custom card", "Pokemon TCG Live code cards x50"]) {
    assert.notEqual(rejectReason(summary({ title })), "", title);
  }
  assert.equal(rejectReason(summary({ title: "Pokemon Neo Genesis booster box factory sealed", leafCategoryIds: ["261044"] })), "");
  assert.equal(rejectReason(summary({ currentBidPrice: { value: "40", currency: "USD" } }), { minBid: 100 }), "below minimum bid");
  assert.equal(rejectReason(summary({ image: undefined })), "no photo");
  assert.equal(rejectReason(summary(), { minBid: 30, maxBid: 500 }), "above maximum bid");
  assert.equal(rejectReason(summary({ currentBidPrice: { value: "120", currency: "USD" } }), { minBid: 30, maxBid: 500 }), "");
});

test("lots carry the legacy item ID used in /itm/ URLs and the /ending-soon#<itemId> anchor", () => {
  assert.equal(legacyItemId({ itemId: "v1|123456789012|0" }), "123456789012");
  assert.equal(legacyItemId({ legacyItemId: "987654321098", itemId: "v1|1|0" }), "987654321098");
  const view = toLot(summary());
  assert.equal(view.itemId, "123456789012");
  assert.equal(view.url, "https://www.ebay.com/itm/123456789012");
  assert.equal(view.currentBid, 1250);
  assert.equal(view.endTime, "2026-12-06T01:00:00.000Z");
  assert.equal(view.image, "https://i.ebayimg.com/images/g/abc/s-l500.jpg");
  assert.equal(ebayPhoto("http://example.com/x.jpg"), "");
});

test("article queries come from subject tags, with an override and an off switch", () => {
  assert.equal(deriveArticleQuery({ tags: ["Pokémon", "Market news", "Auction results", "Gold Star"] }), "Pokemon Gold Star");
  assert.equal(deriveArticleQuery({ tags: ["Neo Genesis", "Lugia", "1st Edition", "Price guide"] }), "Neo Genesis Lugia");
  assert.equal(deriveArticleQuery({ tags: ["Auction results", "Market news"] }), "");
  assert.equal(deriveArticleQuery({ tags: ["Pokémon"], liveEbayQuery: "Pokemon Snap promo PSA" }), "Pokemon Snap promo PSA");
  assert.equal(deriveArticleQuery({ tags: ["Pokémon"], liveEbayQuery: "off" }), "");
});

test("sourced comps require every match term, including the exact grade", () => {
  const sales = [
    { id: "a", match: ["charizard", "gold star", "psa 10"], date: "2026-11-29" },
    { id: "b", match: ["charizard", "gold star", "bgs 8.5"], date: "2026-11-29" },
    { id: "c", match: ["squirtle", "cgc 9"], date: "2026-11-29" },
    { id: "d", match: [], date: "2026-11-29" },
  ];
  assert.deepEqual(compsForTitle("2006 Pokemon Dragon Frontiers Gold Star Charizard 100/101 PSA 10", sales).map((s) => s.id), ["a"]);
  assert.deepEqual(compsForTitle("Gold Star Charizard PSA 1 poor", sales), []);
  assert.deepEqual(compsForTitle("Gold Star Charizard BGS 8.5", sales).map((s) => s.id), ["b"]);
  assert.deepEqual(compsForTitle("Snap Squirtle CGC 9.5", sales), []);
  assert.deepEqual(compsForTitle("Snap Squirtle CGC 9 Mint", sales).map((s) => s.id), ["c"]);
});
