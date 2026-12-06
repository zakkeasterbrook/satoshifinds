// Broken-link and affiliate-tag checker. Crawls every URL in the live sitemap, then checks
//   1. internal links resolve (404/410/5xx = error)
//   2. every eBay link carries our campid (missing or wrong = error: commission is silently lost)
//   3. outside links are alive (404/410/DNS failure = error; bot walls, 403/429, timeouts = warning only)
//   node scripts/automation/link-check.mjs [--origin URL] [--max-pages N] [--out report.md] [--json report.json]
// Runs weekly from .github/workflows/link-check.yml; the workflow opens or closes a GitHub issue.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import {
  EBAY_CAMPID, SITE_ORIGIN, appendStepSummary, ebayTagProblem, escapeCell, extractLinks, fetchWithRetry, hostLimiter,
  isDeadStatus, isEbayHost, parseArgs, fetchSitemapUrls, pool,
} from "./lib.mjs";

// Hosts that block bots or need JavaScript; a status from them proves nothing about the link.
const UNCHECKABLE_HOSTS = /(^|\.)(ebay\.com|ebay\.us|ebay\.io|x\.com|twitter\.com|instagram\.com|facebook\.com|linkedin\.com|amazon\.com|amzn\.to|pinterest\.com|tiktok\.com|t\.co)$/i;

function normalize(href) {
  const url = new URL(href);
  url.hash = "";
  return url.href;
}

/** Stable per-week number, so a time-boxed run covers different outside links each week. */
export function isoWeek(now = new Date()) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = Date.UTC(d.getUTCFullYear(), 0, 1);
  return d.getUTCFullYear() * 100 + Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

export function seededOrder(items, seed) {
  const score = (item) => {
    let h = 2166136261 ^ seed;
    for (const ch of item) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return h >>> 0;
  };
  return [...items].sort((a, b) => score(a) - score(b));
}

/** Round-robin by hostname so workers never all queue behind one slow host. Order within a host is kept. */
export function interleaveByHost(urls) {
  const groups = new Map();
  for (const u of urls) {
    const host = new URL(u).hostname;
    if (!groups.has(host)) groups.set(host, []);
    groups.get(host).push(u);
  }
  const lists = [...groups.values()];
  const out = [];
  for (let i = 0; out.length < urls.length; i += 1) for (const list of lists) if (i < list.length) out.push(list[i]);
  return out;
}

function internalKey(href, origin) {
  const url = new URL(href);
  url.hash = "";
  let key = url.pathname.replace(/\/+$/, "") || "/";
  if (url.search) key += url.search;
  return new URL(key, origin).href;
}

