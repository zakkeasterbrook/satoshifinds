import assert from "node:assert/strict";
import test from "node:test";
import { ebayTagProblem, extractLinks, hostLimiter, isDeadStatus, parseArgs, parseSitemap, pool } from "./lib.mjs";

test("extractLinks resolves, decodes and skips non-http links", () => {
  const html = `<a href="/blog/a?x=1&amp;y=2">a</a><a class="c" href='https://example.com/p#frag'>b</a>
    <a href="mailto:a@b.c">m</a><a href="#top">t</a><a href="javascript:void(0)">j</a><a href="tel:123">t</a>`;
  assert.deepEqual(extractLinks(html, "https://www.satoshifinds.org/shop"), [
    "https://www.satoshifinds.org/blog/a?x=1&y=2",
    "https://example.com/p#frag",
  ]);
});

test("ebayTagProblem flags missing and wrong campids but not exempt pages or other hosts", () => {
  const good = "https://www.ebay.com/sch/i.html?_nkw=charizard&mkcid=1&campid=5339268282&toolid=10001";
  assert.equal(ebayTagProblem(good), "");
  assert.equal(ebayTagProblem("https://www.ebay.com/itm/123"), "missing campid");
  assert.equal(ebayTagProblem("https://www.ebay.com/itm/123?campid=999"), "wrong campid 999");
  assert.equal(ebayTagProblem("https://ebay.com/inf/satoshifinds"), "");
  assert.equal(ebayTagProblem("https://www.ebay.com/help/policies/x?id=1"), "");
  assert.equal(ebayTagProblem("https://www.pricecharting.com/game/x"), "");
  assert.equal(ebayTagProblem("https://notebay.com/itm/1"), "");
  assert.equal(ebayTagProblem("https://evilebay.com/itm/1"), "");
});

test("parseSitemap reads loc entries and decodes entities", () => {
  assert.deepEqual(parseSitemap("<urlset><url><loc>https://a.test/x?a=1&amp;b=2</loc></url><url><loc> https://a.test/y </loc></url></urlset>"), ["https://a.test/x?a=1&b=2", "https://a.test/y"]);
});

test("pool never exceeds the concurrency limit and keeps order", async () => {
  let active = 0, peak = 0;
  const out = await pool([1, 2, 3, 4, 5, 6], 2, async (n) => { active += 1; peak = Math.max(peak, active); await new Promise((r) => setTimeout(r, 5)); active -= 1; return n * 2; });
  assert.deepEqual(out, [2, 4, 6, 8, 10, 12]);
  assert.equal(peak, 2);
});

test("hostLimiter caps concurrency per host", async () => {
  const limited = hostLimiter(2, 0);
  let active = 0, peak = 0;
  await Promise.all(Array.from({ length: 6 }, () => limited("h", async () => { active += 1; peak = Math.max(peak, active); await new Promise((r) => setTimeout(r, 5)); active -= 1; })));
  assert.equal(peak, 2);
});

test("parseArgs and isDeadStatus", () => {
  assert.deepEqual(parseArgs(["--a", "1", "--flag", "--b", "x", "pos"]), { _: ["pos"], a: "1", flag: true, b: "x" });
  assert.ok(isDeadStatus(404) && isDeadStatus(410));
  assert.ok(!isDeadStatus(403) && !isDeadStatus(429) && !isDeadStatus(500));
});
