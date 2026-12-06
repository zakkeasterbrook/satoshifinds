import assert from "node:assert/strict";
import test from "node:test";
import { runHealthCheck, renderReport } from "./health-check.mjs";
import { page, sitemapXml, startServer } from "./test-server.mjs";

const common = { attempts: 1, backoffMs: 1, checkCert: false, minSitemapUrls: 3 };
function healthyRoutes(origin) {
  const paths = ["/", "/blog", "/blog/one", "/blog/two", "/shop"];
  return {
    "/sitemap.xml": { type: "application/xml", body: sitemapXml(origin, paths) },
    "/": page("Home"), "/blog": page("Blog"), "/shop": page("Shop"), "/gifts": page("Gifts"), "/about": page("About"),
    "/affiliate-disclosure": page("Disclosure"), "/robots.txt": { type: "text/plain", body: `Sitemap: ${origin}/sitemap.xml` },
    "/feed.xml": { type: "application/xml", body: "<rss version=\"2.0\"></rss>" },
    "/blog/one": page("One"), "/blog/two": page("Two"),
  };
}

test("healthy site passes and samples blog posts from the sitemap", async () => {
  const routes = {};
  const server = await startServer(routes);
  Object.assign(routes, healthyRoutes(server.origin));
  try {
    const report = await runHealthCheck({ origin: server.origin, ...common, sampleBlog: 2 });
    assert.equal(report.ok, true, report.problems.join("\n"));
    assert.ok(report.results.some((r) => r.path.startsWith("/blog/")));
    assert.match(renderReport(report), /Site health: OK/);
  } finally { await server.close(); }
});

test("a 500, a stub page and a tiny sitemap are all reported", async () => {
  const routes = {};
  const server = await startServer(routes);
  Object.assign(routes, healthyRoutes(server.origin), {
    "/shop": { status: 500, body: "boom" },
    "/gifts": "<html><title>x</title></html>",
    "/sitemap.xml": { type: "application/xml", body: sitemapXml(server.origin, ["/"]) },
  });
  try {
    const report = await runHealthCheck({ origin: server.origin, ...common });
    assert.equal(report.ok, false);
    const text = report.problems.join("\n");
    assert.match(text, /\/shop: HTTP 500/);
    assert.match(text, /\/gifts: HTML only/);
    assert.match(text, /sitemap\.xml lists only 1 URLs/);
    assert.match(renderReport(report), /FAILING/);
  } finally { await server.close(); }
});

test("an unreachable site fails instead of throwing", async () => {
  const report = await runHealthCheck({ origin: "http://127.0.0.1:1", ...common, timeoutMs: 1000 });
  assert.equal(report.ok, false);
  assert.match(report.problems[0], /sitemap\.xml/);
});
