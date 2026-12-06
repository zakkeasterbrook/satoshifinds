// Site health check: fetches the pages that matter and fails (exit 1) when any is down or broken.
//   node scripts/automation/health-check.mjs [--origin https://www.satoshifinds.org] [--out report.md] [--json report.json]
// Runs every 30 minutes from .github/workflows/site-health.yml; the workflow opens or closes a GitHub issue.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import {
  SITE_ORIGIN, appendStepSummary, certDaysRemaining, escapeCell, fetchWithRetry, fetchSitemapUrls, parseArgs, pool,
} from "./lib.mjs";

export const CRITICAL_PAGES = [
  { path: "/", html: true },
  { path: "/blog", html: true },
  { path: "/shop", html: true },
  { path: "/gifts", html: true },
  { path: "/about", html: true },
  { path: "/affiliate-disclosure", html: true },
  { path: "/robots.txt", match: /sitemap/i },
  { path: "/feed.xml", match: /<(rss|feed)[\s>]/i },
];
export const MIN_SITEMAP_URLS = 500;
const SLOW_MS = 8000;
const MIN_HTML_BYTES = 2000;

export async function checkPage(origin, page, options) {
  const url = new URL(page.path, origin).href;
  const res = await fetchWithRetry(url, { body: true, attempts: options.attempts, backoffMs: options.backoffMs, timeoutMs: options.timeoutMs, fetchImpl: options.fetchImpl });
  const problems = [];
  const warnings = [];
  if (res.status !== 200) problems.push(res.status ? `HTTP ${res.status}` : `no response (${res.error})`);
  else {
    const body = res.body || "";
    if (page.html) {
      if (body.length < MIN_HTML_BYTES) problems.push(`HTML only ${body.length} bytes`);
      if (!/<title[\s>]/i.test(body) || !/<\/html>/i.test(body)) problems.push("HTML is missing <title> or </html>");
      if (/Application error: a (?:server|client)-side exception|Internal Server Error/i.test(body)) problems.push("page shows an error screen");
    }
    if (page.match && !page.match.test(body)) problems.push(`body does not match ${page.match}`);
    if (res.ms > SLOW_MS) warnings.push(`slow: ${res.ms} ms`);
  }
  return { url, path: page.path, status: res.status, ms: res.ms, problems, warnings };
}

export async function runHealthCheck({ origin = SITE_ORIGIN, fetchImpl = fetch, attempts = 3, backoffMs = 3000, timeoutMs = 20000, sampleBlog = 3, minSitemapUrls = MIN_SITEMAP_URLS, checkCert = true, random = Math.random } = {}) {
  const options = { attempts, backoffMs, timeoutMs, fetchImpl };
  const results = [];
  const problems = [];
  const warnings = [];

  const { root: sitemapRes, urls: sitemapUrls, failedChildren } = await fetchSitemapUrls(new URL("/sitemap.xml", origin).href, { attempts, backoffMs, timeoutMs: 30000, fetchImpl });
  let blogUrls = [];
  if (sitemapRes.status !== 200) {
    problems.push(`/sitemap.xml: ${sitemapRes.status ? `HTTP ${sitemapRes.status}` : `no response (${sitemapRes.error})`}`);
  } else {
    const urls = sitemapUrls;
    for (const child of failedChildren) problems.push(`${new URL(child.url).pathname}: ${child.status ? `HTTP ${child.status}` : `no response (${child.error})`}`);
    if (urls.length < minSitemapUrls) problems.push(`/sitemap.xml lists only ${urls.length} URLs (expected at least ${minSitemapUrls})`);
    const offOrigin = urls.filter((u) => new URL(u).origin !== new URL(origin).origin);
    if (offOrigin.length > urls.length * 0.5 && urls.length) warnings.push(`/sitemap.xml has ${offOrigin.length} URLs on another origin (for example ${offOrigin[0]})`);
    blogUrls = urls.filter((u) => /\/blog\/[^/]+$/.test(new URL(u).pathname));
  }
  results.push({ url: new URL("/sitemap.xml", origin).href, path: "/sitemap.xml", status: sitemapRes.status, ms: sitemapRes.ms, problems: [], warnings: [] });

  // A few random articles per run so a broken article template is caught within hours.
  const picks = [...blogUrls].sort(() => random() - 0.5).slice(0, sampleBlog).map((u) => ({ path: new URL(u).pathname, html: true }));
  const pages = await pool([...CRITICAL_PAGES, ...picks], 4, (page) => checkPage(origin, page, options));
  results.push(...pages);
  for (const page of pages) {
    for (const p of page.problems) problems.push(`${page.path}: ${p}`);
    for (const w of page.warnings) warnings.push(`${page.path}: ${w}`);
  }

  if (checkCert && new URL(origin).protocol === "https:") {
    const days = await certDaysRemaining(new URL(origin).hostname);
    if (days === null) warnings.push("TLS certificate expiry could not be read");
    else if (days < 7) problems.push(`TLS certificate expires in ${days} days`);
    else if (days < 14) warnings.push(`TLS certificate expires in ${days} days`);
  }

  return { origin, checkedAt: new Date().toISOString(), ok: problems.length === 0, problems, warnings, results };
}

export function renderReport(report) {
  const lines = [
    `## Site health: ${report.ok ? "OK" : "FAILING"}`,
    "",
    `Checked ${report.origin} at ${report.checkedAt} (UTC).`,
    "",
  ];
  if (report.problems.length) lines.push("### Problems", ...report.problems.map((p) => `- ${p}`), "");
  if (report.warnings.length) lines.push("### Warnings", ...report.warnings.map((w) => `- ${w}`), "");
  lines.push("| Path | Status | ms |", "| --- | --- | --- |", ...report.results.map((r) => `| ${escapeCell(r.path)} | ${r.status || "none"} | ${r.ms} |`));
  return lines.join("\n");
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const report = await runHealthCheck({ origin: typeof args.origin === "string" ? args.origin : SITE_ORIGIN, checkCert: !args["skip-cert"] });
  const markdown = renderReport(report);
  console.log(markdown);
  appendStepSummary(markdown);
  if (typeof args.out === "string") fs.writeFileSync(args.out, markdown);
  if (typeof args.json === "string") fs.writeFileSync(args.json, JSON.stringify(report, null, 2));
  process.exitCode = report.ok ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
