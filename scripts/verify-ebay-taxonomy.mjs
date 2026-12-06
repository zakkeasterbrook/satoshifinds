#!/usr/bin/env node
/**
 * One Browse API test call per unconfirmed eBay value in data/shop-taxonomy.json
 * (ebayReference entries with verify: true): category IDs, condition IDs, sort
 * values and the (a,b) OR syntax in q. It also reports whether item summaries
 * carry additionalImages, seller feedback and itemAffiliateWebUrl.
 *
 * Needs EBAY_CLIENT_ID and EBAY_CLIENT_SECRET (production keyset). Without them
 * it exits without calling eBay. Usage:
 *   EBAY_CLIENT_ID=... EBAY_CLIENT_SECRET=... NEXT_PUBLIC_EBAY_CAMPAIGN_ID=5339268282 node scripts/verify-ebay-taxonomy.mjs
 * About 10 calls in total. Read-only. Prints results; changes nothing.
 */
import fs from "node:fs";
import { endUserContext, unverifiedReferences } from "../src/lib/shop-core.mjs";

const taxonomy = JSON.parse(fs.readFileSync(new URL("../data/shop-taxonomy.json", import.meta.url), "utf8"));
const id = (process.env.EBAY_CLIENT_ID || "").trim();
const secret = (process.env.EBAY_CLIENT_SECRET || "").trim();
const checks = unverifiedReferences(taxonomy);

if (!id || !secret) {
  console.log("EBAY_CLIENT_ID / EBAY_CLIENT_SECRET are not set, so nothing was called. Unconfirmed values to test:");
  for (const check of checks) console.log(`  - ${check.kind} ${check.value}${check.name && check.name !== check.value ? ` (${check.name})` : ""}`);
  process.exit(0);
}

const tokenResponse = await fetch("https://api.ebay.com/identity/v1/oauth2/token", {
  method: "POST",
  headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ grant_type: "client_credentials", scope: "https://api.ebay.com/oauth/api_scope" }),
});
if (!tokenResponse.ok) {
  console.error(`OAuth failed: ${tokenResponse.status} ${await tokenResponse.text()}`);
  process.exit(1);
}
const { access_token: token } = await tokenResponse.json();
const context = endUserContext(process.env.NEXT_PUBLIC_EBAY_CAMPAIGN_ID, "shop-verify");

async function search(params) {
  const headers = { Authorization: `Bearer ${token}`, "X-EBAY-C-MARKETPLACE-ID": taxonomy.api.marketplaceId };
  if (context) headers["X-EBAY-C-ENDUSERCTX"] = context;
  const response = await fetch(`https://api.ebay.com/buy/browse/v1/item_summary/search?${new URLSearchParams(params)}`, { headers });
  const body = await response.json().catch(() => ({}));
  return { status: response.status, body };
}

const sample = (items = [], fields) => items.slice(0, 5).map((item) => fields(item));
const report = (label, result, fields) => {
  const items = result.body.itemSummaries || [];
  console.log(`\n## ${label}\nHTTP ${result.status}, total ${result.body.total ?? "?"}, returned ${items.length}`);
  if (result.body.errors) console.log("errors:", JSON.stringify(result.body.errors));
  for (const row of sample(items, fields)) console.log("  ", JSON.stringify(row));
};

for (const check of checks) {
  if (check.kind === "category") {
    report(`category ${check.value} (${check.name})`, await search({ q: "card", category_ids: check.value, limit: "5" }),
      (i) => ({ title: i.title?.slice(0, 70), leafCategoryIds: i.leafCategoryIds, categories: i.categories?.map((c) => `${c.categoryId} ${c.categoryName}`).slice(0, 2) }));
  } else if (check.kind === "condition") {
    report(`conditionIds:{${check.value}} (${check.name})`, await search({ q: "pokemon", category_ids: "183454", filter: `conditionIds:{${check.value}}`, limit: "5" }),
      (i) => ({ title: i.title?.slice(0, 70), condition: i.condition, conditionId: i.conditionId }));
  } else if (check.kind === "sort") {
    const filter = check.value === "endingSoonest" ? "buyingOptions:{AUCTION}" : "buyingOptions:{FIXED_PRICE}";
    report(`sort=${check.value}`, await search({ q: "pokemon psa", category_ids: "183454", filter, sort: check.value, limit: "5" }),
      (i) => ({ price: i.price?.value ?? i.currentBidPrice?.value, end: i.itemEndDate, listed: i.itemCreationDate }));
  } else if (check.kind === "query-or") {
    const result = await search({ q: check.value, category_ids: "183454", limit: "50" });
    const titles = (result.body.itemSummaries || []).map((i) => (i.title || "").toLowerCase());
    console.log(`\n## OR syntax q="${check.value}"\nHTTP ${result.status}, total ${result.body.total ?? "?"}; titles with charizard: ${titles.filter((t) => t.includes("charizard")).length}, with blastoise: ${titles.filter((t) => t.includes("blastoise")).length} (both > 0 means OR works)`);
  }
}

report("summary fields (additionalImages, seller, itemAffiliateWebUrl)", await search({ q: "pokemon elite trainer box sealed", category_ids: "261044", filter: "buyingOptions:{FIXED_PRICE}", limit: "5" }),
  (i) => ({ images: 1 + (i.additionalImages?.length || 0), hasAdditionalImages: Array.isArray(i.additionalImages), seller: i.seller, affiliate: Boolean(i.itemAffiliateWebUrl), affiliateUrl: i.itemAffiliateWebUrl?.slice(0, 90) }));
console.log("\nDone. Set verify:false in data/shop-taxonomy.json ebayReference for each value confirmed above.");
