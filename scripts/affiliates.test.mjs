import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

import {
  AFFILIATE_REL,
  PROGRAM_KEYS,
  PROGRAMS,
  TCGPLAYER_AFFILIATE_BASE,
  AMAZON_TAG,
  AMAZON_ASSOCIATE_DISCLOSURE,
  affiliateLinkAttrs,
  buildAffiliateLink,
  buildAmazonLink,
  buildTcgplayerLink,
  ebayLink,
  isProgramApproved,
  mapClickSource,
  normalizeAmazonAsin,
  pageSlugFromPath,
  resolveAffiliatePlaceholders,
  resolveClickSource,
  tcgplayerCanonicalUrl,
  tcgplayerSearchUrl,
  withAffiliateTags,
} from "../src/lib/affiliates-core.mjs";
import {
  isPubliclyVisible,
  isScheduledForFuture,
  postVisibilityBadge,
  publishAtNewYork,
  tagSlug,
} from "../src/lib/blog-publish.mjs";

const emptyEnv = {};
const filledEnv = {
  NEXT_PUBLIC_AFFILIATE_APPROVED: "ebay,bcw,ultrapro,tcgplayer,buyee,amazon",
  NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "test-camp-id",
  NEXT_PUBLIC_BCW_AFFILIATE_ID: "1549960",
  NEXT_PUBLIC_BCW_SHAREASALE_MERCHANT_ID: "46483",
  NEXT_PUBLIC_ULTRAPRO_AFFILIATE_ID: "123456.abc123",
  NEXT_PUBLIC_TCGPLAYER_IMPACT_ID: "https://tcgplayer.pxf.io/c/111/222/333",
  NEXT_PUBLIC_BUYEE_INDOLEADS_ID: "https://track.example.test/aff_c?offer_id=1&aff_id=99",
  NEXT_PUBLIC_AMAZON_ASSOCIATES_TAG: "test-tag-20",
};

const defaultDestinations = {
  ebay: "https://www.ebay.com/itm/example",
  bcw: "https://www.bcwsupplies.com/toploaders",
  ultrapro: "https://ultrapro.com/collections/deck-protectors",
  tcgplayer: "https://www.tcgplayer.com/product/1",
  buyee: "https://buyee.jp/item/search/query/pokemon",
  amazon: "https://www.amazon.com/dp/B000000000",
};

test("each AFFILIATE:PROGRAM form falls back to the default landing page when IDs are missing", () => {
  for (const key of PROGRAM_KEYS.filter((item) => item !== "tcgplayer")) {
    const token = `{{AFFILIATE:${key.toUpperCase()}}}`;
    const result = resolveAffiliatePlaceholders(`[Shop](${token})`, { env: emptyEnv, source: "test" });
    assert.equal(result.content, `[Shop](${PROGRAMS[key].defaultUrl})`);
    assert.equal(result.hasAffiliates, false);
    assert.equal(result.urls.length, 0);
    const built = buildAffiliateLink(key, undefined, emptyEnv);
    assert.equal(built.href, PROGRAMS[key].defaultUrl);
    assert.equal(built.affiliate, false);
  }
});

test("each AFFILIATE:PROGRAM:https form falls back to the plain destination when IDs are missing", () => {
  for (const key of PROGRAM_KEYS.filter((item) => item !== "tcgplayer")) {
    const dest = defaultDestinations[key];
    const token = `{{AFFILIATE:${key.toUpperCase()}:${dest}}}`;
    const result = resolveAffiliatePlaceholders(`[Shop](${token})`, { env: emptyEnv, source: "test" });
    assert.equal(result.content, `[Shop](${dest})`);
    const built = buildAffiliateLink(key, dest, emptyEnv);
    assert.equal(built.href, dest);
    assert.equal(built.affiliate, false);
  }
});

test("{{EBAY:search terms}} is a plain eBay search when the campaign ID is missing", () => {
  const result = resolveAffiliatePlaceholders("[Find]({{EBAY:1998 KFC Pokemon Charizard}})", { env: emptyEnv, source: "test" });
  const expected = ebayLink("1998 KFC Pokemon Charizard", emptyEnv);
  assert.equal(result.content, `[Find](${expected.href})`);
  assert.equal(expected.affiliate, false);
  assert.match(expected.href, /https:\/\/www\.ebay\.com\/sch\/i\.html\?_nkw=1998\+KFC\+Pokemon\+Charizard$/);
});

