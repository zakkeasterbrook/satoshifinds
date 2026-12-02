import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

import {
  PROGRAM_KEYS,
  PROGRAMS,
  buildAffiliateLink,
  ebayLink,
  resolveAffiliatePlaceholders,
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
  NEXT_PUBLIC_EBAY_CAMPAIGN_ID: "test-camp-id",
  NEXT_PUBLIC_BCW_AFFILIATE_ID: "test-bcw-acc",
  NEXT_PUBLIC_ULTRAPRO_AFFILIATE_ID: "https://partners.example.test/ultrapro",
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
  for (const key of PROGRAM_KEYS) {
    const token = `{{AFFILIATE:${key.toUpperCase()}}}`;
    const result = resolveAffiliatePlaceholders(`[Shop](${token})`, { env: emptyEnv, source: "test" });
    assert.equal(result.content, `[Shop](${PROGRAMS[key].defaultUrl})`);
    assert.equal(result.hasAffiliates, true);
    assert.ok(result.urls.includes(PROGRAMS[key].defaultUrl));
    const built = buildAffiliateLink(key, undefined, emptyEnv);
    assert.equal(built.href, PROGRAMS[key].defaultUrl);
    assert.equal(built.affiliate, false);
  }
});

test("each AFFILIATE:PROGRAM:https form falls back to the plain destination when IDs are missing", () => {
  for (const key of PROGRAM_KEYS) {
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
    assert.notEqual(built.href, PROGRAMS[key].defaultUrl);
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
  assert.equal(lower.urls[0], PROGRAMS.bcw.defaultUrl);
  assert.equal(mixed.urls[0], PROGRAMS.ultrapro.defaultUrl);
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
  assert.ok(resolved.hasAffiliates);
  const withIds = resolveAffiliatePlaceholders(content, { env: filledEnv, source: "example-affiliate-placeholders.mdx" });
  assert.notEqual(withIds.content, resolved.content);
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
