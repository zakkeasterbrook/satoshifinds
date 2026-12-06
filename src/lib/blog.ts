import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

import { resolveAffiliatePlaceholders } from "./affiliates";
import { isPubliclyVisible, postVisibilityBadge, tagSlug } from "./blog-publish.mjs";
import { getRelatedBlogPosts as selectRelatedBlogPosts } from "./blog-related.mjs";
import { parseBlogCategory } from "./categories-core.mjs";
import { parseGiftAges, parseGiftBudgets } from "./gifts.mjs";
import { parseEbayBuy, resolveBuyButtons, type EbayBuyButton, type EbayBuyConfig } from "./ebay-buy.mjs";
import { parseArticlePriceOverride } from "./live-auctions-core.mjs";

export type BlogCategory = "pokemon" | "one-piece" | "spongebob" | "sports-cards" | "other";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const POST_FILE = /\.(md|mdx)$/i;

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  /** Search-result title (<title>), max 60 chars with the brand suffix. Falls back to title. */
  seoTitle?: string;
  /** Search-result meta description, max 155 chars. Falls back to description. */
  seoDescription?: string;
  date: string;
  updated?: string;
  author: string;
  category?: BlogCategory;
  tags: string[];
  keywords: string[];
  heroImage?: string;
  heroAlt?: string;
  /** Share card (social preview) overrides; see docs/NEWS-ARTICLES.md. */
  shareTitle?: string;
  shareImage?: string;
  shareLayout?: "cover" | "photograph";
  sharePhotoLabel?: string;
  shareStat?: string;
  shareStatLabel?: string;
  /** "Live on eBay" search override for the article module; "off" hides it. Derived from tags and title when unset. */
  liveEbayQuery?: string;
  /** Optional USD band for the article "Live on eBay" module. Both must be set together, with min < max. Defaults to $30–$500. */
  liveEbayPriceMin?: number;
  liveEbayPriceMax?: number;
  giftAges: string[];
  giftBudgets: string[];
  /** Optional eBay search CTAs for price guides. Absent means the feature is off. */
  ebayBuy?: EbayBuyConfig;
  /** Resolved Buy on eBay buttons (article {{EBAY:...}} tokens plus frontmatter). */
  ebayBuyButtons: EbayBuyButton[];
  draft: boolean;
  scheduled: boolean;
  badge: "Draft" | "Scheduled" | null;
  minutes: number;
  content: string;
  affiliateUrls: string[];
  hasAffiliates: boolean;
};

export const BLOG_REVALIDATE_SECONDS = 3600;

function requireString(data: Record<string, unknown>, key: string, name: string): string {
  const value = data[key];
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${name}: ${key} must be a nonempty quoted string.`);
  }
  return value.trim();
}

function optionalString(data: Record<string, unknown>, key: string, name: string): string | undefined {
  const value = data[key];
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${name}: ${key} must be a nonempty string when set.`);
  }
  return value.trim();
}

function stringList(value: unknown, name: string, field: string): string[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    throw new Error(`${name}: ${field} must be a list of strings.`);
  }
  return value.map((item) => item.trim()).filter(Boolean);
}

function requireDate(value: string, name: string, field: string): string {
  if (!DATE.test(value) || Number.isNaN(Date.parse(`${value}T12:00:00Z`))) {
    throw new Error(`${name}: ${field} must be a valid YYYY-MM-DD date.`);
  }
  // Reject impossible calendar dates (e.g. 2026-02-31) that Date.parse can coerce.
  const [year, month, day] = value.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (utc.getUTCFullYear() !== year || utc.getUTCMonth() !== month - 1 || utc.getUTCDate() !== day) {
    throw new Error(`${name}: ${field} must be a real YYYY-MM-DD date.`);
  }
  return value;
}