test("each AFFILIATE:PROGRAM form is wrapped when IDs are set", () => {
  for (const key of PROGRAM_KEYS) {
    const token = `{{AFFILIATE:${key.toUpperCase()}}}`;
    const result = resolveAffiliatePlaceholders(`[Shop](${token})`, { env: filledEnv, source: "test" });
    const built = buildAffiliateLink(key, undefined, filledEnv);
    assert.equal(result.content, `[Shop](${built.href})`);
    assert.equal(built.affiliate, true);
    assert.equal(built.rel, AFFILIATE_REL);
    assert.notEqual(built.href, PROGRAMS[key].defaultUrl);
    assert.ok(result.urls.includes(built.href));
    assert.equal(result.hasAffiliates, true);
  }
});

test("each AFFILIATE:PROGRAM:https form is wrapped when IDs are set", () => {
  for (const key of PROGRAM_KEYS) {
    const dest = defaultDestinations[key];
    const token = `{{AFFILIATE:${key.toUpperCase()}:${dest}}}`;
    const result = resolveAffiliatePlaceholders(`[Shop](${token})`, { env: filledEnv, source: "test" });
    const built = buildAffiliateLink(key, dest, filledEnv);
    assert.equal(result.content, `[Shop](${built.href})`);
    assert.equal(built.affiliate, true);
    assert.equal(built.rel, AFFILIATE_REL);
    assert.notEqual(built.href, dest);
  }
});

test("{{EBAY:search terms}} includes campid when the campaign ID is set", () => {
  const result = resolveAffiliatePlaceholders("[Find]({{EBAY:1998 KFC Pokemon Charizard}})", { env: filledEnv, source: "test" });
  const expected = ebayLink("1998 KFC Pokemon Charizard", filledEnv);
  assert.equal(result.content, `[Find](${expected.href})`);
  assert.equal(expected.affiliate, true);
  assert.match(expected.href, /campid=test-camp-id/);
});

test("unknown program keys fail with a clear error", () => {
  assert.throws(
    () => resolveAffiliatePlaceholders("[x]({{AFFILIATE:NOTAPROGRAM}})", { source: "sample.md" }),
    /sample\.md: unknown affiliate program "NOTAPROGRAM".*EBAY, BCW, ULTRAPRO, TCGPLAYER, BUYEE, AMAZON/,
  );
});

test("malformed placeholders fail with a clear error", () => {
  assert.throws(
    () => resolveAffiliatePlaceholders("[x]({{AFFILIATE:BCW:http://insecure.example}})", { source: "sample.md" }),
    /invalid affiliate placeholder/,
  );
  assert.throws(
    () => resolveAffiliatePlaceholders("[x]({{EBAY:}})", { source: "sample.md" }),
    /missing search terms/,
  );
});

test("program keys are case-insensitive", () => {
  const lower = resolveAffiliatePlaceholders("{{AFFILIATE:bcw}}", { env: emptyEnv });
  const mixed = resolveAffiliatePlaceholders("{{AFFILIATE:UltraPro}}", { env: emptyEnv });
  assert.equal(lower.content, PROGRAMS.bcw.defaultUrl);
  assert.equal(mixed.content, PROGRAMS.ultrapro.defaultUrl);
});

test("the example post uses every placeholder form and stays a draft", () => {
  const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "../content/blog/example-affiliate-placeholders.mdx");
  const raw = fs.readFileSync(file, "utf8");
  const { data, content } = matter(raw);
  assert.equal(data.draft, true);
  for (const key of PROGRAM_KEYS) {
    const upper = key.toUpperCase();
    assert.match(content, new RegExp(`\\{\\{AFFILIATE:${upper}\\}\\}`));
    assert.match(content, new RegExp(`\\{\\{AFFILIATE:${upper}:https://`));
  }
  assert.match(content, /\{\{EBAY:[^}]+\}\}/);
  const resolved = resolveAffiliatePlaceholders(content, { env: emptyEnv, source: "example-affiliate-placeholders.mdx" });
  // TCGplayer ships with a baked-in Impact base, so it is affiliated even without env IDs.
  assert.equal(resolved.hasAffiliates, true);
  assert.ok(resolved.urls.every((href) => href.startsWith(TCGPLAYER_AFFILIATE_BASE)));
  const withIds = resolveAffiliatePlaceholders(content, { env: filledEnv, source: "example-affiliate-placeholders.mdx" });
  assert.equal(withIds.hasAffiliates, true);
  assert.ok(withIds.urls.length > resolved.urls.length);
  assert.notEqual(withIds.content, resolved.content);
});


