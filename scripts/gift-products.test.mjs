import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { giftCatalogueProblems, giftProductProblems } from "../src/lib/gift-products.mjs";
import { ebayLink, withEbayPlacement } from "../src/lib/affiliates-core.mjs";

const catalogue = JSON.parse(fs.readFileSync(new URL("../data/gift-products.json", import.meta.url), "utf8"));
const ledger = JSON.parse(fs.readFileSync(new URL("../data/image-rights.json", import.meta.url), "utf8"));

test("unknown gift embeds fail rather than silently dropping a buying recommendation", () => {
  assert.equal(giftProductProblems("```gift-product\nid: nonexistent\n```", catalogue.products).length, 1);
  assert.deepEqual(giftProductProblems("```gift-product\nid: 30th-mini-tin\n```", catalogue.products), []);
});

test("the published catalogue is sourced and rejects unledgered or remote product photos", () => {
  assert.deepEqual(giftCatalogueProblems(catalogue, ledger.images), []);
  for (const image of ["https://example.com/product.jpg", "/images/blog/unlicensed.jpg"]) {
    const invalid = { ...catalogue, products: [{ ...catalogue.products[0], image }] };
    assert.match(giftCatalogueProblems(invalid, ledger.images).join(" "), /photo must be/);
  }
});

test("all products retain their exact search and distinct attribution, with approval fallback", () => {
  const placements = new Set();
  for (const product of catalogue.products) {
    const link = withEbayPlacement(ebayLink(product.ebayQuery, { NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "test-campaign" }), `gifts-christmas-2026-${product.id}`);
    const url = new URL(link.href);
    assert.equal(url.searchParams.get("_nkw"), product.ebayQuery);
    assert.equal(url.searchParams.get("campid"), "test-campaign");
    assert.equal(link.rel, "sponsored nofollow noopener");
    placements.add(url.searchParams.get("customid"));
    const plain = ebayLink(product.ebayQuery, { NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "test-campaign", NEXT_PUBLIC_EBAY_AFFILIATE_APPROVED: "false" });
    assert.equal(plain.affiliate, false);
    assert.equal(new URL(plain.href).searchParams.has("campid"), false);
  }
  assert.equal(placements.size, catalogue.products.length);
});

test("the graded storage box searches for model 15449 and keeps the original catalog credit", () => {
  const photos = JSON.parse(fs.readFileSync(new URL("../data/product-photos.json", import.meta.url), "utf8")).photos;
  const box = photos.find((photo) => photo.id === "ultra-pro-graded-box");
  assert.equal(box.catalogSearchQuery, "Ultra PRO 15449 Graded Card Box");
  assert.match(box.destinationLabel, /search.*15449/i);
  assert.equal(box.sourceUrl, "https://www.ebay.com/p/18041207273");
  assert.equal(box.stockPhotoEvidence.sourceUrl, box.sourceUrl);
});

test("catalog photos with multiple artwork variants send shoppers to the pictured version", () => {
  const photos = JSON.parse(fs.readFileSync(new URL("../data/product-photos.json", import.meta.url), "utf8")).photos;
  for (const [id, model, catalogId] of [
    ["my-first-battle", /Pikachu.*Bulbasaur/, "24062975274"],
    ["base1-package-unlimited-charizard-catalog", /Unlimited.*Charizard/, "5003305846"],
  ]) {
    const photo = photos.find((record) => record.id === id);
    assert.match(photo.catalogSearchQuery, model);
    assert.match(photo.destinationLabel, model);
    assert.equal(photo.sourceUrl, `https://www.ebay.com/p/${catalogId}`);
  }
});

test("the single-player Mega Greninja gift cannot link a six-deck case photo", () => {
  const product = catalogue.products.find((item) => item.id === "mega-greninja-league-deck");
  const { photos } = JSON.parse(fs.readFileSync(new URL("../data/product-photos.json", import.meta.url), "utf8"));
  const photo = photos.find((item) => item.id === product.id || item.aliases.includes(product.id));

  assert.match(product.ebayQuery, /-case\b/);
  assert.match(product.officialUrl, /^https:\/\/www\.pokemon\.com\/us\/pokemon-tcg\/product-gallery\/mega-greninja-ex-league-battle-deck$/);
  if (photo) assert.equal(photo.quantity, 1, "the photo offer must supply one deck");
});
