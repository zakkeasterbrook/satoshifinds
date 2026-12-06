import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {
  applyShopFilters,
  browseParams,
  buildExcludePattern,
  cleanSearchQuery,
  excludedKeyword,
  fallbackSearchLink,
  filterLiveListings,
  gradeFromTitle,
  matchesCategory,
  sellerQualifies,
  shopRejectReason,
  toShopListing,
  validateTaxonomy,
} from "../src/lib/shop-core.mjs";

const taxonomy = JSON.parse(fs.readFileSync(new URL("../data/shop-taxonomy.json", import.meta.url), "utf8"));
const exclude = buildExcludePattern(taxonomy.excludeKeywords);
const NOW = Date.parse("2026-12-05T22:00:00Z");
const env = { NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "5339268282" };

const summary = (overrides = {}) => ({
  itemId: "v1|123456789012|0",
  legacyItemId: "123456789012",
  title: "1999 Pokemon Base Set Blastoise Holo 2/102 PSA 8",
  buyingOptions: ["AUCTION"],
  itemEndDate: new Date(NOW + 3 * 3_600_000).toISOString(),
  currentBidPrice: { value: "120.00", currency: "USD" },
  price: { value: "120.00", currency: "USD" },
  bidCount: 7,
  leafCategoryIds: ["183454"],
  image: { imageUrl: "https://i.ebayimg.com/images/g/abc/s-l225.jpg" },
  seller: { username: "x", feedbackPercentage: "99.8", feedbackScore: 4210 },
  ...overrides,
});
const rules = (overrides = {}) => ({ leaves: new Set(["183454", "261044"]), exclude, mustMatch: ["pokemon"], minPrice: 30, maxPrice: 500, buying: "any", seller: { minPercent: 99, minScore: 500 }, now: NOW, graceMs: 60_000, ...overrides });

test("the shop taxonomy validates and leads with Pokémon", () => {
  assert.doesNotThrow(() => validateTaxonomy(taxonomy));
  assert.equal(taxonomy.categories[0].slug, "pokemon");
  assert.deepEqual(taxonomy.categories[0].sections.map((s) => s.id), ["ending-soon", "graded-wotc", "sealed", "modern-chase", "japanese", "under-100"]);
  assert.deepEqual(taxonomy.categories.map((c) => c.slug), ["pokemon", "one-piece", "sports-cards", "magic-the-gathering", "yu-gi-oh", "lorcana", "vintage-star-wars-marvel"]);
  for (const category of taxonomy.categories.slice(1)) {
    assert.deepEqual(category.sections.map((s) => s.id), ["ending-soon", "singles", "sealed"], category.slug);
  }
});

test("the taxonomy validator rejects broken data", () => {
  const clone = () => JSON.parse(JSON.stringify(taxonomy));
  const noTiles = clone(); noTiles.categories[1].sections[1].tiles = [];
  assert.throws(() => validateTaxonomy(noTiles), /fallback tile/);
  const badBand = clone(); badBand.categories[0].sections[1].minPrice = 900; badBand.categories[0].sections[1].maxPrice = 100;
  assert.throws(() => validateTaxonomy(badBand), /price band/);
  const noReseal = clone(); noReseal.excludeKeywords = noReseal.excludeKeywords.filter((w) => w !== "reseal");
  assert.throws(() => validateTaxonomy(noReseal), /reseal/);
  const fast = clone(); fast.defaults.revalidateSeconds = 30;
  assert.throws(() => validateTaxonomy(fast), /API limits/);
  const notFirst = clone(); notFirst.categories.reverse();
  assert.throws(() => validateTaxonomy(notFirst), /Pokémon must be the first/);
});

test("exclusion filter drops reseals, proxies, customs, reprints, orica and supplies", () => {
  for (const title of [
    "Pokemon Evolving Skies Booster Box RESEALED",
    "Pokemon booster box re-sealed",
    "Charizard Proxy Card Base Set",
    "Custom Umbreon VMAX Alt Art metal",
    "Base Set Charizard Reprint",
    "Orica Pikachu Illustrator",
    "100 Pokemon Card Sleeves Ultra Pro",
    "Pokemon 9 pocket binder",
    "Toploaders 25 pack",
    "Top Loader 3x4 regular",
    "PSA graded card case acrylic",
    "Pokemon card storage box",
    "Lot of supplies penny sleeves",
  ]) {
    assert.ok(excludedKeyword(title, exclude), `should exclude: ${title}`);
    assert.equal(shopRejectReason(summary({ title: `${title} pokemon` }), rules()), "excluded keyword", title);
  }
});

