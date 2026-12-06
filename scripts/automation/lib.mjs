// Shared helpers for the free, scheduled automations (GitHub Actions, no AI, no paid services).
// Zero dependencies on purpose: workflows run these with plain `node`, no `npm ci`.
import fs from "node:fs";
import tls from "node:tls";

export const SITE_ORIGIN = "https://www.satoshifinds.org";
export const EBAY_CAMPID = "5339268282";
export const USER_AGENT = "SatoshiFindsMonitor/1.0 (+https://www.satoshifinds.org)";

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith("--")) { out._.push(arg); continue; }
    const key = arg.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) out[key] = true;
    else { out[key] = next; i += 1; }
  }
  return out;
}

/** Run `worker` over `items` with at most `limit` in flight. Results keep input order. */
export async function pool(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const index = next++;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, run));
  return results;
}

/** At most `perHost` concurrent calls and `gapMs` between starts for one key (a hostname). */
export function hostLimiter(perHost = 2, gapMs = 200) {
  const state = new Map();
  return async function limited(key, task) {
    let s = state.get(key);
    if (!s) { s = { active: 0, queue: [], last: 0 }; state.set(key, s); }
    if (s.active >= perHost) await new Promise((resolve) => s.queue.push(resolve));
    s.active += 1;
    const wait = s.last + gapMs - Date.now();
    if (wait > 0) await sleep(wait);
    s.last = Date.now();
    try { return await task(); } finally {
      s.active -= 1;
      s.queue.shift()?.();
    }
  };
}

/**
 * GET (optionally HEAD first) with retries. Never throws: returns
 * { ok, status, ms, error, body, finalUrl }. Retries 5xx, 429 and network errors.
 */
export async function fetchWithRetry(url, options = {}) {
  const { attempts = 3, timeoutMs = 20000, backoffMs = 1500, method = "GET", body = false, fetchImpl = fetch } = options;
  let last = { ok: false, status: 0, ms: 0, error: "not attempted", finalUrl: url };
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const started = Date.now();
    try {
      const res = await fetchImpl(url, {
        method,
        redirect: "follow",
        headers: { "user-agent": options.userAgent || USER_AGENT, accept: "text/html,application/xml,*/*;q=0.8", ...(options.headers || {}) },
        signal: AbortSignal.timeout(timeoutMs),
      });
      const text = body && method !== "HEAD" ? await res.text() : (await res.body?.cancel?.(), "");
      last = { ok: res.ok, status: res.status, ms: Date.now() - started, error: "", body: text, finalUrl: res.url || url, headers: res.headers };
      if (res.status < 500 && res.status !== 429) return last;
    } catch (err) {
      const code = err?.cause?.code || err?.name || "ERR";
      last = { ok: false, status: 0, ms: Date.now() - started, error: `${code}${err?.cause?.message ? `: ${err.cause.message}` : ""}`, finalUrl: url };
    }
    if (attempt < attempts) await sleep(backoffMs * attempt);
  }
  return last;
}

export function parseSitemap(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => decodeEntities(m[1]));
}

/**
 * Fetch a sitemap and return every page URL. Follows a <sitemapindex> (the site's
 * /sitemap.xml lists /sitemap/guides.xml and /sitemap/archive.xml) one level deep.
 * Returns { root, urls, failedChildren }; root is the fetchWithRetry result for `url`.
 */
export async function fetchSitemapUrls(url, options = {}) {
  const root = await fetchWithRetry(url, { ...options, body: true });
  if (root.status !== 200) return { root, urls: [], failedChildren: [] };
  if (!/<sitemapindex\b/.test(root.body)) return { root, urls: parseSitemap(root.body), failedChildren: [] };
  const urls = [];
  const failedChildren = [];
  for (const child of parseSitemap(root.body)) {
    const res = await fetchWithRetry(child, { ...options, body: true });
    if (res.status === 200) urls.push(...parseSitemap(res.body));
    else failedChildren.push({ url: child, status: res.status, error: res.error });
  }
  return { root, urls: [...new Set(urls)], failedChildren };
}

export function decodeEntities(value) {
  return String(value)
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'");
}

/** Every <a href> in an HTML document, entity-decoded, resolved against `base`. Skips mailto/tel/js/hash-only. */
export function extractLinks(html, base) {
  const links = [];
  for (const match of html.matchAll(/<a\s[^>]*?href\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    const raw = decodeEntities((match[1] ?? match[2] ?? "").trim());
    if (!raw || raw.startsWith("#") || /^(mailto:|tel:|javascript:|data:)/i.test(raw)) continue;
    try {
      const url = new URL(raw, base);
      if (!/^https?:$/.test(url.protocol)) continue;
      links.push(url.href);
    } catch { /* malformed href: ignore */ }
  }
  return links;
}

export function isEbayHost(host) {
  const h = host.toLowerCase();
  return h === "ebay.com" || h.endsWith(".ebay.com");
}

// The Ambassador storefront URL is our own tracked page and carries no campid parameter. eBay help and policy pages
// (cited as references, not shopping destinations) are not commissionable either.
const EBAY_EXEMPT_PATHS = [/^\/inf\/satoshifinds\/?$/i, /^\/str\/[^/]*satoshi/i, /^\/help(\/|$)/i, /^\/pages(\/|$)/i];

/**
 * Affiliate-tag problem for one URL, or "" when fine. Every eBay link must carry our campid
 * (a missing or different campid silently loses commission).
 */
export function ebayTagProblem(href, campid = EBAY_CAMPID) {
  let url;
  try { url = new URL(href); } catch { return ""; }
  if (!isEbayHost(url.hostname)) return "";
  if (EBAY_EXEMPT_PATHS.some((re) => re.test(url.pathname))) return "";
  const found = url.searchParams.get("campid");
  if (!found) return "missing campid";
  if (found !== campid) return `wrong campid ${found}`;
  return "";
}

/** True when the HTTP status is a definite dead link (not a bot wall or a temporary error). */
export function isDeadStatus(status) {
  return status === 404 || status === 410;
}

export function certDaysRemaining(host, port = 443, timeoutMs = 10000) {
  return new Promise((resolve) => {
    const socket = tls.connect({ host, port, servername: host, timeout: timeoutMs }, () => {
      const cert = socket.getPeerCertificate();
      socket.end();
      resolve(cert?.valid_to ? Math.floor((new Date(cert.valid_to).getTime() - Date.now()) / 86400000) : null);
    });
    socket.on("error", () => resolve(null));
    socket.on("timeout", () => { socket.destroy(); resolve(null); });
  });
}

export function writeIfRequested(file, text) {
  if (file) fs.writeFileSync(file, text);
}

export function appendStepSummary(markdown) {
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`);
}

export function escapeCell(value) {
  return String(value).replace(/\|/g, "\\|").replace(/\n/g, " ");
}
