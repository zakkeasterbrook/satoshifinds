import test from "node:test";
import assert from "node:assert/strict";

import {
  EBAY_CARD_CATEGORY,
  EBAY_SEALED_CATEGORY,
  cardPosition,
  chasePosition,
  ebayRawCardTarget,
  ebaySealedTarget,
  formatPriceDate,
  priceAttribution,
  printedNumber,
  setGuideBuyLinks,
  setGuidePageSlug,
  tcgplayerCardTarget,
  tcgplayerProductIdForCard,
} from "../src/lib/set-guide-links.mjs";
import fs from "node:fs";
import path from "node:path";

const env = { NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "5339268282" };

test("set guide page slugs and buy-button positions follow the tracking contract", () => {
  assert.equal(setGuidePageSlug("prismatic-evolutions"), "set-prismatic-evolutions");
  assert.equal(setGuidePageSlug("151"), "set-151");
  assert.equal(chasePosition(0), "chase-1");
  assert.equal(chasePosition(2), "chase-3");
  assert.equal(cardPosition("161"), "card-161");
  assert.equal(printedNumber("161", 131), "161/131");
});

test("eBay set-guide templates use the Shop category and filter rules", () => {
  const raw = ebayRawCardTarget({
    name: "Umbreon ex",
    number: "161",
    setName: "Prismatic Evolutions",
    printedTotal: 131,
    market: 1053.81,
  });
  const rawUrl = new URL(raw.href);
  assert.equal(rawUrl.searchParams.get("_sacat"), EBAY_CARD_CATEGORY);
  assert.equal(rawUrl.searchParams.get("LH_ItemCondition"), "4000");
  assert.equal(rawUrl.searchParams.get("LH_PrefLoc"), "1");
  assert.match(rawUrl.searchParams.get("_nkw"), /Umbreon ex 161\/131 Prismatic Evolutions/);
  assert.match(rawUrl.searchParams.get("_nkw"), /-japanese/);
  assert.equal(rawUrl.searchParams.get("_udlo"), "421");

  const etb = ebaySealedTarget({ setName: "Prismatic Evolutions", kind: "etb", market: 128.21 });
  const etbUrl = new URL(etb.href);
  assert.equal(etbUrl.searchParams.get("_sacat"), EBAY_SEALED_CATEGORY);
  assert.equal(etbUrl.searchParams.get("LH_ItemCondition"), "1000");
  assert.match(etbUrl.searchParams.get("_nkw"), /Elite Trainer Box/);
  assert.match(etbUrl.searchParams.get("_nkw"), /pokemon center/);
  assert.equal(etbUrl.searchParams.get("_udlo"), "70");
});

test("card buttons are TCGplayer primary with eBay secondary and matching tags", () => {
  const links = setGuideBuyLinks({
    kind: "card",
    item: { id: "sv8pt5-161", name: "Umbreon ex", number: "161", tcgplayerProductId: 517045, price: { market: 1053.81 } },
    setName: "Prismatic Evolutions",
    printedTotal: 131,
    slug: "prismatic-evolutions",
    position: "chase-1",
    env,
  });
  assert.equal(links.pageSlug, "set-prismatic-evolutions");
  assert.equal(links.primary.retailer, "tcgplayer");
  assert.equal(links.secondary.retailer, "ebay");
  assert.equal(links.exactTcgplayer, true);
  const tcg = new URL(links.primary.href);
  assert.equal(tcg.searchParams.get("subId1"), "set-prismatic-evolutions");
  assert.equal(tcg.searchParams.get("subId2"), "chase-1");
  assert.match(decodeURIComponent(tcg.searchParams.get("u") || ""), /tcgplayer\.com\/product\/517045/);
  const ebay = new URL(links.secondary.href);
  assert.equal(ebay.searchParams.get("campid"), "5339268282");
  assert.equal(ebay.searchParams.get("customid"), "set-prismatic-evolutions-chase-1");
  assert.equal(links.attrs.primary["data-affiliate"], "tcgplayer");
  assert.equal(links.attrs.secondary["data-affiliate"], "ebay");
  assert.equal(links.attrs.primary["data-affiliate-position"], "chase-1");
  assert.equal(links.disclosure, "Paid link. We may earn a commission.");
});

test("sealed buttons are eBay primary with a TCGplayer secondary and storefront hedge", () => {
  const links = setGuideBuyLinks({
    kind: "etb",
    item: { name: "Prismatic Evolutions Elite Trainer Box", productId: 593355, market: 128.21 },
    setName: "Prismatic Evolutions",
    slug: "prismatic-evolutions",
    position: "sealed-etb",
    env,
  });
  assert.equal(links.primary.retailer, "ebay");
  assert.equal(links.secondary.retailer, "tcgplayer");
  assert.equal(new URL(links.primary.href).searchParams.get("customid"), "set-prismatic-evolutions-sealed-etb");
  assert.equal(new URL(links.secondary.href).searchParams.get("subId1"), "set-prismatic-evolutions");
  assert.equal(new URL(links.secondary.href).searchParams.get("subId2"), "sealed-etb");
  assert.match(decodeURIComponent(new URL(links.secondary.href).searchParams.get("u") || ""), /product\/593355/);
  assert.match(links.storefront, /\/inf\/satoshifinds/);
});

test("prices always carry a source and a date", () => {
  assert.equal(formatPriceDate("2026-12-05"), "Dec 5, 2026");
  assert.equal(
    priceAttribution({ source: "tcgcsv", date: "2026-12-05" }),
    "TCGplayer market, via tcgcsv.com, Dec 5, 2026",
  );
});

function loadSets() {
  const dir = path.join(process.cwd(), "src/data/sets");
  const index = JSON.parse(fs.readFileSync(path.join(dir, "index.json"), "utf8"));
  return index.sets
    .map((id) => JSON.parse(fs.readFileSync(path.join(dir, `${id}.json`), "utf8")))
    .sort((a, b) => String(b.releaseDate || "").localeCompare(String(a.releaseDate || "")) || a.name.localeCompare(b.name));
}

test("snapshot covers current Scarlet & Violet sets plus 151 and Prismatic, newest first", () => {
  const sets = loadSets();
  const slugs = sets.map((set) => set.slug);
  assert.ok(slugs.includes("151"));
  assert.ok(slugs.includes("prismatic-evolutions"));
  assert.deepEqual(slugs.slice(0, 2).sort(), ["black-bolt", "white-flare"]);
  assert.equal(sets.find((set) => set.slug === "prismatic-evolutions")?.setId, "sv8pt5");
  const title = "Prismatic Evolutions Card List & Prices 2026";
  assert.ok(`${title} | Satoshi Finds`.length <= 60);
});

test("every snapshot card has an exact TCGplayer product id in this build", () => {
  const sets = loadSets();
  const prismatic = sets.find((set) => set.slug === "prismatic-evolutions");
  const umbreon = prismatic.cards.find((card) => card.number === "161");
  assert.equal(String(tcgplayerProductIdForCard(umbreon)), "610516");
  const chases = [...prismatic.cards].filter((card) => card.price?.market).sort((a, b) => b.price.market - a.price.market);
  assert.equal(chases[0].name, "Umbreon ex");
  const exact = sets.reduce((sum, set) => sum + set.cards.filter((card) => card.tcgplayerProductId).length, 0);
  const fallback = sets.reduce((sum, set) => sum + set.cards.filter((card) => !card.tcgplayerProductId).length, 0);
  assert.equal(fallback, 0);
  assert.ok(exact >= 3414);
});
