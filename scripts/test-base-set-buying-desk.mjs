import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ebayLink, ebaySoldLink, withEbayPlacement } from "../src/lib/affiliates-core.mjs";
import { buildBuyingDeskQuery, withEbaySearchQuery } from "../src/lib/base-set-buying-desk.mjs";

const guide = JSON.parse(fs.readFileSync(new URL("../data/base-set/collector-field-guide.json", import.meta.url), "utf8"));
const paths = Object.fromEntries(guide.buyingPaths.map((path) => [path.id, path]));
const env = {
  NEXT_PUBLIC_AFFILIATE_APPROVED: "ebay",
  NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "test-campaign",
};

function fieldsExceptKeywords(href) {
  const url = new URL(href);
  url.searchParams.delete("_nkw");
  return url.href;
}

test("selected-card search retains the complete active-link campaign and editorial placement", () => {
  const original = withEbayPlacement(ebayLink("initial category", env), "base-set-buying-graded-card-current");
  const query = buildBuyingDeskQuery(paths["graded-card"], { card: { name: "Charizard", number: 4 }, grade: "PSA 10" });
  const result = withEbaySearchQuery(original.href, query);
  assert.equal(fieldsExceptKeywords(result), fieldsExceptKeywords(original.href));
  assert.equal(new URL(result).searchParams.get("campid"), "test-campaign");
  assert.equal(new URL(result).searchParams.get("customid"), "base-set-buying-graded-card-current");
  assert.equal(new URL(result).searchParams.get("_nkw"), "1999 Pokemon Base Set 1st Edition English Charizard 4/102 PSA 10");
  assert.equal(new URL(result).searchParams.has("LH_Sold"), false);
});

test("changing a sold search preserves sold, completed, sort, campaign and placement fields", () => {
  const original = withEbayPlacement(ebaySoldLink("initial category", env), "base-set-buying-pack-sold");
  const result = withEbaySearchQuery(original.href, buildBuyingDeskQuery(paths["sealed-pack"]));
  assert.equal(fieldsExceptKeywords(result), fieldsExceptKeywords(original.href));
  const params = new URL(result).searchParams;
  assert.equal(params.get("LH_Sold"), "1");
  assert.equal(params.get("LH_Complete"), "1");
  assert.equal(params.get("_sop"), "13");
  assert.equal(params.get("customid"), "base-set-buying-pack-sold");
});

test("untracked fallback links stay untracked when selections change", () => {
  const original = ebayLink("initial category", {});
  const result = withEbaySearchQuery(original.href, "Pokemon Base Set 1st Edition English");
  assert.equal(fieldsExceptKeywords(result), fieldsExceptKeywords(original.href));
  assert.equal(new URL(result).searchParams.has("campid"), false);
  assert.equal(new URL(result).searchParams.has("customid"), false);
});

test("query characters cannot create or overwrite URL tracking parameters", () => {
  const original = withEbayPlacement(ebaySoldLink("old", env), "museum-sold");
  const query = "Farfetch’d 27/102 & campid=other #test + 1st Edition";
  const result = withEbaySearchQuery(original.href, query);
  assert.equal(new URL(result).searchParams.get("_nkw"), query);
  assert.equal(new URL(result).searchParams.get("campid"), "test-campaign");
  assert.equal(new URL(result).searchParams.get("customid"), "museum-sold");
  assert.equal(new URL(result).hash, "");
  assert.equal(fieldsExceptKeywords(result), fieldsExceptKeywords(original.href));
});

test("Machamp searches explicitly select the early Shadowless collecting target", () => {
  const card = { name: "Machamp", number: 8 };
  assert.equal(buildBuyingDeskQuery(paths["raw-card"], { card }), "1999 Pokemon Base Set 1st Edition English Machamp 8/102 Shadowless raw");
  assert.equal(buildBuyingDeskQuery(paths["graded-card"], { card, grade: "PSA 9" }), "1999 Pokemon Base Set 1st Edition English Machamp 8/102 Shadowless PSA 9");
  assert.doesNotMatch(buildBuyingDeskQuery(paths["raw-card"], { card: { name: "Magneton", number: 9 } }), /Shadowless/);
});

test("all-card graded searches permit any grader, while explicit PSA and CGC choices stay distinct", () => {
  assert.equal(buildBuyingDeskQuery(paths["graded-card"]), "1999 Pokemon Base Set 1st Edition English graded");
  for (const grade of ["PSA 8", "PSA 9", "PSA 10", "CGC"]) {
    const query = buildBuyingDeskQuery(paths["graded-card"], { grade });
    assert.equal(query, `1999 Pokemon Base Set 1st Edition English ${grade}`);
    assert.doesNotMatch(query, /undefined|\/102/);
  }
  assert.equal(buildBuyingDeskQuery(paths["raw-card"], { grade: "PSA 10" }), "1999 Pokemon Base Set 1st Edition English raw");
});

test("sealed routes preserve their own product queries when card and grade state remains selected", () => {
  for (const id of ["sealed-pack", "sealed-box"]) {
    assert.equal(buildBuyingDeskQuery(paths[id], { card: { name: "Charizard", number: 4 }, grade: "PSA 10", setSize: "102" }), paths[id].searchQuery);
  }
});

test("complete-set searches distinguish the 102-number and 103-variant collecting targets", () => {
  assert.equal(buildBuyingDeskQuery(paths["complete-set"]), "Pokemon 1999 Base Set 1st Edition English complete set 103");
  assert.equal(buildBuyingDeskQuery(paths["complete-set"], { setSize: "102", card: { name: "Pikachu", number: 58 }, grade: "PSA 10" }), "Pokemon 1999 Base Set 1st Edition English complete set 102");
});

test("each of the five evergreen routes produces both current and sold eBay search destinations", () => {
  assert.deepEqual(Object.keys(paths), ["raw-card", "graded-card", "sealed-pack", "sealed-box", "complete-set"]);
  for (const path of Object.values(paths)) {
    const query = buildBuyingDeskQuery(path);
    assert.ok(query.length > 20);
    const current = new URL(withEbaySearchQuery(ebayLink(path.searchQuery, env).href, query));
    const sold = new URL(withEbaySearchQuery(ebaySoldLink(path.searchQuery, env).href, query));
    assert.equal(current.origin, "https://www.ebay.com");
    assert.equal(current.pathname, "/sch/i.html");
    assert.equal(sold.searchParams.get("_nkw"), current.searchParams.get("_nkw"));
    assert.equal(sold.searchParams.get("LH_Sold"), "1");
    assert.equal(current.searchParams.has("LH_Sold"), false);
  }
});

test("the reviewed Charizard target is retained when switching card and grade controls", () => {
  const registry = JSON.parse(fs.readFileSync(new URL("../data/product-photos.json", import.meta.url), "utf8"));
  const { catalogSearchQuery } = registry.photos.find(photo => photo.id === "base1-first-004");
  const card = { number: 4, name: "Charizard", catalogSearchQuery };
  assert.match(catalogSearchQuery, /4\/102.*1st edition shadowless/i);
  assert.match(catalogSearchQuery, /-celebrations/);
  for (const [route, suffix] of [["raw-card", "raw"], ["graded-card", "PSA 9"]]) {
    assert.equal(buildBuyingDeskQuery(paths[route], { card, grade: "PSA 9" }), `${catalogSearchQuery} ${suffix}`);
  }
});
