import assert from "node:assert/strict";
import { test } from "node:test";
import { recordBuyLinks, RECORD_POSITION, SET_POSITION, PAID_LINK_LINE } from "../src/lib/record-buy.mjs";

const env = { NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "5339268282", NEXT_PUBLIC_TCGPLAYER_AFFILIATE_BASE: "https://partner.tcgplayer.com/yZYLab" };

test("record links use customid <slug>-record, sold uses record-sold, and TCGplayer search is the fallback", () => {
  const { buy, sold, tcgplayer } = recordBuyLinks(
    { query: "Base Set Pikachu 58/102", slug: "pikachu-p061", position: RECORD_POSITION },
    env,
  );
  const b = new URL(buy.href);
  assert.equal(b.searchParams.get("campid"), "5339268282");
  assert.equal(b.searchParams.get("customid"), "pikachu-p061-record");
  assert.equal(b.searchParams.has("LH_Sold"), false);
  const s = new URL(sold.href);
  assert.equal(s.searchParams.get("LH_Sold"), "1");
  assert.equal(s.searchParams.get("customid"), "pikachu-p061-record-sold");
  const t = new URL(tcgplayer.href);
  assert.equal(t.hostname, "partner.tcgplayer.com");
  assert.equal(t.searchParams.get("subId1"), "pikachu-p061");
  assert.equal(t.searchParams.get("subId2"), "record");
  assert.match(t.searchParams.get("u"), /tcgplayer\.com\/search\/all\/product\?q=/);
  assert.equal(PAID_LINK_LINE, "Paid link. We may earn a commission.");
});

test("set pages tag customid <slug>-set and keep the search fallback when no product id is stored", () => {
  const { buy, tcgplayer } = recordBuyLinks(
    { query: "Jungle Pokemon card", slug: "checklists-jungle", position: SET_POSITION },
    env,
  );
  assert.equal(new URL(buy.href).searchParams.get("customid"), "checklists-jungle-set");
  assert.equal(new URL(tcgplayer.href).searchParams.get("subId2"), "set");
  assert.match(new URL(tcgplayer.href).searchParams.get("u"), /search\/all\/product/);
});

test("a numeric tcgplayerProductId goes to the product page; search is used until that field is filled in", () => {
  const withId = recordBuyLinks(
    { query: "Charizard 4/102", slug: "base-set-004", position: "record", tcgplayerProductId: "42382" },
    env,
  );
  assert.match(decodeURIComponent(new URL(withId.tcgplayer.href).searchParams.get("u")), /tcgplayer\.com\/product\/42382/);
  const fallback = recordBuyLinks(
    { query: "Charizard 4/102", slug: "base-set-004", position: "record" },
    env,
  );
  assert.match(new URL(fallback.tcgplayer.href).searchParams.get("u"), /search\/all\/product/);
});
