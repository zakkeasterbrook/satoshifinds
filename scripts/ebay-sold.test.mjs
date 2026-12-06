import test from "node:test";
import assert from "node:assert/strict";
import {ebayLink,ebaySoldLink,resolveAffiliatePlaceholders} from "../src/lib/affiliates-core.mjs";
test("sold and available searches stay distinct",()=>{const sold=new URL(ebaySoldLink("Pikachu PSA 9",{}).href);assert.equal(sold.searchParams.get("LH_Sold"),"1");assert.equal(sold.searchParams.get("LH_Complete"),"1");assert.equal(new URL(ebayLink("Pikachu",{}).href).searchParams.has("LH_Sold"),false)});
test("sold placeholders retain approved tracking and disclosure",()=>{const r=resolveAffiliatePlaceholders("[Sales]({{EBAY_SOLD:1996 Pikachu}})",{env:{NEXT_PUBLIC_EBAY_CAMPAIGN_ID:"test-campaign"}});assert.equal(r.hasAffiliates,true);const u=new URL(r.urls[0]);assert.equal(u.searchParams.get("campid"),"test-campaign");assert.equal(u.searchParams.get("LH_Sold"),"1")});
test("an explicitly unapproved campaign stays a plain sold link",()=>{const r=ebaySoldLink("Pikachu",{NEXT_PUBLIC_EBAY_CAMPAIGN_ID:"test",NEXT_PUBLIC_EBAY_AFFILIATE_APPROVED:"false"});assert.equal(r.affiliate,false);assert.equal(new URL(r.href).searchParams.has("campid"),false)});
test("empty sold searches fail validation",()=>{assert.throws(()=>resolveAffiliatePlaceholders("{{EBAY_SOLD:}}"),/missing search terms/)});

test("editorial placement tracks pages without identifying visitors",()=>{const r=resolveAffiliatePlaceholders("{{EBAY_SOLD:Pikachu}}",{env:{NEXT_PUBLIC_EBAY_CAMPAIGN_ID:"test"},placement:"blog-population"});assert.equal(new URL(r.urls[0]).searchParams.get("customid"),"blog-population-sold")});

test("sold placeholders with a page slug use customid <slug>-sold-comps", () => {
  const r = resolveAffiliatePlaceholders("{{EBAY_SOLD:Pikachu}}", {
    env: { NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "test" },
    slug: "population",
  });
  assert.equal(new URL(r.urls[0]).searchParams.get("customid"), "population-sold-comps");
});
