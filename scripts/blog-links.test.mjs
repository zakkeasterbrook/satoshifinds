import test from "node:test";
import assert from "node:assert/strict";

import {
  parseInternalBlogLink,
  extractInternalBlogLinks,
  findBrokenInternalBlogLinks,
  internalBlogLinkState,
} from "../src/lib/blog-links.mjs";

const catalog = [
  { slug: "live-guide", date: "2026-11-01", draft: false },
  { slug: "scheduled-guide", date: "2026-12-08", draft: false },
  { slug: "draft-guide", date: "2026-01-15", draft: true },
];

const now = new Date("2026-12-02T17:00:00-05:00");
const production = { now, env: { VERCEL_ENV: "production" } };
const preview = { now, env: { VERCEL_ENV: "preview" } };
const dev = { now, env: {} };

test("parseInternalBlogLink accepts relative, absolute, hash, and query forms", () => {
  const cases = [
    "/blog/how-to-store-vintage-pokemon-cards",
    "/blog/how-to-store-vintage-pokemon-cards/",
    "/blog/how-to-store-vintage-pokemon-cards#sleeves",
    "/blog/how-to-store-vintage-pokemon-cards?ref=gift#sleeves",
    "https://www.satoshifinds.org/blog/how-to-store-vintage-pokemon-cards",
    "https://satoshifinds.org/blog/how-to-store-vintage-pokemon-cards#sleeves",
    "https://www.satoshifinds.org/blog/how-to-store-vintage-pokemon-cards?utm=1",
  ];
  for (const href of cases) {
    const parsed = parseInternalBlogLink(href);
    assert.equal(parsed?.slug, "how-to-store-vintage-pokemon-cards", href);
  }
  assert.equal(parseInternalBlogLink("/blog/how-to-store-vintage-pokemon-cards#sleeves").hash, "#sleeves");
  assert.equal(parseInternalBlogLink("/blog/how-to-store-vintage-pokemon-cards?utm=1").search, "?utm=1");
});

test("parseInternalBlogLink ignores other sites, tag pages, and the feed", () => {
  assert.equal(parseInternalBlogLink("https://www.pokevaulttcg.org/blog/how-to-spot-resealed-pokemon-booster-boxes"), null);
  assert.equal(parseInternalBlogLink("/blog/tag/pokemon"), null);
  assert.equal(parseInternalBlogLink("/blog/rss.xml"), null);
  assert.equal(parseInternalBlogLink("/blog"), null);
  assert.equal(parseInternalBlogLink("/stories/how-to-store-vintage-pokemon-cards"), null);
  assert.equal(parseInternalBlogLink("https://example.com/blog/live-guide"), null);
});

test("a live post stays a real link in production and preview", () => {
  for (const href of ["/blog/live-guide", "https://www.satoshifinds.org/blog/live-guide#intro"]) {
    const prod = internalBlogLinkState(href, catalog, production);
    assert.equal(prod.kind, "live");
    assert.equal(prod.linked, true);
    assert.equal(prod.hint, null);
    assert.equal(prod.slug, "live-guide");

    const pre = internalBlogLinkState(href, catalog, preview);
    assert.equal(pre.kind, "live");
    assert.equal(pre.linked, true);
    assert.equal(pre.hint, null);
  }
});

test("a scheduled post is plain text plus coming soon in production, and a Scheduled link in preview/dev", () => {
  const href = "/blog/scheduled-guide";
  const prod = internalBlogLinkState(href, catalog, production);
  assert.equal(prod.kind, "unpublished");
  assert.equal(prod.linked, false);
  assert.equal(prod.hint, "coming soon");

  for (const env of [preview, dev]) {
    const state = internalBlogLinkState(href, catalog, env);
    assert.equal(state.kind, "unpublished");
    assert.equal(state.linked, true);
    assert.equal(state.hint, "Scheduled");
  }
});