test("exclusion filter keeps real cards and sealed product", () => {
  for (const title of [
    "1999 Pokemon Base Set Charizard Holo 4/102 PSA 7",
    "Pokemon Prismatic Evolutions Elite Trainer Box Factory Sealed",
    "Umbreon VMAX 215/203 Evolving Skies Alt Art CGC 9.5",
    "Pokemon Showcase Promo Holo",
    "Japanese Pokemon Center Promo Pikachu",
  ]) {
    assert.equal(excludedKeyword(title, exclude), "", title);
  }
});

test("auction-end filter drops ended and nearly ended auctions, keeps Buy It Now", () => {
  const items = [
    { itemId: "1", auction: true, endTime: new Date(NOW - 1000).toISOString() },
    { itemId: "2", auction: true, endTime: new Date(NOW + 30_000).toISOString() },
    { itemId: "3", auction: true, endTime: new Date(NOW + 10 * 60_000).toISOString() },
    { itemId: "4", auction: false, endTime: null },
    { itemId: "3", auction: true, endTime: new Date(NOW + 10 * 60_000).toISOString() },
    { itemId: "5", auction: true, endTime: "not a date" },
  ];
  assert.deepEqual(filterLiveListings(items, NOW, { graceMs: 60_000 }).map((i) => i.itemId), ["3", "4"]);
  assert.deepEqual(filterLiveListings(items, NOW, { graceMs: 15 * 60_000 }).map((i) => i.itemId), ["4"]);
  assert.deepEqual(filterLiveListings(items, NOW, { graceMs: 60_000, limit: 1 }).map((i) => i.itemId), ["3"]);
  assert.equal(shopRejectReason(summary({ itemEndDate: new Date(NOW + 30_000).toISOString() }), rules()), "auction ended");
});

test("listing rules: category, seller feedback, price band, photo, buying option", () => {
  assert.equal(shopRejectReason(summary(), rules()), "");
  assert.equal(shopRejectReason(summary({ leafCategoryIds: ["183059"] }), rules()), "not a card or sealed category");
  assert.equal(shopRejectReason(summary({ title: "Yugioh Blue-Eyes LOB 1st PSA 8" }), rules()), "off-category title");
  assert.equal(shopRejectReason(summary({ seller: { feedbackPercentage: "98.4", feedbackScore: 9000 } }), rules()), "seller feedback below bar");
  assert.equal(shopRejectReason(summary({ seller: { feedbackPercentage: "100.0", feedbackScore: 120 } }), rules()), "seller feedback below bar");
  assert.equal(shopRejectReason(summary({ seller: { username: "no-figures" } }), rules()), "");
  assert.equal(shopRejectReason(summary({ currentBidPrice: { value: "12", currency: "USD" } }), rules()), "below price band");
  assert.equal(shopRejectReason(summary({ currentBidPrice: { value: "900", currency: "USD" } }), rules()), "above price band");
  assert.equal(shopRejectReason(summary({ image: { imageUrl: "https://example.com/x.jpg" } }), rules()), "no photo");
  assert.equal(shopRejectReason(summary({ buyingOptions: ["FIXED_PRICE"] }), rules({ buying: "auction" })), "not an auction");
  assert.equal(shopRejectReason(summary({ buyingOptions: ["FIXED_PRICE"], itemEndDate: undefined }), rules()), "");
  assert.equal(sellerQualifies({ seller: { feedbackPercentage: "99", feedbackScore: 500 } }), true);
});

