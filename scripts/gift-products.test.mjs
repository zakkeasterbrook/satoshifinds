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
