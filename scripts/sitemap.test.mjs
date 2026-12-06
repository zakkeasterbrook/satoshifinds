import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import {
  SITEMAP_IDS, childSitemapUrl, latestLastModified, sharedLastModProblems, sitemapGroup, sitemapGroupOfUrl, sitemapIndexXml,
} from "../src/lib/sitemap-core.mjs";
import { getPriceGuides, isPriceGuide } from "../src/lib/price-guides.mjs";
import { fetchSitemapUrls } from "./automation/lib.mjs";
import { sitemapChildUrls } from "./indexnow.mjs";

const origin = "https://www.satoshifinds.org";

test("sitemap split has a guides and an archive sitemap", () => {
  assert.deepEqual(SITEMAP_IDS, ["guides", "archive"]);
  assert.equal(childSitemapUrl(origin, "guides"), `${origin}/sitemap/guides.xml`);
  assert.equal(childSitemapUrl(origin, "archive"), `${origin}/sitemap/archive.xml`);
});

test("guides, hubs and tools go to guides; card records go to archive", () => {
  for (const path of ["/", "/blog", "/blog/base-set-charizard-price-guide", "/blog/tag/price-guide", "/pokemon", "/one-piece", "/gifts", "/buying-guides", "/tools/population", "/checklists/topps-tv-series-1", "/sets", "/sets/151", "/sets/prismatic-evolutions", "/stories/x", "/shop", "/about"]) {
    assert.equal(sitemapGroup(path), "guides", path);
  }
  for (const path of ["/luffy-files", "/luffy-files/cards/bandai-st09-011", "/pikachu", "/pikachu/P001", "/carddass/001", "/carddass", "/research/1998-kfc-pokemon", "/research/x/cards/y"]) {
    assert.equal(sitemapGroup(path), "archive", path);
  }
  assert.equal(sitemapGroup("/luffy-filesx"), "guides");
  assert.equal(sitemapGroupOfUrl(`${origin}/pikachu/P001`), "archive");
  assert.equal(sitemapGroupOfUrl(origin), "guides");
});

test("sitemap index lists each child and only carries a real lastmod", () => {
  const xml = sitemapIndexXml(origin, [{ id: "guides", lastModified: new Date("2026-12-05T12:00:00Z") }, { id: "archive" }]);
  assert.match(xml, /<sitemapindex xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<loc>https:\/\/www\.satoshifinds\.org\/sitemap\/guides\.xml<\/loc><lastmod>2026-12-05T12:00:00\.000Z<\/lastmod>/);
  assert.match(xml, /<sitemap><loc>https:\/\/www\.satoshifinds\.org\/sitemap\/archive\.xml<\/loc><\/sitemap>/);
  assert.deepEqual(sitemapChildUrls(xml), [`${origin}/sitemap/guides.xml`, `${origin}/sitemap/archive.xml`]);
});

test("latestLastModified ignores entries without a date and returns undefined when none has one", () => {
  assert.equal(latestLastModified([{ url: "a" }, { url: "b", lastModified: "garbage" }]), undefined);
  assert.equal(latestLastModified([{ url: "a" }, { url: "b", lastModified: new Date("2026-01-02") }, { url: "c", lastModified: "2026-03-04" }]).toISOString(), "2026-03-04T00:00:00.000Z");
});

test("a shared build timestamp is flagged, distinct content dates are not", () => {
  const shared = Array.from({ length: 40 }, (_, i) => ({ url: `u${i}`, lastModified: new Date("2026-12-06T01:33:45Z") }));
  assert.equal(sharedLastModProblems(shared).length, 1);
  const honest = Array.from({ length: 40 }, (_, i) => ({ url: `u${i}`, lastModified: new Date(Date.UTC(2026, 0, 1 + i)) }));
  assert.deepEqual(sharedLastModProblems(honest), []);
  assert.deepEqual(sharedLastModProblems([{ url: "x" }, { url: "y" }]), []);
});

test("price guides are recognised by tag or slug, newest first", () => {
  assert.equal(isPriceGuide({ slug: "a", tags: ["Price guide"] }), true);
  assert.equal(isPriceGuide({ slug: "base-set-venusaur-15-102-value", tags: [] }), true);
  assert.equal(isPriceGuide({ slug: "pokemon-gifts-for-kids-2026", tags: ["Gifts"] }), false);
  const sorted = getPriceGuides([
    { slug: "a-price-guide", title: "A", date: "2026-11-01" }, { slug: "b-price-guide", title: "B", date: "2026-12-05" }, { slug: "c", title: "C", date: "2026-12-06", tags: [] },
  ]);
  assert.deepEqual(sorted.map((p) => p.slug), ["b-price-guide", "a-price-guide"]);
});

test("monitors follow a sitemap index to its child sitemaps", async () => {
  const bodies = {
    "/sitemap.xml": `<sitemapindex><sitemap><loc>${origin}/sitemap/guides.xml</loc></sitemap><sitemap><loc>${origin}/sitemap/archive.xml</loc></sitemap></sitemapindex>`,
    "/sitemap/guides.xml": `<urlset><url><loc>${origin}/blog/a</loc></url></urlset>`,
    "/sitemap/archive.xml": `<urlset><url><loc>${origin}/pikachu/P001</loc></url><url><loc>${origin}/blog/a</loc></url></urlset>`,
  };
  const fetchImpl = async (url) => {
    const body = bodies[new URL(url).pathname];
    return new Response(body ?? "nope", { status: body ? 200 : 404 });
  };
  const result = await fetchSitemapUrls(`${origin}/sitemap.xml`, { attempts: 1, fetchImpl });
  assert.deepEqual(result.urls, [`${origin}/blog/a`, `${origin}/pikachu/P001`]);
  assert.deepEqual(result.failedChildren, []);
  delete bodies["/sitemap/archive.xml"];
  const broken = await fetchSitemapUrls(`${origin}/sitemap.xml`, { attempts: 1, fetchImpl });
  assert.equal(broken.failedChildren.length, 1);
});

test("a flat sitemap still works for the monitors", async () => {
  const fetchImpl = async () => new Response(`<urlset><url><loc>${origin}/x</loc></url></urlset>`);
  assert.deepEqual((await fetchSitemapUrls(`${origin}/sitemap.xml`, { attempts: 1, fetchImpl })).urls, [`${origin}/x`]);
});

test("sitemap source never stamps one build time on every URL", () => {
  const src = fs.readFileSync(new URL("../src/lib/sitemap-entries.ts", import.meta.url), "utf8");
  assert.doesNotMatch(src, /new Date\(\)/, "no 'now' lastmod");
  // Dataset-wide dates must not be stamped on card records.
  assert.doesNotMatch(src, /"\/luffy-files\/cards\/" \+ slug, luffyDate/);
  assert.doesNotMatch(src, /\/pikachu\/\$\{encodeURIComponent\(card\.id\)\}`, pikachuDate/);
  assert.doesNotMatch(src, /\/carddass\/\$\{encodeURIComponent\(card\.id\)\}`, carddassDate/);
});

test("shallow-clone file dates are treated as unknown", () => {
  const src = fs.readFileSync(new URL("../src/lib/source-dates.ts", import.meta.url), "utf8");
  assert.match(src, /is-shallow-repository/);
});

test("single Luffy card pages do not emit an incomplete Dataset", () => {
  const src = fs.readFileSync(new URL("../src/app/luffy-files/cards/[slug]/page.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(src, /"@type":"Dataset"/);
  assert.match(src, /"@type":"CollectionPage"/);
});