test("toShopListing reads grade, kind and price", () => {
  const graded = toShopListing(summary(), new Set(["261044"]));
  assert.equal(graded.grade, "PSA 8");
  assert.equal(graded.kind, "graded");
  assert.equal(graded.price, 120);
  assert.equal(graded.image, "https://i.ebayimg.com/images/g/abc/s-l500.jpg");
  assert.equal(graded.url, "https://www.ebay.com/itm/123456789012");
  const sealed = toShopListing(summary({ title: "Pokemon Booster Box Sealed", leafCategoryIds: ["261044"], buyingOptions: ["FIXED_PRICE"], price: { value: "199.99", currency: "USD" } }), new Set(["261044"]));
  assert.equal(sealed.kind, "sealed");
  assert.equal(sealed.endTime, null);
  assert.equal(sealed.price, 199.99);
  assert.equal(toShopListing(summary({ title: "Pokemon Umbreon VMAX 215/203 NM" })).kind, "raw");
  assert.deepEqual(gradeFromTitle("Umbreon VMAX BGS 9.5 Gem Mint"), { company: "BGS", grade: 9.5, label: "BGS 9.5" });
  assert.equal(gradeFromTitle("PSA GEM MT 10 Pikachu")?.label, "PSA 10");
  assert.equal(gradeFromTitle("Pikachu 25/102 holo"), null);
  assert.equal(matchesCategory("Pokémon Card", ["pokemon"]), true);
});

test("fallback tiles are EPN eBay searches with category and price band", () => {
  const pokemon = taxonomy.categories[0];
  const ending = pokemon.sections[0];
  const link = fallbackSearchLink(ending.tiles[0], ending, taxonomy.defaults, "shop-pokemon-ending-soon-tile-1", env);
  const url = new URL(link.href);
  assert.equal(url.hostname, "www.ebay.com");
  assert.equal(url.searchParams.get("campid"), "5339268282");
  assert.equal(url.searchParams.get("_udlo"), "30");
  assert.equal(url.searchParams.get("_udhi"), "500");
  assert.equal(url.searchParams.get("_sacat"), "183454");
  assert.equal(url.searchParams.get("LH_Auction"), "1");
  assert.equal(link.rel, "sponsored nofollow noopener");
  const modern = pokemon.sections.find((s) => s.id === "modern-chase");
  const umbreon = new URL(fallbackSearchLink(modern.tiles[0], modern, taxonomy.defaults, "x", env).href);
  assert.equal(umbreon.searchParams.get("_udlo"), "500");
  assert.equal(umbreon.searchParams.get("_udhi"), "2500");
  assert.equal(umbreon.searchParams.has("LH_Auction"), false);
  for (const category of taxonomy.categories) for (const section of category.sections) for (const tile of section.tiles) {
    assert.match(fallbackSearchLink(tile, section, taxonomy.defaults, "t", env).href, /campid=5339268282/);
  }
});

test("browse params: one category, price band, auction sort", () => {
  const ending = taxonomy.categories[0].sections[0];
  const params = browseParams(ending, taxonomy.defaults);
  assert.equal(params.get("category_ids"), "2536");
  assert.match(params.get("filter"), /price:\[30\.\.500\]/);
  assert.match(params.get("filter"), /buyingOptions:\{AUCTION\}/);
  assert.equal(params.get("sort"), "endingSoonest");
  const sealed = browseParams(taxonomy.categories[0].sections[2], taxonomy.defaults);
  assert.match(sealed.get("filter"), /buyingOptions:\{FIXED_PRICE\|AUCTION\}/);
});

test("filters, sort and search input", () => {
  const items = [
    { itemId: "a", price: 80, kind: "raw", gradeValue: null, endTime: null },
    { itemId: "b", price: 300, kind: "graded", gradeValue: 10, endTime: new Date(NOW + 3_600_000).toISOString() },
    { itemId: "c", price: 150, kind: "graded", gradeValue: 9, endTime: new Date(NOW + 60_000 * 5).toISOString() },
    { itemId: "d", price: 220, kind: "sealed", gradeValue: null, endTime: null },
  ];
  const ids = (state) => applyShopFilters(items, { price: "all", grade: "all", kind: "all", sort: "default", ...state }, NOW).map((i) => i.itemId);
  assert.deepEqual(ids({ price: "u100" }), ["a"]);
  assert.deepEqual(ids({ kind: "graded" }), ["b", "c"]);
  assert.deepEqual(ids({ grade: "10" }), ["b"]);
  assert.deepEqual(ids({ sort: "ending" }), ["c", "b", "a", "d"]);
  assert.deepEqual(ids({ sort: "price-asc" }), ["a", "c", "d", "b"]);
  assert.equal(cleanSearchQuery("  Umbreon VMAX 215/203 <script>"), "Umbreon VMAX 215/203 script");
  assert.equal(cleanSearchQuery("a"), "");
});
