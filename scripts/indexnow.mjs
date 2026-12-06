// Notify IndexNow only after the production deployment is ready.
//   node scripts/indexnow.mjs --urls /shop,/gifts,/buying-guides --dry-run
//   node scripts/indexnow.mjs --urls-file changed-urls.txt --json
// With no list, select sitemap URLs modified in the last INDEXNOW_DAYS (default 3).
// --all is an explicit full-sitemap submission. Exit 75 means retryable/deferred.
import fs from "node:fs";
import { pathToFileURL } from "node:url";

export const INDEXNOW_KEY = "5f621cb5defe887cb92a31a32beffa72";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const DEFAULT_ORIGIN = "https://www.satoshifinds.org";
const HELP = "Usage: node scripts/indexnow.mjs [--urls /shop,/gifts | --urls-file changed-urls.txt | --all] [--dry-run] [--json]\nPaths/URLs must be canonical, on SITE_URL, and present in the live sitemap. --paths is an alias for --urls. Explicit lists do not add other URLs.";

function failure(message, exitCode = 1) {
  return Object.assign(new Error(message), { exitCode });
}

export function parseOptions(argv, readFile = (file) => fs.readFileSync(file, "utf8")) {
  const options = { all: false, dryRun: false, json: false, help: false, explicit: false, inputs: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--all") options.all = true;
    else if (arg === "--dry-run") options.dryRun = true;
    else if (arg === "--json") options.json = true;
    else if (arg === "--help" || arg === "-h") options.help = true;
    else if (["--url", "--urls", "--paths", "--urls-file"].includes(arg)) {
      const value = argv[++i];
      if (!value || value.startsWith("--")) throw failure(`${arg} needs a value.`);
      const text = arg === "--urls-file" ? readFile(value).replace(/^\s*#.*$/gm, "") : value;
      options.explicit = true;
      options.inputs.push(...text.split(/[\s,]+/).filter(Boolean));
    } else throw failure(`Unknown argument: ${arg}`);
  }
  if (options.all && options.explicit) throw failure("Choose --all or an explicit URL list, not both.");
  if (options.explicit && !options.inputs.length) throw failure("The explicit URL list is empty.");
  return options;
}

export function submissionOrigin(value = DEFAULT_ORIGIN) {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || url.pathname !== "/") {
    throw failure("SITE_URL must be an HTTPS origin without credentials, path, query or fragment.");
  }
  return url.origin;
}

export function canonicalSubmissionUrl(value, origin) {
  if (!value || /[\s\\]/.test(value) || value.startsWith("//") || (!value.startsWith("/") && !value.startsWith("https://"))) {
    throw failure(`Expected an absolute HTTPS URL or site path: ${value}`);
  }
  const url = new URL(value, origin);
  if (url.origin !== origin || url.username || url.password || url.search || url.hash) {
    throw failure(`Only canonical URLs on ${origin}, without query strings or fragments, can be submitted: ${value}`);
  }
  return url.pathname === "/" ? origin : `${origin}${url.pathname.replace(/\/+$/, "")}`;
}

function unescapeXml(value) {
  return value.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, entity) => {
    if (entity.startsWith("#")) return String.fromCodePoint(entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : Number(entity.slice(1)));
    return { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }[entity.toLowerCase()];
  });
}

/** Child sitemap URLs when `xml` is a <sitemapindex>, otherwise []. */
export function sitemapChildUrls(xml) {
  if (!/<sitemapindex\b/.test(xml)) return [];
  return [...xml.matchAll(/<sitemap\b[^>]*>([\s\S]*?)<\/sitemap>/g)].map((match) => match[1].match(/<loc>([^<]+)<\/loc>/)?.[1]).filter(Boolean).map((loc) => unescapeXml(loc.trim()));
}

export function sitemapEntries(xml, origin) {
  if (!/<urlset\b/.test(xml) || !/<\/urlset>/.test(xml)) throw failure("The live sitemap is not a URL sitemap.");
  const entries = new Map();
  for (const match of xml.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/g)) {
    const loc = match[1].match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (!loc) throw failure("The live sitemap contains an entry without a URL.");
    const url = canonicalSubmissionUrl(unescapeXml(loc.trim()), origin);
    const lastmod = match[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    const modified = lastmod ? Date.parse(lastmod) : NaN;
    entries.set(url, { url, modified });
  }
  if (!entries.size) throw failure("The live sitemap has no URLs; no submission was made.");
  return entries;
}

export function selectUrls(entries, options, { origin, now = Date.now(), days = 3 }) {
  if (options.explicit) {
    const urls = [...new Set(options.inputs.map((value) => canonicalSubmissionUrl(value, origin)))];
    const missing = urls.filter((url) => !entries.has(url));
    if (missing.length) throw failure(`Not in the live sitemap; confirm the production deployment is ready: ${missing.join(", ")}`);
    return urls;
  }
  const cutoff = now - days * 86400000;
  const urls = [...entries.values()].filter((entry) => options.all || (Number.isFinite(entry.modified) && entry.modified >= cutoff && entry.modified <= now)).map((entry) => entry.url);
  // Existing automatic mode also notifies the two indexes when content changes.
  if (urls.length && !options.all) {
    for (const extra of [origin, `${origin}/blog`]) if (entries.has(extra) && !urls.includes(extra)) urls.push(extra);
  }
  return urls;
}