test("BCW uses a ShareASale r.cfm deep link with u, m, and urllink", () => {
  const dest = defaultDestinations.bcw;
  const built = buildAffiliateLink("bcw", dest, filledEnv);
  const url = new URL(built.href);
  assert.equal(url.origin + url.pathname, "https://www.shareasale.com/r.cfm");
  assert.equal(url.searchParams.get("u"), "1549960");
  assert.equal(url.searchParams.get("m"), "46483");
  assert.equal(url.searchParams.get("urllink"), dest.replace(/^https?:\/\//, ""));
  assert.equal(url.searchParams.get("b"), null);
  assert.equal(built.affiliate, true);

  const withBanner = buildAffiliateLink("bcw", dest, {
    ...filledEnv,
    NEXT_PUBLIC_BCW_SHAREASALE_BANNER_ID: "467188",
  });
  assert.equal(new URL(withBanner.href).searchParams.get("b"), "467188");
});

test("BCW stays plain when the ShareASale merchant ID is missing", () => {
  const dest = defaultDestinations.bcw;
  const env = { ...filledEnv, NEXT_PUBLIC_BCW_SHAREASALE_MERCHANT_ID: "" };
  const built = buildAffiliateLink("bcw", dest, env);
  assert.equal(built.href, dest);
  assert.equal(built.affiliate, false);
});

test("BCW can reuse a pasted ShareASale r.cfm URL and set urllink", () => {
  const dest = defaultDestinations.bcw;
  const env = {
    ...filledEnv,
    NEXT_PUBLIC_BCW_AFFILIATE_ID: "https://www.shareasale.com/r.cfm?u=1549960&m=46483",
  };
  const built = buildAffiliateLink("bcw", dest, env);
  const url = new URL(built.href);
  assert.equal(url.searchParams.get("u"), "1549960");
  assert.equal(url.searchParams.get("m"), "46483");
  assert.equal(url.searchParams.get("urllink"), dest.replace(/^https?:\/\//, ""));
  assert.equal(built.affiliate, true);
});

test("Ultra PRO appends rfsn= on the destination (Refersion)", () => {
  const dest = defaultDestinations.ultrapro;
  const built = buildAffiliateLink("ultrapro", dest, filledEnv);
  const url = new URL(built.href);
  assert.equal(url.origin + url.pathname, "https://ultrapro.com/collections/deck-protectors");
  assert.equal(url.searchParams.get("rfsn"), "123456.abc123");
  assert.equal(built.affiliate, true);

  const fromUrl = buildAffiliateLink("ultrapro", dest, {
    ...filledEnv,
    NEXT_PUBLIC_ULTRAPRO_AFFILIATE_ID: "https://ultrapro.com/?rfsn=999888.xyz789",
  });
  assert.equal(new URL(fromUrl.href).searchParams.get("rfsn"), "999888.xyz789");
});

test("eBay is approved by default and can be turned off", () => {
  assert.equal(isProgramApproved("ebay", {}), true);
  assert.equal(isProgramApproved("ebay", { NEXT_PUBLIC_AFFILIATE_APPROVED: "tcgplayer" }), true);
  assert.equal(isProgramApproved("ebay", { NEXT_PUBLIC_EBAY_AFFILIATE_APPROVED: "false" }), false);
  const off = ebayLink("charizard", {
    NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "test-camp-id",
    NEXT_PUBLIC_EBAY_AFFILIATE_APPROVED: "false",
  });
  assert.equal(off.affiliate, false);
  assert.equal(off.href.includes("campid="), false);
  const on = ebayLink("charizard", { NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "test-camp-id" });
  assert.equal(on.affiliate, true);
  assert.match(on.href, /campid=test-camp-id/);
  assert.equal(on.rel, AFFILIATE_REL);
});

test("unapproved programs render a plain link even when an ID is set", () => {
  const env = {
    ...filledEnv,
    NEXT_PUBLIC_AFFILIATE_APPROVED: "ebay",
  };
  const dest = defaultDestinations.bcw;
  const built = buildAffiliateLink("bcw", dest, env);
  assert.equal(built.href, dest);
  assert.equal(built.affiliate, false);

  const approvedByFlag = buildAffiliateLink("bcw", dest, {
    ...filledEnv,
    NEXT_PUBLIC_AFFILIATE_APPROVED: "ebay",
    NEXT_PUBLIC_BCW_AFFILIATE_APPROVED: "true",
  });
  assert.equal(approvedByFlag.affiliate, true);
  assert.match(approvedByFlag.href, /shareasale\.com\/r\.cfm/);

  assert.equal(isProgramApproved("tcgplayer", { NEXT_PUBLIC_AFFILIATE_APPROVED: "TCGPLAYER, BCW" }), true);
  assert.equal(isProgramApproved("amazon", {}), false);
});

test("date filter: past and today are visible, future is hidden in production only", () => {

  const now = new Date("2026-12-02T17:00:00-05:00"); // 5pm Eastern on Dec 2
  const past = { date: "2026-12-01", draft: false };
  const today = { date: "2026-12-02", draft: false };
  const future = { date: "2026-12-03", draft: false };

  assert.equal(isScheduledForFuture(past.date, now), false);
  assert.equal(isScheduledForFuture(today.date, now), false);
  assert.equal(isScheduledForFuture(future.date, now), true);

  const production = { now, env: { VERCEL_ENV: "production" } };
  const preview = { now, env: { VERCEL_ENV: "preview" } };
  const dev = { now, env: {} };

  assert.equal(isPubliclyVisible(past, production), true);
  assert.equal(isPubliclyVisible(today, production), true);
  assert.equal(isPubliclyVisible(future, production), false);

  assert.equal(isPubliclyVisible(future, preview), true);
  assert.equal(isPubliclyVisible(future, dev), true);
  assert.equal(postVisibilityBadge(future, { now }), "Scheduled");
  assert.equal(postVisibilityBadge(today, { now }), null);
});

test("a post becomes visible at 00:00 America/New_York on its date, including around DST", () => {
  const winter = publishAtNewYork("2026-12-14");
  assert.equal(winter.toISOString(), "2026-12-14T05:00:00.000Z"); // EST, UTC-5
  assert.equal(isPubliclyVisible({ date: "2026-12-14" }, { now: new Date("2026-12-14T04:59:59.000Z"), env: { VERCEL_ENV: "production" } }), false);
  assert.equal(isPubliclyVisible({ date: "2026-12-14" }, { now: new Date("2026-12-14T05:00:00.000Z"), env: { VERCEL_ENV: "production" } }), true);

  const summer = publishAtNewYork("2026-06-15");
  assert.equal(summer.toISOString(), "2026-06-15T04:00:00.000Z"); // EDT, UTC-4

  const draft = { date: "2026-01-01", draft: true };
  assert.equal(isPubliclyVisible(draft, { env: { VERCEL_ENV: "production" } }), false);
  assert.equal(isPubliclyVisible(draft, { env: { VERCEL_ENV: "preview" } }), true);
  assert.equal(postVisibilityBadge(draft), "Draft");
});

test("tag slugs fold accents and apostrophes, matching Content PR #3 tags", () => {
  assert.equal(tagSlug("Pokémon"), "pokemon");
  assert.equal(tagSlug("Collector's guide"), "collectors-guide");
  assert.equal(tagSlug("Buying guide"), "buying-guide");
  assert.equal(tagSlug("Japanese promos"), "japanese-promos");
});

test("frontmatter shaped like Content PR #3 is accepted by the field rules", () => {
  const yaml = `---
title: "How to spot fake vintage Pokémon cards: a collector's authentication guide"
description: "How to spot fake vintage Pokémon cards: the checks collectors and graders use, their limits, and which cards need extra care, with a source for every claim."
date: "2026-12-14"
author: "Satoshi Finds"
tags: ["Pokémon", "Authentication", "Counterfeits", "Buying guide"]
keywords: ["how to spot fake pokemon cards", "fake pokemon cards"]
---

See [sold listings]({{EBAY:PSA 10 1999 Pokemon Base Set Charizard 4/102}}).
`;
  const { data, content } = matter(yaml);
  assert.equal(typeof data.title, "string");
  assert.equal(typeof data.description, "string");
  assert.equal(data.date, "2026-12-14");
  assert.equal(data.author, "Satoshi Finds");
  assert.deepEqual(data.tags, ["Pokémon", "Authentication", "Counterfeits", "Buying guide"]);
  assert.ok(Array.isArray(data.keywords));
  assert.equal(data.draft, undefined);
  assert.equal(data.heroImage, undefined);
  const resolved = resolveAffiliatePlaceholders(content, { env: emptyEnv, source: "how-to-spot-fake-vintage-pokemon-cards.md" });
  assert.match(resolved.content, /ebay\.com\/sch/);
});

test("TCGplayer is approved by default and uses the Impact vanity constant without an env var", () => {
  assert.equal(isProgramApproved("tcgplayer", {}), true);
  assert.equal(isProgramApproved("tcgplayer", { NEXT_PUBLIC_TCGPLAYER_AFFILIATE_APPROVED: "false" }), false);
  const dest = defaultDestinations.tcgplayer;
  const built = buildAffiliateLink("tcgplayer", dest, {});
  assert.equal(built.affiliate, true);
  assert.equal(built.rel, AFFILIATE_REL);
  const url = new URL(built.href);
  assert.equal(url.origin + url.pathname, TCGPLAYER_AFFILIATE_BASE);
  assert.equal(url.searchParams.get("u"), dest);
  const off = buildAffiliateLink("tcgplayer", dest, { NEXT_PUBLIC_TCGPLAYER_AFFILIATE_APPROVED: "false" });
  assert.equal(off.affiliate, false);
  assert.equal(off.href, dest);
});

test("buildTcgplayerLink deep-links via u= and tags subId1/subId2", () => {
  const product = "https://prices.pokemontcg.io/tcgplayer/227168";
  const link = buildTcgplayerLink(product, { slug: "umbreon-vmax-alt-art-215-203-value", position: "hero" }, {});
  assert.equal(link.affiliate, true);
  const url = new URL(link.href);
  assert.equal(url.origin + url.pathname, TCGPLAYER_AFFILIATE_BASE);
  assert.equal(url.searchParams.get("u"), "https://www.tcgplayer.com/product/227168");
  assert.equal(url.searchParams.get("subId1"), "umbreon-vmax-alt-art-215-203-value");
  assert.equal(url.searchParams.get("subId2"), "hero");
  assert.equal(tcgplayerCanonicalUrl("227168"), "https://www.tcgplayer.com/product/227168");
  assert.equal(tcgplayerCanonicalUrl(product), "https://www.tcgplayer.com/product/227168");
  assert.equal(
    tcgplayerSearchUrl("Umbreon VMAX 215/203"),
    "https://www.tcgplayer.com/search/all/product?q=Umbreon+VMAX+215%2F203",
  );
});

test("EPN customid is <page-slug>-<position> and matches TCGplayer subIds", () => {
  const tags = { slug: "umbreon-vmax-alt-art-215-203-value", position: "inline-2" };
  const ebay = withAffiliateTags(ebayLink("Umbreon VMAX 215/203", filledEnv), tags);
  assert.equal(new URL(ebay.href).searchParams.get("customid"), "umbreon-vmax-alt-art-215-203-value-inline-2");
  assert.match(ebay.href, /campid=test-camp-id/);
  const tcg = buildTcgplayerLink("https://www.tcgplayer.com/product/227168", tags, {});
  assert.equal(new URL(tcg.href).searchParams.get("subId1"), "umbreon-vmax-alt-art-215-203-value");
  assert.equal(new URL(tcg.href).searchParams.get("subId2"), "inline-2");
});

test("{{EBAY}} and {{EBAY_SOLD}} placeholders use slug plus inline / sold-comps positions", () => {
  const markdown = "[Live]({{EBAY:Umbreon VMAX 215/203}}) and [Sold]({{EBAY_SOLD:Umbreon VMAX 215/203}}) then [Again]({{EBAY:Umbreon VMAX 215/203 PSA 10}})";
  const resolved = resolveAffiliatePlaceholders(markdown, {
    env: filledEnv,
    source: "test.md",
    slug: "umbreon-vmax-alt-art-215-203-value",
  });
  const customIds = resolved.urls.map((href) => new URL(href).searchParams.get("customid"));
  assert.deepEqual(customIds, [
    "umbreon-vmax-alt-art-215-203-value-inline-1",
    "umbreon-vmax-alt-art-215-203-value-sold-comps",
    "umbreon-vmax-alt-art-215-203-value-inline-2",
  ]);
});

test("mapClickSource maps utm and referrer to the registered click_source values", () => {
  assert.equal(mapClickSource({ utmSource: "twitter" }), "x");
  assert.equal(mapClickSource({ utmSource: "X" }), "x");
  assert.equal(mapClickSource({ utmSource: "instagram" }), "ig");
  assert.equal(mapClickSource({ utmSource: "ig" }), "ig");
  assert.equal(mapClickSource({ utmSource: "facebook" }), "fb");
  assert.equal(mapClickSource({ utmSource: "fb" }), "fb");
  assert.equal(mapClickSource({ utmSource: "google" }), "organic");
  assert.equal(mapClickSource({ referrer: "https://t.co/abc" }), "organic");
  assert.equal(mapClickSource({ referrer: "https://www.satoshifinds.org/blog/hello" }), "direct");
  assert.equal(mapClickSource({}), "direct");
  assert.equal(pageSlugFromPath("/blog/umbreon-vmax-alt-art-215-203-value?x=1"), "umbreon-vmax-alt-art-215-203-value");
  assert.equal(pageSlugFromPath("/"), "home");
});

test("resolveClickSource persists the first landing value in sessionStorage", () => {
  const store = new Map();
  const storage = {
    getItem(key) { return store.has(key) ? store.get(key) : null; },
    setItem(key, value) { store.set(key, value); },
  };
  assert.equal(resolveClickSource({ search: "?utm_source=ig", referrer: "https://instagram.com/", storage }), "ig");
  assert.equal(resolveClickSource({ search: "", referrer: "", storage }), "ig");
  assert.equal(resolveClickSource({ search: "?utm_source=x", referrer: "https://t.co/x", storage }), "ig");
});

test("buildAmazonLink tags a valid ASIN and rejects invalid ones", () => {
  assert.equal(AMAZON_TAG, "satoshifinds-20");
  assert.equal(AMAZON_ASSOCIATE_DISCLOSURE, "As an Amazon Associate I earn from qualifying purchases.");
  assert.equal(normalizeAmazonAsin("b0abcde123"), "B0ABCDE123");
  assert.equal(normalizeAmazonAsin("short"), "");
  const link = buildAmazonLink("b0abcde123");
  assert.equal(link.affiliate, true);
  assert.equal(link.program, "amazon");
  assert.equal(link.rel, AFFILIATE_REL);
  assert.equal(link.asin, "B0ABCDE123");
  assert.equal(link.href, "https://www.amazon.com/dp/B0ABCDE123?tag=satoshifinds-20");
  assert.throws(() => buildAmazonLink(""), /10 characters/);
  assert.throws(() => buildAmazonLink("not-an-asin"), /10 characters/);
  assert.throws(() => buildAmazonLink("B0ABCDE12"), /10 characters/);
  assert.throws(() => buildAmazonLink("B0ABCDE1234"), /10 characters/);
  assert.throws(() => buildAmazonLink("B0ABCD-123"), /10 characters/);
});

test("Amazon placeholders stay untagged unless the program is approved", () => {
  assert.equal(isProgramApproved("amazon", {}), false);
  const dest = "https://www.amazon.com/dp/B0ABCDE123";
  const off = buildAffiliateLink("amazon", dest, {});
  assert.equal(off.affiliate, false);
  assert.equal(off.href, dest);
  const on = buildAffiliateLink("amazon", dest, { NEXT_PUBLIC_AMAZON_AFFILIATE_APPROVED: "true" });
  assert.equal(on.affiliate, true);
  assert.equal(new URL(on.href).searchParams.get("tag"), AMAZON_TAG);
  assert.equal(on.rel, AFFILIATE_REL);
});

test("affiliateLinkAttrs records amazon as the retailer", () => {
  const attrs = affiliateLinkAttrs({
    retailer: "amazon",
    item: "B0ABCDE123",
    position: "hero",
    slug: "prismatic-evolutions-sealed-price-guide",
  });
  assert.equal(attrs["data-affiliate"], "amazon");
  assert.equal(attrs["data-affiliate-item"], "B0ABCDE123");
  assert.equal(attrs["data-affiliate-position"], "hero");
  assert.equal(attrs["data-affiliate-slug"], "prismatic-evolutions-sealed-price-guide");
});