function localHeroPath(src: string, name: string): string | undefined {
  if (!src) return undefined;
  if (/^https:\/\//i.test(src)) return src;
  if (!src.startsWith("/") || src.startsWith("//")) {
    throw new Error(`${name}: heroImage must be a path under /public (starting with /) or an absolute https URL.`);
  }
  // scripts/check-blog.mjs checks existence and size before every build.
  // A dynamic filesystem check here makes Next trace the entire public
  // archive into every page that reads blog metadata. The image itself is
  // served from public assets and does not belong in these server bundles.
  return src;
}

function readPostFile(file: string): BlogPost {
  const name = path.basename(file);
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const record = data as Record<string, unknown>;

  const title = requireString(record, "title", name);
  const description = requireString(record, "description", name);
  const date = requireDate(requireString(record, "date", name), name, "date");
  const updatedRaw = optionalString(record, "updated", name);
  const updated = updatedRaw ? requireDate(updatedRaw, name, "updated") : undefined;
  const author = optionalString(record, "author", name) || "Satoshi Finds";
  const category = parseBlogCategory(record.category, name);
  const tags = stringList(record.tags, name, "tags");
  const keywords = stringList(record.keywords, name, "keywords");
  const heroImage = localHeroPath(optionalString(record, "heroImage", name) || "", name);
  const heroAlt = optionalString(record, "heroAlt", name);
  const giftAges = parseGiftAges(record.giftAges, name);
  const giftBudgets = parseGiftBudgets(record.giftBudgets, name);
  const ebayBuy = parseEbayBuy(record.ebayBuy, name);
  const ebayBuyButtons = resolveBuyButtons(ebayBuy, content);
  const draft = record.draft === true;

  const slug = name.replace(/\.(md|mdx)$/i, "");
  if (slug === "tag" || slug === "rss" || slug === "feed") {
    throw new Error(`${name}: the filename "${slug}" is reserved for blog routes.`);
  }
  if (!SLUG.test(slug)) {
    throw new Error(`${name}: the filename (slug) must use lowercase words separated by hyphens.`);
  }

  const resolved = resolveAffiliatePlaceholders(content, { source: name, slug, placement: `blog-${slug}` });
  const badge = postVisibilityBadge({ date, draft });
  const ebayPrice = parseArticlePriceOverride(record, name);

  return {
    slug,
    title,
    description,
    seoTitle: optionalString(record, "seoTitle", name),
    seoDescription: optionalString(record, "seoDescription", name),
    date,
    updated,
    author,
    category,
    tags,
    keywords,
    heroImage,
    heroAlt,
    shareTitle: optionalString(record, "shareTitle", name),
    shareImage: optionalString(record, "shareImage", name),
    shareLayout: record.shareLayout === "cover" || record.shareLayout === "photograph" ? record.shareLayout : undefined,
    sharePhotoLabel: optionalString(record, "sharePhotoLabel", name),
    shareStat: optionalString(record, "shareStat", name),
    shareStatLabel: optionalString(record, "shareStatLabel", name),
    liveEbayQuery: optionalString(record, "liveEbayQuery", name),
    liveEbayPriceMin: ebayPrice?.minPrice,
    liveEbayPriceMax: ebayPrice?.maxPrice,
    giftAges,
    giftBudgets,
    ebayBuy,
    ebayBuyButtons,
    draft,
    scheduled: badge === "Scheduled",
    badge,
    minutes: Math.max(1, Math.ceil(resolved.content.split(/\s+/).filter(Boolean).length / 220)),
    content: resolved.content,
    affiliateUrls: resolved.urls,
    hasAffiliates: resolved.hasAffiliates,
  };
}

function blogFiles(): string[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs.readdirSync(BLOG_DIR)
    .filter((name) => POST_FILE.test(name) && name.toLowerCase() !== "readme.md")
    .map((name) => path.join(BLOG_DIR, name))
    .sort();
}

export type BlogPostMeta = Pick<BlogPost, "slug" | "title" | "tags" | "date" | "draft" | "liveEbayQuery" | "liveEbayPriceMin" | "liveEbayPriceMax">;

/**
 * Front matter only (no Markdown or affiliate processing), for request-time
 * routes such as /ending-soon and /api/live-lots. Full validation stays in
 * getAllBlogPosts(), which every build runs.
 */
export function getVisibleBlogPostMeta(options?: { now?: Date; env?: Record<string, string | undefined> }): BlogPostMeta[] {
  return blogFiles().flatMap((file) => {
    const { data } = matter(fs.readFileSync(file, "utf8"));
    const record = data as Record<string, unknown>;
    const meta: BlogPostMeta = {
      slug: path.basename(file).replace(POST_FILE, ""),
      title: typeof record.title === "string" ? record.title.trim() : "",
      tags: Array.isArray(record.tags) ? record.tags.filter((tag): tag is string => typeof tag === "string") : [],
      date: typeof record.date === "string" ? record.date.trim() : "",
      draft: record.draft === true,
      liveEbayQuery: typeof record.liveEbayQuery === "string" ? record.liveEbayQuery.trim() || undefined : undefined,
      liveEbayPriceMin: typeof record.liveEbayPriceMin === "number" ? record.liveEbayPriceMin : undefined,
      liveEbayPriceMax: typeof record.liveEbayPriceMax === "number" ? record.liveEbayPriceMax : undefined,
    };
    return meta.title && DATE.test(meta.date) && isPubliclyVisible(meta, options) ? [meta] : [];
  });
}

/** All valid posts, including drafts and future-dated ones. Used for validation. */
export function getAllBlogPosts(): BlogPost[] {
  const posts = blogFiles().map(readPostFile);
  const slugs = posts.map((post) => post.slug);
  if (new Set(slugs).size !== slugs.length) {
    throw new Error("Blog slugs must be unique.");
  }
  const tagMap = new Map<string, string>();
  for (const post of posts) {
    for (const tag of post.tags) {
      const slug = tagSlug(tag);
      if (!slug) throw new Error(`${post.slug}: tag "${tag}" is empty after slugifying.`);
      const existing = tagMap.get(slug);
      if (existing && existing !== tag) {
        throw new Error(`Blog tags "${existing}" and "${tag}" both slugify to "${slug}". Rename one of them.`);
      }
      tagMap.set(slug, tag);
    }
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

/** Posts visible on this environment at `now` (defaults to the current time). */
export function getVisibleBlogPosts(options?: { now?: Date; env?: Record<string, string | undefined> }): BlogPost[] {
  return getAllBlogPosts().filter((post) => isPubliclyVisible(post, options));
}

export function getVisibleBlogPost(slug: string, options?: { now?: Date; env?: Record<string, string | undefined> }): BlogPost | undefined {
  return getVisibleBlogPosts(options).find((post) => post.slug === slug);
}

/** Other visible posts related to `post`, ranked at render time so ISR stays correct. */
export function getRelatedBlogPosts(
  post: BlogPost,
  options?: { now?: Date; env?: Record<string, string | undefined>; limit?: number },
): BlogPost[] {
  return selectRelatedBlogPosts(post, getAllBlogPosts(), options);
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return getAllBlogPosts().find((post) => post.slug === slug);
}

/** Tag pages need this many posts before they are indexed and listed in the sitemap. */
export const TAG_INDEX_MINIMUM = 2;
export function isIndexableTag(count: number) {
  return count >= TAG_INDEX_MINIMUM;
}

export function getVisibleTags(options?: { now?: Date; env?: Record<string, string | undefined> }): { tag: string; slug: string; count: number }[] {
  const counts = new Map<string, { tag: string; count: number }>();
  for (const post of getVisibleBlogPosts(options)) {
    for (const tag of post.tags) {
      const slug = tagSlug(tag);
      const current = counts.get(slug);
      if (current) current.count += 1;
      else counts.set(slug, { tag, count: 1 });
    }
  }
  return [...counts.entries()]
    .map(([slug, value]) => ({ tag: value.tag, slug, count: value.count }))
    .sort((a, b) => a.tag.localeCompare(b.tag));
}

export function getVisiblePostsByTag(tagOrSlug: string, options?: { now?: Date; env?: Record<string, string | undefined> }): { tag: string; slug: string; posts: BlogPost[] } | undefined {
  const wanted = tagSlug(tagOrSlug);
  const posts = getVisibleBlogPosts(options).filter((post) => post.tags.some((tag) => tagSlug(tag) === wanted));
  if (!posts.length) return undefined;
  const tag = posts.flatMap((post) => post.tags).find((item) => tagSlug(item) === wanted) || tagOrSlug;
  return { tag, slug: wanted, posts };
}

/** Validate every post file (including drafts and scheduled posts). Throws on errors. */
export function validateBlogContent(): { posts: number } {
  const posts = getAllBlogPosts();
  return { posts: posts.length };
}

export { tagSlug, isPubliclyVisible, postVisibilityBadge, isScheduledForFuture, publishAtNewYork } from "./blog-publish.mjs";