test("a draft post is plain text plus coming soon in production, and a Draft link in preview", () => {
  const href = "/blog/draft-guide";
  const prod = internalBlogLinkState(href, catalog, production);
  assert.equal(prod.kind, "unpublished");
  assert.equal(prod.linked, false);
  assert.equal(prod.hint, "coming soon");

  const pre = internalBlogLinkState(href, catalog, preview);
  assert.equal(pre.kind, "unpublished");
  assert.equal(pre.linked, true);
  assert.equal(pre.hint, "Draft");
});

test("a missing slug is reported as a broken internal link", () => {
  const markdown = "See the [missing guide](/blog/does-not-exist-yet) for details.";
  const errors = findBrokenInternalBlogLinks(markdown, catalog.map((post) => post.slug), "gift-guide.md");
  assert.equal(errors.length, 1);
  assert.match(errors[0], /broken internal link/);
  assert.match(errors[0], /gift-guide\.md/);
  assert.match(errors[0], /does-not-exist-yet/);

  const state = internalBlogLinkState("/blog/does-not-exist-yet", catalog, production);
  assert.equal(state.kind, "missing");
  assert.equal(state.linked, false);
});

test("hash and absolute links to a scheduled post still resolve the same slug", () => {
  const hrefs = [
    "/blog/scheduled-guide#binders",
    "https://www.satoshifinds.org/blog/scheduled-guide?from=gifts#binders",
  ];
  for (const href of hrefs) {
    const parsed = parseInternalBlogLink(href);
    assert.equal(parsed.slug, "scheduled-guide");
    assert.equal(parsed.hash, "#binders");
    const prod = internalBlogLinkState(href, catalog, production);
    assert.equal(prod.kind, "unpublished");
    assert.equal(prod.linked, false);
    assert.equal(prod.hint, "coming soon");
    const pre = internalBlogLinkState(href, catalog, preview);
    assert.equal(pre.linked, true);
    assert.equal(pre.hint, "Scheduled");
  }
});

test("link extraction finds relative, absolute, reference, and HTML hrefs, and skips other sites", () => {
  const markdown = `
See the [storage guide](/blog/how-to-store-vintage-pokemon-cards) and
the [absolute form](https://www.satoshifinds.org/blog/best-binders-for-vintage-pokemon-cards#start).

[buyee]: /blog/how-to-buy-pokemon-cards-from-japan-with-buyee
Also <https://www.satoshifinds.org/blog/live-guide> and <a href="/blog/draft-guide">draft</a>.

Do not treat [an external article](https://www.pokevaulttcg.org/blog/how-to-spot-resealed-pokemon-booster-boxes) as ours.
`;
  const links = extractInternalBlogLinks(markdown);
  const slugs = links.map((link) => link.slug).sort();
  assert.deepEqual(slugs, [
    "best-binders-for-vintage-pokemon-cards",
    "draft-guide",
    "how-to-buy-pokemon-cards-from-japan-with-buyee",
    "how-to-store-vintage-pokemon-cards",
    "live-guide",
  ]);
  assert.equal(
    findBrokenInternalBlogLinks(markdown, [
      "how-to-store-vintage-pokemon-cards",
      "best-binders-for-vintage-pokemon-cards",
      "how-to-buy-pokemon-cards-from-japan-with-buyee",
      "live-guide",
      "draft-guide",
    ], "sample.md").length,
    0,
  );
});

test("a scheduled post becomes live at 00:00 America/New_York on its date", () => {
  const href = "/blog/scheduled-guide";
  const before = internalBlogLinkState(href, catalog, { now: new Date("2026-12-08T04:59:59.000Z"), env: { VERCEL_ENV: "production" } });
  const after = internalBlogLinkState(href, catalog, { now: new Date("2026-12-08T05:00:00.000Z"), env: { VERCEL_ENV: "production" } });
  assert.equal(before.kind, "unpublished");
  assert.equal(before.linked, false);
  assert.equal(after.kind, "live");
  assert.equal(after.linked, true);
});
