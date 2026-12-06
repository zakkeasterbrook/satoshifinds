// Pure sitemap helpers (no Next imports) so node --test can cover them.

/** Sitemap ids, in the order they appear in the sitemap index. */
export const SITEMAP_IDS = ["guides", "archive"];

/** Path prefixes for archive (card/record) pages. Everything else is a guide or editorial page. */
export const ARCHIVE_PREFIXES = ["/luffy-files", "/pikachu", "/carddass", "/research"];

/** Which sitemap a URL path belongs to: "guides" (default) or "archive". */
export function sitemapGroup(pathname) {
  const path = pathname.split(/[?#]/)[0];
  return ARCHIVE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`)) ? "archive" : "guides";
}

export function sitemapGroupOfUrl(url) {
  return sitemapGroup(new URL(url).pathname);
}

function xmlEscape(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

/** Latest valid lastModified among entries, or undefined when none has a real one. */
export function latestLastModified(entries) {
  let max;
  for (const entry of entries) {
    const time = entry.lastModified instanceof Date ? entry.lastModified.getTime() : Date.parse(entry.lastModified ?? "");
    if (Number.isFinite(time) && (max === undefined || time > max)) max = time;
  }
  return max === undefined ? undefined : new Date(max);
}

/** Child sitemap URL for an id: /sitemap/<id>.xml. */
export function childSitemapUrl(origin, id) {
  return new URL(`/sitemap/${id}.xml`, origin).href;
}

/** <sitemapindex> XML. `children` is [{ id, lastModified? }]; lastmod is omitted when unknown. */
export function sitemapIndexXml(origin, children) {
  const items = children.map((child) => {
    const lastmod = child.lastModified ? `<lastmod>${new Date(child.lastModified).toISOString()}</lastmod>` : "";
    return `<sitemap><loc>${xmlEscape(childSitemapUrl(origin, child.id))}</loc>${lastmod}</sitemap>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items.join("")}</sitemapindex>\n`;
}

/**
 * Honest lastmod audit. Returns problems: any lastmod value shared by more than
 * `maxShared` URLs in one sitemap (a build or dataset timestamp, not a content date).
 */
export function sharedLastModProblems(entries, maxShared = 25) {
  const counts = new Map();
  for (const entry of entries) {
    if (!entry.lastModified) continue;
    const key = (entry.lastModified instanceof Date ? entry.lastModified : new Date(entry.lastModified)).toISOString();
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts].filter(([, count]) => count > maxShared).map(([date, count]) => `${count} URLs share lastmod ${date}`);
}