export async function runLinkCheck({
  origin = SITE_ORIGIN, fetchImpl = fetch, maxPages = Infinity, pageConcurrency = 6, campid = EBAY_CAMPID,
  attempts = 2, backoffMs = 1500, timeoutMs = 15000, externalPerHost = 2, externalGapMs = 250, checkExternal = true,
  externalBudgetMs = 20 * 60 * 1000, seed = isoWeek(), log = () => {},
} = {}) {
  const siteHost = new URL(origin).host;
  const base = { attempts, backoffMs, timeoutMs, fetchImpl };

  const { root: sitemap, urls: sitemapUrls, failedChildren } = await fetchSitemapUrls(new URL("/sitemap.xml", origin).href, { ...base, timeoutMs: 30000 });
  if (sitemap.status !== 200) throw new Error(`sitemap.xml returned ${sitemap.status || sitemap.error}`);
  if (failedChildren.length) throw new Error(`child sitemap ${new URL(failedChildren[0].url).pathname} returned ${failedChildren[0].status || failedChildren[0].error}`);
  const pages = sitemapUrls.filter((u) => new URL(u).host === siteHost).slice(0, maxPages);

  const pageStatus = new Map(); // internal URL -> status
  const internalSources = new Map(); // internal URL -> Set(source page)
  const externalSources = new Map(); // external URL -> Set(source page)
  const affiliateProblems = [];
  let ebayLinks = 0;

  await pool(pages, pageConcurrency, async (pageUrl) => {
    const res = await fetchWithRetry(pageUrl, { ...base, body: true });
    pageStatus.set(internalKey(pageUrl, origin), res.status);
    if (res.status !== 200) return;
    const path = new URL(pageUrl).pathname || "/";
    for (const href of extractLinks(res.body, pageUrl)) {
      const url = new URL(href);
      if (url.host === siteHost) {
        const key = internalKey(href, origin);
        if (!internalSources.has(key)) internalSources.set(key, new Set());
        internalSources.get(key).add(path);
      } else {
        if (isEbayHost(url.hostname)) {
          ebayLinks += 1;
          const problem = ebayTagProblem(href, campid);
          if (problem) affiliateProblems.push({ page: path, problem, href });
        }
        const key = normalize(href);
        if (!externalSources.has(key)) externalSources.set(key, new Set());
        externalSources.get(key).add(path);
      }
    }
  });

  // Internal targets not already crawled as sitemap pages (assets are not <a> targets; files, PDFs, noindex pages).
  const extraInternal = [...internalSources.keys()].filter((k) => !pageStatus.has(k));
  await pool(extraInternal, pageConcurrency, async (url) => {
    let res = await fetchWithRetry(url, { ...base, method: "HEAD" });
    if (res.status === 405 || res.status === 501 || !res.status) res = await fetchWithRetry(url, { ...base });
    pageStatus.set(url, res.status);
  });

  const brokenInternal = [];
  for (const [url, sources] of internalSources) {
    const status = pageStatus.get(url);
    if (status !== 200 && !(status >= 300 && status < 400)) brokenInternal.push({ url, status, pages: [...sources].slice(0, 5), count: sources.size });
  }
  // Sitemap pages that themselves fail.
  const brokenSitemapPages = pages.filter((u) => pageStatus.get(internalKey(u, origin)) !== 200).map((u) => ({ url: u, status: pageStatus.get(internalKey(u, origin)) }));

  const deadExternal = [];
  const warnExternal = [];
  let externalChecked = 0;
  if (checkExternal) {
    const limited = hostLimiter(externalPerHost, externalGapMs);
    const targets = interleaveByHost(seededOrder([...externalSources.keys()].filter((u) => !UNCHECKABLE_HOSTS.test(new URL(u).hostname)), seed));
    const deadline = Date.now() + externalBudgetMs;
    let done = 0;
    const phase = pool(targets, 24, async (url) => {
      if (Date.now() > deadline) return;
      externalChecked += 1;
      if (++done % 200 === 0) log(`outside links checked: ${done}/${targets.length}`);
      const host = new URL(url).hostname;
      const res = await limited(host, async () => {
        let r = await fetchWithRetry(url, { ...base, method: "HEAD" });
        if (r.status === 405 || r.status === 501 || r.status === 403 || !r.status) r = await fetchWithRetry(url, { ...base });
        return r;
      });
      const entry = { url, status: res.status, error: res.error, pages: [...externalSources.get(url)].slice(0, 5), count: externalSources.get(url).size };
      if (isDeadStatus(res.status) || /ENOTFOUND|EAI_AGAIN/.test(res.error)) deadExternal.push(entry);
      else if (res.status >= 400 || !res.status) warnExternal.push(entry);
    });
    // Hard stop: a stuck connection must never hang the whole job past its budget.
    let hardStop;
    await Promise.race([phase, new Promise((resolve) => { hardStop = setTimeout(resolve, Math.max(0, externalBudgetMs) + 90000); hardStop.unref?.(); })]);
    clearTimeout(hardStop);
  }

  const errors = brokenInternal.length + brokenSitemapPages.length + affiliateProblems.length + deadExternal.length;
  return {
    origin, checkedAt: new Date().toISOString(), ok: errors === 0,
    totals: { pages: pages.length, internalTargets: internalSources.size, externalLinks: externalSources.size, externalChecked, externalCheckable: [...externalSources.keys()].filter((u) => !UNCHECKABLE_HOSTS.test(new URL(u).hostname)).length, ebayLinks },
    brokenSitemapPages, brokenInternal, affiliateProblems, deadExternal, warnExternal,
  };
}

export function renderReport(report, limit = 40) {
  const t = report.totals;
  const lines = [
    `## Link and affiliate check: ${report.ok ? "OK" : "PROBLEMS FOUND"}`,
    "",
    `Crawled ${t.pages} pages on ${report.origin} at ${report.checkedAt} (UTC). ${t.internalTargets} internal targets, ${t.externalLinks} outside links (${t.externalChecked} of ${t.externalCheckable} checkable ones tested for liveness this run; the rest rotate in on later weeks), ${t.ebayLinks} eBay link placements checked for the campid.`,
    "",
  ];
  const section = (title, rows, fmt) => {
    if (!rows.length) return;
    lines.push(`### ${title} (${rows.length})`, ...rows.slice(0, limit).map(fmt));
    if (rows.length > limit) lines.push(`- ...and ${rows.length - limit} more (see the JSON artifact)`);
    lines.push("");
  };
  section("Sitemap pages that do not return 200", report.brokenSitemapPages, (r) => `- ${r.url}: ${r.status || "no response"}`);
  section("Broken internal links", report.brokenInternal, (r) => `- ${r.url}: ${r.status || "no response"}; linked from ${r.pages.join(", ")}${r.count > r.pages.length ? ` (+${r.count - r.pages.length})` : ""}`);
  section("eBay links with an affiliate-tag problem", report.affiliateProblems, (r) => `- ${r.page}: ${r.problem}: ${escapeCell(r.href.slice(0, 160))}`);
  section("Dead outside links", report.deadExternal, (r) => `- ${r.url}: ${r.status || r.error}; linked from ${r.pages.join(", ")}`);
  section("Warnings: outside links that did not answer cleanly (bot walls and slow sites are common; review only if it persists)", report.warnExternal, (r) => `- ${r.url}: ${r.status || r.error}; linked from ${r.pages[0]}`);
  return lines.join("\n");
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const report = await runLinkCheck({
    origin: typeof args.origin === "string" ? args.origin : SITE_ORIGIN,
    maxPages: typeof args["max-pages"] === "string" ? Number(args["max-pages"]) : Infinity,
    checkExternal: !args["skip-external"],
    log: (m) => console.error(m),
  });
  const markdown = renderReport(report);
  console.log(markdown);
  appendStepSummary(markdown);
  if (typeof args.out === "string") fs.writeFileSync(args.out, markdown);
  if (typeof args.json === "string") fs.writeFileSync(args.json, JSON.stringify(report, null, 2));
  // Exit explicitly: connections still hung at the budget must not keep the job alive.
  process.exit(report.ok ? 0 : 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
