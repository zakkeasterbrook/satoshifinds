import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {
  applyShopFilters,
  browseParams,
  dedupeListings,
  endUserContext,
  orderListings,
  unverifiedReferences,
  watchEntryFor,
  watchlistQueries,
  affiliateWebUrl,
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
  additionalImages: [{ imageUrl: "https://i.ebayimg.com/images/g/abd/s-l225.jpg" }, { imageUrl: "https://i.ebayimg.com/images/g/abe/s-l225.jpg" }],
  seller: { username: "x", feedbackPercentage: "99.8", feedbackScore: 4210 },
  ...overrides,
});
const rules = (overrides = {}) => ({ leaves: new Set(["183454", "261044"]), exclude, mustMatch: ["pokemon"], minPrice: 30, maxPrice: 500, buying: "auction", seller: { minPercent: 99, minScore: 500 }, minImages: 3, now: NOW, graceMs: 60_000, ...overrides });

test("the shop taxonomy validates and follows Shop's page order", () => {
  assert.doesNotThrow(() => validateTaxonomy(taxonomy));
  assert.deepEqual(taxonomy.categories.map((c) => c.slug), ["pokemon", "one-piece", "sports-cards", "magic-the-gathering", "yu-gi-oh", "lorcana", "vintage-star-wars-marvel"]);
  assert.deepEqual(taxonomy.categories[0].sections.map((s) => s.id), ["ending-soon", "etb-bundles", "booster-boxes", "modern-chase", "graded-wotc", "japanese", "under-100"]);
  for (const category of taxonomy.categories) assert.equal(category.sections[0].id, "ending-soon", category.slug);
  assert.equal(taxonomy.quality.minSellerFeedbackScore, 500);
  assert.equal(taxonomy.quality.minSellerFeedbackPercent, 99);
});

test("unconfirmed eBay values are flagged verify: true", () => {
  const flagged = unverifiedReferences(taxonomy).map((c) => `${c.kind}:${c.value}`);
  for (const value of ["category:261332", "category:183053", "category:261035", "condition:2750", "condition:4000", "sort:price", "sort:-price", "sort:newlyListed", "sort:endingSoonest"]) assert.ok(flagged.includes(value), value);
  assert.ok(flagged.some((v) => v.startsWith("query-or:")));
  for (const id of ["183454", "261044", "261328", "183050"]) assert.equal(taxonomy.ebayReference.categories[id].verify, false, id);
  assert.equal(taxonomy.ebayReference.categories["183456"].group, "sealed");
});

