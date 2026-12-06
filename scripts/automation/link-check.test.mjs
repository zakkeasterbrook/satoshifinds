import assert from "node:assert/strict";
import test from "node:test";
import { interleaveByHost, isoWeek, renderReport, runLinkCheck, seededOrder } from "./link-check.mjs";
import { page, sitemapXml, startServer } from "./test-server.mjs";

const opts = { attempts: 1, backoffMs: 1, externalGapMs: 0, timeoutMs: 3000 };
const GOOD_EBAY = "https://www.ebay.com/sch/i.html?_nkw=x&campid=5339268282&toolid=10001";

test("link check finds broken internal links, bad eBay tags and dead outside links, and ignores the rest", async () => {
  const routes = {};
  const server = await startServer(routes);
  Object.assign(routes, {
    "/sitemap.xml": { type: "application/xml", body: sitemapXml(server.origin, ["/", "/guide"]) },
    "/": page("Home", ["/guide", "/guide/", "/missing", "/file.pdf", `${server.other}/alive`, `${server.other}/gone`, GOOD_EBAY, "https://ebay.com/inf/satoshifinds"]),
    "/guide": page("Guide", ["/", "https://www.ebay.com/itm/123", "https://www.ebay.com/itm/9?campid=1", "https://www.ebay.com/help/x?id=1", `${server.other}/blocked`, `${server.other}/gone`]),
    "/file.pdf": { type: "application/pdf", body: "%PDF" },
    "/alive": "<html>ok</html>",
    "/gone": { status: 404, body: "no" },
    "/blocked": { status: 403, body: "bot wall" },
  });
  try {
    const report = await runLinkCheck({ origin: server.origin, ...opts });
    assert.equal(report.ok, false);
    assert.deepEqual(report.brokenInternal.map((r) => new URL(r.url).pathname), ["/missing"]);
    assert.deepEqual(report.affiliateProblems.map((r) => r.problem).sort(), ["missing campid", "wrong campid 1"]);
    assert.deepEqual(report.deadExternal.map((r) => new URL(r.url).pathname), ["/gone"]);
    assert.equal(report.deadExternal[0].count, 2, "dead link is reported once with both source pages counted");
    assert.deepEqual(report.warnExternal.map((r) => new URL(r.url).pathname), ["/blocked"]);
    assert.equal(report.brokenSitemapPages.length, 0);
    assert.equal(report.totals.pages, 2);
    assert.match(renderReport(report), /PROBLEMS FOUND/);
  } finally { await server.close(); }
});

test("a clean site reports ok, and a failing sitemap page is an error", async () => {
  const routes = {};
  const server = await startServer(routes);
  Object.assign(routes, {
    "/sitemap.xml": { type: "application/xml", body: sitemapXml(server.origin, ["/", "/a"]) },
    "/": page("Home", ["/a", GOOD_EBAY]), "/a": page("A", ["/"]),
  });
  try {
    const clean = await runLinkCheck({ origin: server.origin, ...opts });
    assert.equal(clean.ok, true, JSON.stringify(clean));
    assert.equal(clean.totals.ebayLinks, 1);
    routes["/a"] = { status: 500, body: "boom" };
    const broken = await runLinkCheck({ origin: server.origin, ...opts });
    assert.equal(broken.ok, false);
    assert.equal(broken.brokenSitemapPages.length, 1);
  } finally { await server.close(); }
});

test("an exhausted outside-link budget skips the liveness phase without failing", async () => {
  const routes = {};
  const server = await startServer(routes);
  Object.assign(routes, {
    "/sitemap.xml": { type: "application/xml", body: sitemapXml(server.origin, ["/"]) },
    "/": page("Home", [`${server.other}/gone`]), "/gone": { status: 404 },
  });
  try {
    const report = await runLinkCheck({ origin: server.origin, ...opts, externalBudgetMs: -1 });
    assert.equal(report.totals.externalChecked, 0);
    assert.equal(report.totals.externalCheckable, 1);
    assert.equal(report.ok, true);
  } finally { await server.close(); }
});

test("seededOrder is stable for a seed, differs across seeds, and isoWeek is sane", () => {
  const items = Array.from({ length: 30 }, (_, i) => `https://x.test/${i}`);
  assert.deepEqual(seededOrder(items, 202649), seededOrder(items, 202649));
  assert.notDeepEqual(seededOrder(items, 202649), seededOrder(items, 202650));
  assert.equal(isoWeek(new Date("2026-12-05T12:00:00Z")), 202649);
});

test("interleaveByHost alternates hosts and keeps every URL", () => {
  const urls = ["https://a.test/1", "https://a.test/2", "https://a.test/3", "https://b.test/1", "https://c.test/1", "https://c.test/2"];
  assert.deepEqual(interleaveByHost(urls), ["https://a.test/1", "https://b.test/1", "https://c.test/1", "https://a.test/2", "https://c.test/2", "https://a.test/3"]);
});
