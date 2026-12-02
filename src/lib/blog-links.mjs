/**
 * Internal /blog/<slug> link parsing, unpublished-post presentation, and
 * broken-link detection for check-blog and tests.
 */
import { isProductionEnv, isScheduledForFuture, postVisibilityBadge } from "./blog-publish.mjs";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RESERVED = new Set(["tag", "rss", "rss.xml", "feed", "feed.xml"]);
const DEFAULT_ORIGIN = "https://www.satoshifinds.org";

function allowedHosts(origin) {
  const hosts = new Set(["satoshifinds.org", "www.satoshifinds.org"]);
  if (origin) {
    try {
      const host = new URL(origin).hostname;
      hosts.add(host);
      if (host.startsWith("www.")) hosts.add(host.slice(4));
      else hosts.add(`www.${host}`);
    } catch {
      // ignore invalid configured origins
    }
  }
  return hosts;
}

/**
 * If href points at a post on this site (/blog/<slug>, including the
 * https://www.satoshifinds.org/blog/<slug> form, a query string, or a hash),
 * return { slug, hash, search, pathname }. Otherwise return null.
 * Tag pages, the RSS feed, and other sites' /blog/ paths are not posts.
 */
export function parseInternalBlogLink(href, options = {}) {
  const raw = String(href || "").trim();
  if (!raw) return null;

  let url;
  try {
    if (raw.startsWith("/")) {
      url = new URL(raw, DEFAULT_ORIGIN);
    } else if (/^https?:\/\//i.test(raw)) {
      url = new URL(raw);
      if (!allowedHosts(options.origin).has(url.hostname)) return null;
    } else {
      return null;
    }
  } catch {
    return null;
  }

  const parts = url.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
  if (parts.length !== 2 || parts[0] !== "blog") return null;
  const slug = parts[1];
  if (RESERVED.has(slug) || !SLUG.test(slug)) return null;
  return {
    slug,
    hash: url.hash || "",
    search: url.search || "",
    pathname: `/blog/${slug}`,
  };
}

function pushUnique(urls, href) {
  if (href && !urls.includes(href)) urls.push(href);
}

/**
 * Collect href-like destinations from Markdown (inline links, reference
 * definitions, autolinks, and HTML href attributes).
 */
export function extractMarkdownHrefs(markdown) {
  const text = String(markdown || "");
  const urls = [];

  const inline = /!?\[(?:\\.|[^\]])*\]\(\s*<?([^)\s>]+)>?(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/g;
  for (const match of text.matchAll(inline)) pushUnique(urls, match[1]);

  const refdef = /^\s*\[[^\]]+\]:\s*<?([^\s>]+)>?/gm;
  for (const match of text.matchAll(refdef)) pushUnique(urls, match[1]);

  const autolink = /<(https?:\/\/[^>\s]+)>/g;
  for (const match of text.matchAll(autolink)) pushUnique(urls, match[1]);

  const html = /\bhref\s*=\s*["']([^"']+)["']/gi;
  for (const match of text.matchAll(html)) pushUnique(urls, match[1]);

  return urls;
}

export function extractInternalBlogLinks(markdown, options = {}) {
  return extractMarkdownHrefs(markdown)
    .map((href) => {
      const parsed = parseInternalBlogLink(href, options);
      return parsed ? { href, ...parsed } : null;
    })
    .filter(Boolean);
}

/**
 * Return error messages for /blog/<slug> links whose slug is not a known post.
 * Known slugs should include drafts and scheduled posts — those exist, they
 * are just not public yet.
 */
export function findBrokenInternalBlogLinks(markdown, knownSlugs, source, options = {}) {
  const known = knownSlugs instanceof Set ? knownSlugs : new Set(knownSlugs);
  const errors = [];
  for (const link of extractInternalBlogLinks(markdown, options)) {
    if (!known.has(link.slug)) {
      errors.push(`${source}: broken internal link ${link.href} (no post with slug "${link.slug}").`);
    }
  }
  return errors;
}

/**
 * How an internal blog link should render at a given time and environment.
 * kind: "not-internal" | "missing" | "live" | "unpublished"
 * unpublished + production => linked: false, hint: "coming soon"
 * unpublished + preview/dev => linked: true, hint: "Scheduled" or "Draft"
 */
export function internalBlogLinkState(href, catalog, options = {}) {
  const parsed = parseInternalBlogLink(href, options);
  if (!parsed) return { kind: "not-internal" };

  const posts = catalog instanceof Map ? catalog : new Map((catalog || []).map((post) => [post.slug, post]));
  const post = posts.get(parsed.slug);
  if (!post) return { kind: "missing", linked: false, hint: "coming soon", ...parsed };

  const now = options.now ?? new Date();
  const unpublished = Boolean(post.draft) || isScheduledForFuture(post.date, now);
  if (!unpublished) {
    return { kind: "live", linked: true, hint: null, post, ...parsed };
  }

  const env = options.env ?? process.env;
  if (isProductionEnv(env)) {
    return { kind: "unpublished", linked: false, hint: "coming soon", post, ...parsed };
  }

  const badge = postVisibilityBadge(post, options);
  return {
    kind: "unpublished",
    linked: true,
    hint: badge === "Draft" ? "Draft" : "Scheduled",
    post,
    ...parsed,
  };
}