export function retryAfterSeconds(value, now = Date.now()) {
  if (!value) return undefined;
  if (/^\d+$/.test(value.trim())) return Number(value);
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? Math.max(0, Math.ceil((timestamp - now) / 1000)) : undefined;
}

export function submissionResult(status, retryAfter, now = Date.now()) {
  if (status === 200) return { status: "submitted", exitCode: 0, httpStatus: status, message: "IndexNow confirmed receipt of the URLs." };
  if (status === 202) return { status: "pending-validation", exitCode: 0, httpStatus: status, message: "IndexNow received the URLs; key validation is pending." };
  const retryable = status === 429 || status >= 500;
  return {
    status: retryable ? "deferred" : "rejected", exitCode: retryable ? 75 : 1, httpStatus: status,
    retryAfterSeconds: retryAfterSeconds(retryAfter, now),
    message: status === 429 ? "IndexNow throttled the request; submission was not confirmed. Retry after the indicated delay." : `IndexNow returned HTTP ${status}; submission was not confirmed.`,
  };
}

export async function runIndexNow(argv = [], { env = process.env, fetchImpl = fetch, readFile, now = Date.now() } = {}) {
  let urls = [];
  try {
    const options = parseOptions(argv, readFile);
    if (options.help) return { status: "help", exitCode: 0, message: HELP };
    const origin = submissionOrigin(env.SITE_URL || DEFAULT_ORIGIN);
    const days = Number(env.INDEXNOW_DAYS || 3);
    if (!Number.isFinite(days) || days <= 0) throw failure("INDEXNOW_DAYS must be a positive number.");
    const request = async (url, init = {}) => {
      try { return await fetchImpl(url, { signal: AbortSignal.timeout(15000), ...init }); }
      catch (error) { throw failure(`Request failed for ${new URL(url).pathname}: ${error.message}`, 75); }
    };
    const readLive = async (url) => {
      const response = await request(url, { headers: { "cache-control": "no-cache" }, redirect: "error" });
      if (!response.ok) throw failure(`${new URL(url).pathname} returned HTTP ${response.status}.`, response.status === 429 || response.status >= 500 ? 75 : 1);
      return response.text();
    };
    const rootXml = await readLive(`${origin}/sitemap.xml`);
    const children = sitemapChildUrls(rootXml);
    const entries = new Map();
    if (children.length) {
      for (const child of children) {
        if (new URL(child).origin !== new URL(origin).origin) throw failure(`Child sitemap ${child} is not on ${origin}.`);
        for (const [url, entry] of sitemapEntries(await readLive(child), origin)) entries.set(url, entry);
      }
    } else for (const [url, entry] of sitemapEntries(rootXml, origin)) entries.set(url, entry);
    urls = selectUrls(entries, options, { origin, days, now });
    if (urls.length > 10000) throw failure("IndexNow accepts at most 10,000 URLs per request; provide a smaller explicit list.");
    if (!urls.length) return { status: "no-changes", exitCode: 0, count: 0, urls, message: "No URLs matched; no submission was made." };
    const keyLocation = `${origin}/${INDEXNOW_KEY}.txt`;
    if ((await readLive(keyLocation)).trim() !== INDEXNOW_KEY) throw failure("The live IndexNow key file does not contain the expected key; no submission was made.");
    if (options.dryRun) return { status: "dry-run", exitCode: 0, count: urls.length, urls, message: "Live sitemap and key verified; no submission was made." };
    const response = await request(INDEXNOW_ENDPOINT, {
      method: "POST", redirect: "error", headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(origin).host, key: INDEXNOW_KEY, keyLocation, urlList: urls }),
    });
    return { ...submissionResult(response.status, response.headers.get("retry-after"), now), count: urls.length, urls };
  } catch (error) {
    return { status: error.exitCode === 75 ? "deferred" : "error", exitCode: error.exitCode || 1, count: urls.length, urls, message: error.message };
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const argv = process.argv.slice(2);
  const result = await runIndexNow(argv);
  if (argv.includes("--json")) console.log(JSON.stringify(result));
  else {
    console.log(`IndexNow: ${result.status}${result.count === undefined ? "" : ` (${result.count} URL(s))`}`);
    console.log(result.message);
    for (const url of result.urls || []) console.log(`  ${url}`);
    if (result.retryAfterSeconds !== undefined) console.log(`Retry-After: ${result.retryAfterSeconds} seconds`);
  }
  process.exitCode = result.exitCode;
}