test("the taxonomy validator rejects broken data", () => {
  const clone = () => JSON.parse(JSON.stringify(taxonomy));
  const badCat = clone(); badCat.categories[1].sections[1].categoryIds = ["183460"];
  assert.throws(() => validateTaxonomy(badCat), /categoryIds/);
  const badSort = clone(); badSort.categories[0].sections[1].sort = "cheapest";
  assert.throws(() => validateTaxonomy(badSort), /sort/);
  const noTiles = clone(); noTiles.categories[1].sections[1].tiles = [];
  assert.throws(() => validateTaxonomy(noTiles), /fallback tile/);
  const badBand = clone(); badBand.categories[0].sections[1].minPrice = 900; badBand.categories[0].sections[1].maxPrice = 100;
  assert.throws(() => validateTaxonomy(badBand), /price band/);
  const noReseal = clone(); noReseal.excludeKeywords = noReseal.excludeKeywords.filter((w) => w !== "reseal");
  assert.throws(() => validateTaxonomy(noReseal), /reseal/);
  const fast = clone(); fast.defaults.listingCacheSeconds = 30;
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
  const extra = buildExcludePattern(["psa", "graded"]);
  assert.equal(shopRejectReason(summary(), rules({ sectionExclude: extra })), "excluded keyword");
  for (const title of ["Pokemon ETB opened", "Pokemon lot of 50 cards", "Pokemon card display case", "Empty Pokemon ETB box"]) {
    assert.ok(excludedKeyword(title, exclude), `should exclude: ${title}`);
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

test("listing rules: category, seller feedback, photos, price band, market cap, buying option", () => {
  assert.equal(shopRejectReason(summary(), rules()), "");
  assert.equal(shopRejectReason(summary({ leafCategoryIds: ["183460"] }), rules()), "not a card or sealed category");
  assert.equal(shopRejectReason(summary({ title: "Yugioh Blue-Eyes LOB 1st PSA 8" }), rules()), "off-category title");
  assert.equal(shopRejectReason(summary({ seller: { feedbackPercentage: "98.4", feedbackScore: 9000 } }), rules()), "seller feedback below bar");
  assert.equal(shopRejectReason(summary({ seller: { feedbackPercentage: "100.0", feedbackScore: 120 } }), rules()), "seller feedback below bar");
  assert.equal(shopRejectReason(summary({ seller: { username: "no-figures" } }), rules()), "");
  assert.equal(shopRejectReason(summary({ additionalImages: [] }), rules()), "too few photos");
  assert.equal(shopRejectReason(summary({ additionalImages: [] }), rules({ enforceImages: false })), "");
  assert.equal(shopRejectReason(summary({ currentBidPrice: { value: "12", currency: "USD" } }), rules()), "below price band");
  assert.equal(shopRejectReason(summary({ currentBidPrice: { value: "900", currency: "USD" } }), rules()), "above price band");
  assert.equal(shopRejectReason(summary({ image: { imageUrl: "https://example.com/x.jpg" } }), rules()), "no photo");
  assert.equal(shopRejectReason(summary({ buyingOptions: ["FIXED_PRICE"] }), rules()), "not an auction");
  const fixed = { buyingOptions: ["FIXED_PRICE", "BEST_OFFER"], itemEndDate: undefined, title: "Pokemon Prismatic Evolutions Elite Trainer Box Factory Sealed", leafCategoryIds: ["261044"], price: { value: "150.00", currency: "USD" } };
  const etbRules = rules({ buying: "fixed", leaves: new Set(["261044"]), maxVsMarket: 1.1, watchlist: [{ name: "Prismatic Evolutions ETB", must: ["prismatic", "elite trainer"], not: ["pokemon center"], market: 123.89 }] });
  assert.equal(shopRejectReason(summary(fixed), etbRules), "above market cap");
  assert.equal(shopRejectReason(summary({ ...fixed, price: { value: "130.00", currency: "USD" } }), etbRules), "");
  assert.equal(shopRejectReason(summary(), rules({ buying: "fixed" })), "not Buy It Now");
  assert.equal(sellerQualifies({ seller: { feedbackPercentage: "99", feedbackScore: 500 } }), true);
});

test("watchlist matching, extra queries, dedupe and order", () => {
  const etb = taxonomy.categories[0].sections.find((s) => s.id === "etb-bundles");
  assert.equal(watchEntryFor("Pokemon Prismatic Evolutions Elite Trainer Box ETB Sealed", etb.watchlist)?.name, "Prismatic Evolutions ETB");
  assert.equal(watchEntryFor("Prismatic Evolutions Pokemon Center Elite Trainer Box", etb.watchlist), null);
  const boxes = taxonomy.categories[0].sections.find((s) => s.id === "booster-boxes");
  assert.equal(watchEntryFor("Pokemon Destined Rivals Booster Box 36 Packs Sealed", boxes.watchlist)?.name, "Destined Rivals");
  assert.equal(watchEntryFor("Pokemon Journey Together Enhanced Booster Box", boxes.watchlist), null);
  assert.deepEqual(watchlistQueries(boxes, 2), ["pokemon Destined Rivals booster box sealed", "pokemon Phantasmal Flames booster box sealed"]);
  const items = [
    { itemId: "1", title: "A", seller: "s1", price: 50, endTime: null, watched: false },
    { itemId: "2", title: "B", seller: "s1", price: 40, endTime: null, watched: false },
    { itemId: "3", title: "A", seller: "s2", price: 60, endTime: null, watched: true },
    { itemId: "4", title: "A", seller: "s3", price: 30, endTime: null, watched: false },
  ];
  assert.deepEqual(dedupeListings(items).map((i) => i.itemId), ["1", "3"]);
  assert.deepEqual(orderListings(items, "price").map((i) => i.itemId), ["3", "4", "2", "1"]);
  assert.deepEqual(orderListings(items, "-price").map((i) => i.itemId), ["3", "1", "2", "4"]);
});

test("affiliate attribution: end-user context header and tagged item URLs", () => {
  assert.equal(endUserContext("5339268282", "shop-pokemon_etb"), "affiliateCampaignId=5339268282,affiliateReferenceId=shop-pokemon_etb");
  assert.equal(endUserContext("", "x"), "");
  assert.equal(affiliateWebUrl({ itemAffiliateWebUrl: "https://www.ebay.com/itm/123?mkcid=1&campid=5339268282" }), "https://www.ebay.com/itm/123?mkcid=1&campid=5339268282");
  assert.equal(affiliateWebUrl({ itemAffiliateWebUrl: "https://evil.example.com/itm/123" }), "");
  assert.equal(affiliateWebUrl({}), "");
  const listing = toShopListing(summary({ itemAffiliateWebUrl: "https://www.ebay.com/itm/123456789012?campid=5339268282" }));
  assert.equal(listing.affiliateUrl, "https://www.ebay.com/itm/123456789012?campid=5339268282");
});

test("toShopListing reads grade, kind and price", () => {
  const graded = toShopListing(summary(), new Set(["261044"]));
  assert.equal(graded.seller, "x");
  assert.equal(graded.grade, "PSA 8");
  assert.equal(graded.kind, "graded");
  assert.equal(graded.price, 120);
  assert.equal(graded.image, "https://i.ebayimg.com/images/g/abc/s-l500.jpg");
  assert.equal(graded.url, "https://www.ebay.com/itm/123456789012");
  const sealed = toShopListing(summary({ title: "Pokemon Booster Box Sealed", leafCategoryIds: ["261044"], buyingOptions: ["FIXED_PRICE"], price: { value: "199.99", currency: "USD" } }), new Set(["261044"]));
  assert.equal(sealed.auction, false);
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
  assert.equal(url.searchParams.get("_sacat"), "183454");
  assert.equal(url.searchParams.get("LH_Auction"), "1");
  assert.equal(url.searchParams.get("_udhi"), "500");
  assert.equal(link.rel, "sponsored nofollow noopener");
  const modern = pokemon.sections.find((s) => s.id === "modern-chase");
  const umbreon = new URL(fallbackSearchLink(modern.tiles[0], modern, taxonomy.defaults, "x", env).href);
  assert.equal(umbreon.searchParams.get("_udlo"), "500");
  assert.equal(umbreon.searchParams.get("_udhi"), "2500");
  assert.equal(umbreon.searchParams.has("LH_Auction"), false);
  assert.equal(umbreon.searchParams.get("LH_BIN"), "1");
  for (const category of taxonomy.categories) for (const section of category.sections) for (const tile of section.tiles) {
    assert.match(fallbackSearchLink(tile, section, taxonomy.defaults, "t", env).href, /campid=5339268282/);
  }
});

test("browse params follow Shop's config: filters, global filter, sort, one category per call", () => {
  const ending = taxonomy.categories[0].sections[0];
  const params = browseParams(ending, taxonomy, { now: NOW });
  assert.equal(params.get("category_ids"), "183454");
  const filter = params.get("filter");
  for (const part of ["price:[30..500]", "priceCurrency:USD", "itemLocationCountry:US", "deliveryCountry:US", "buyingOptions:{AUCTION}", "conditionIds:{2750}", "itemEndDate:[..2026-12-06T22:00:00Z]"]) assert.ok(filter.includes(part), part);
  assert.equal(params.get("sort"), "endingSoonest");
  assert.equal(params.get("limit"), "50");
  const etb = taxonomy.categories[0].sections.find((s) => s.id === "etb-bundles");
  const etbParams = browseParams(etb, taxonomy, { categoryId: "183456" });
  assert.equal(etbParams.get("category_ids"), "183456");
  assert.match(etbParams.get("filter"), /buyingOptions:\{FIXED_PRICE\|BEST_OFFER\}/);
  assert.match(etbParams.get("filter"), /conditionIds:\{1000\}/);
  assert.equal(etbParams.get("sort"), "price");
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

test("storefront.url is the official EPN storefront link with campid and toolid=80008", () => {
  validateTaxonomy(taxonomy);
  assert.equal(
    taxonomy.storefront.url,
    "https://ebay.com/inf/satoshifinds?mkcid=1&mkrid=711-53200-19255-0&siteid=0&campid=5339268282&toolid=80008&mkevt=1",
  );
  const url = new URL(taxonomy.storefront.url);
  assert.equal(url.searchParams.get("campid"), "5339268282");
  assert.equal(url.searchParams.get("toolid"), "80008");
});
