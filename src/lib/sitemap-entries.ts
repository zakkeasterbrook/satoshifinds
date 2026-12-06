import { socialMonths } from "./social-posts";
import type { MetadataRoute } from "next";

import { getVisibleBlogPosts, getVisibleTags, isIndexableTag } from "./blog";
import { indexableHubPaths } from "./categories";
import { getChecklistSets } from "./checklists";
import { getGiftGuidePosts } from "./gifts.mjs";
import { files as luffyFiles, researchDate as luffyDate } from "./luffy";
import { isThinLuffyFile } from "./luffy-thin.mjs";
import { cards, marketing } from "./pikachu";
import { getProjects } from "./projects";
import { isIndexableCount } from "./record-seo.mjs";
import { bookReferencePath, onePieceReferences, pikachuIdentification } from "./book-references";
import { getReports } from "./reports";
import { isLiveAuctionSourceConfigured } from "./live-auctions";
import { shopCategories } from "./shop";
import { getPostShoppingPicks } from "./shopping-picks";
import { siteOrigin } from "./site";
import { parseContentDate, sourceLastModified } from "./source-dates";

import imageRights from "../../data/image-rights.json";
import videoLedger from "../../data/videos.json";
import { findEmbeds } from "./blog-embeds.mjs";
import { liveTopics } from "./blog-topics.mjs";
import carddass from "../data/carddass/catalog.json";
import specials from "../data/carddass/specials.json";

export const revalidate = 3600;

const PIKACHU_SOURCES = ["src/data/pikachu/cards.json", "src/data/pikachu/details.json", "src/lib/pikachu.ts"];
const CARDDASS_SOURCES = ["src/data/carddass/catalog.json", "src/data/carddass/specials.json"];
const PROJECT_SOURCES = ["src/data/projects.generated.json"];
const PRODUCT_PHOTO_SOURCES = [
  "data/product-photos.json", "src/lib/product-photos.ts", "src/lib/product-photos-core.mjs",
  "src/components/ProductPhoto.tsx", "src/components/ProductPhoto.module.css",
  "src/components/ProductGallery.tsx", "src/components/ProductGallery.module.css",
  "src/lib/affiliates.ts", "src/lib/affiliates-core.mjs",
];
const SHOPPING_PICK_SOURCES = [
  "src/lib/shopping-picks.ts", "src/components/ShoppingPicks.tsx", "src/components/ShoppingPicks.module.css",
];
const GIFT_PRODUCT_SOURCES = [
  "data/gift-products.json", "src/lib/gift-products.mjs",
  "src/components/GiftProductCard.tsx", "src/components/GiftProductCard.module.css",
];

function loc(origin: string, pathname: string) {
  const href = new URL(pathname, origin).href;
  // Trailing-slash requests 308 to the slashless URL. Keep the homepage loc
  // consistent with the canonical (https://www.satoshifinds.org, no slash).
  if (pathname === "/") return href.endsWith("/") ? href.slice(0, -1) : href;
  return href;
}

function entry(origin: string, pathname: string, lastModified?: Date | string) {
  const item: MetadataRoute.Sitemap[number] = { url: loc(origin, pathname) };
  const date = lastModified instanceof Date ? lastModified : parseContentDate(lastModified);
  // A lastmod in the future is not a real modification time: leave it out.
  if (date && date.getTime() <= Date.now()) item.lastModified = date;
  return item;
}

// Next writes sitemap image/video fields without escaping, so escape them here.
function xml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

// Only images recorded in the licence ledger (original charts/photos or
// licensed third-party files) are listed in the image sitemap.
const ledgerFiles = new Set((imageRights.images as { file: string }[]).map((image) => image.file));
const videoTitles = new Map((videoLedger.videos as { id: string; title: string }[]).map((video) => [video.id, video.title]));

function postImages(origin: string, post: { heroImage?: string; content: string }) {
  const files = new Set<string>();
  if (post.heroImage) files.add(post.heroImage);
  for (const match of post.content.matchAll(/\]\((\/images\/[^)\s]+)/g)) files.add(match[1]);
  return [...files].filter((file) => ledgerFiles.has(file)).map((file) => xml(new URL(file, origin).href));
}

function postVideos(post: { content: string; title: string }) {
  const seen = new Set<string>();
  const videos: NonNullable<MetadataRoute.Sitemap[number]["videos"]> = [];
  for (const { kind, data } of findEmbeds(post.content) as { kind: string; data: Record<string, string> }[]) {
    if (kind !== "youtube" || !data.id || seen.has(data.id) || !videoTitles.has(data.id)) continue;
    seen.add(data.id);
    videos.push({
      title: xml(videoTitles.get(data.id) || post.title),
      description: xml(data.caption || post.title),
      thumbnail_loc: `https://i.ytimg.com/vi/${data.id}/hqdefault.jpg`,
      player_loc: `https://www.youtube-nocookie.com/embed/${data.id}`,
    });
  }
  return videos;
}

function latestDate(...values: (Date | string | undefined)[]) {
  const dates = values
    .map((value) => value instanceof Date ? value : parseContentDate(value))
    .filter((date): date is Date => date instanceof Date);
  if (dates.length === 0) return undefined;
  return new Date(Math.max(...dates.map((date) => date.getTime())));
}

function latestPostDate(posts: { updated?: string; date?: string }[]) {
  return latestDate(...posts.map((post) => post.updated || post.date));
}

function checklistSource(slug: string) {
  if (slug.startsWith("carddass-")) return CARDDASS_SOURCES;
  if (slug === "1998-kfc-pokemon") return PROJECT_SOURCES;
  return [`data/checklists/sets/${slug}.json`];
}

/**
 * Every sitemap entry, ungrouped. src/app/sitemap.ts splits it into the
 * "guides" and "archive" sitemaps with sitemapGroup().
 *
 * lastmod rule: an entry carries a lastmod only when a real content date exists
 * for that exact URL (post updated/date, report date, project updated/date, or the
 * git date of a file that only that URL renders). Dataset-wide dates (research
 * date, one JSON file behind hundreds of card records) are NOT repeated on every
 * record: those entries omit lastmod.
 */
export function buildSitemapEntries(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  const entries: MetadataRoute.Sitemap = [];
  const posts = getVisibleBlogPosts();
  const guides = getGiftGuidePosts(posts);
  const pikachuDate = sourceLastModified(...PIKACHU_SOURCES);
  const carddassDate = sourceLastModified(...CARDDASS_SOURCES);
  const projectDate = sourceLastModified(...PROJECT_SOURCES);
  const productPhotoDate = sourceLastModified(...PRODUCT_PHOTO_SOURCES);
  const shoppingPickDate = latestDate(productPhotoDate, sourceLastModified(...SHOPPING_PICK_SOURCES));
  const giftProductDate = latestDate(productPhotoDate, sourceLastModified(...GIFT_PRODUCT_SOURCES));
  const productEmbedDate = sourceLastModified("src/components/BlogEmbeds.tsx");
  const reports = getReports();
  const referenceDate = sourceLastModified("src/lib/book-references.ts");
  const studyDate = sourceLastModified("src/components/ResearchCitation.tsx");

  const pages: Array<{ path: string; lastModified?: Date }> = [
    { path: "/", lastModified: latestDate(shoppingPickDate, sourceLastModified("src/app/page.tsx", "src/components/HomeShoppingPicks.tsx", "src/components/HomeShoppingPicks.module.css")) },
    { path: "/start", lastModified: sourceLastModified("src/app/start/page.tsx", "src/components/SocialStart.tsx", "src/data/social-posts.json") },
    ...socialMonths.map((month) => ({ path: `/start/posts/${month}`, lastModified: sourceLastModified("src/data/social-posts.json") })),
    { path: "/tools", lastModified: sourceLastModified("src/app/tools/page.tsx") },
    { path: "/tools/population", lastModified: sourceLastModified("src/app/tools/population/page.tsx", "src/lib/population-math.mjs") },
    { path: "/tools/buying-cost", lastModified: sourceLastModified("src/app/tools/buying-cost/page.tsx", "src/lib/buying-cost.mjs") },
    { path: "/data", lastModified: sourceLastModified("src/app/data/page.tsx", ...PIKACHU_SOURCES) },
    { path: "/buying-guides", lastModified: latestDate(shoppingPickDate, sourceLastModified("src/app/buying-guides/page.tsx")) },
    { path: "/shop", lastModified: sourceLastModified("src/app/shop", "data/shop-taxonomy.json", "src/lib/shop.ts", "src/components/ShopBlocks.tsx", "src/components/Shop.module.css") },
    ...shopCategories.map((category) => ({ path: `/shop/${category.slug}`, lastModified: sourceLastModified("src/app/shop/[category]", "data/shop-taxonomy.json", "src/lib/shop.ts") })),
    { path: "/collector-supplies", lastModified: latestDate(shoppingPickDate, giftProductDate, sourceLastModified("src/app/collector-supplies", "src/lib/shop-products.ts", "src/components/ShopExplorer.tsx", "src/components/ShopExplorer.module.css")) },
    { path: "/stories", lastModified: latestPostDate(reports) },
    { path: "/collections", lastModified: latestDate(projectDate, sourceLastModified("src/app/collections/page.tsx", "src/components/ResearchReferenceIndex.tsx")) },
    { path: "/luffy-files", lastModified: parseContentDate(luffyDate) },
    { path: "/luffy-files/browse", lastModified: parseContentDate(luffyDate) },
    { path: "/pikachu", lastModified: pikachuDate },
    { path: "/carddass", lastModified: latestDate(carddassDate, studyDate) },
    { path: "/carddass/catalog", lastModified: carddassDate },
    { path: "/about" },
    { path: "/support" },
    { path: "/affiliate-disclosure" },
    { path: "/privacy" },
    { path: "/checklists", lastModified: sourceLastModified("src/lib/checklists.ts", "data/checklists/sets", ...CARDDASS_SOURCES, ...PROJECT_SOURCES) },
  ];

  // /blog uses the default INDEXABLE_ITEM_MINIMUM (3). /gifts is a curated
  // landing page and becomes indexable at 2 published guides.
  if (isIndexableCount(posts.length)) {
    pages.push({ path: "/blog", lastModified: latestPostDate(posts) });
  }
  if (isIndexableCount(guides.length, "/gifts")) {
    pages.push({ path: "/gifts", lastModified: latestDate(latestPostDate(guides), shoppingPickDate, giftProductDate, sourceLastModified("src/app/gifts")) });
  }

  // /ending-soon is listed once a live auction source is configured (it is noindex while empty).
  if (isLiveAuctionSourceConfigured()) {
    pages.push({ path: "/ending-soon", lastModified: sourceLastModified("src/app/ending-soon", "src/lib/ending-soon-config.ts", "src/lib/live-auctions.ts") });
  }

  for (const path of indexableHubPaths()) {
    pages.push({ path });
  }

  for (const page of pages) {
    entries.push(entry(origin, page.path, page.lastModified));
  }

  for (const page of [pikachuIdentification, ...onePieceReferences]) {
    entries.push(entry(origin, bookReferencePath(page), referenceDate));
  }

  // Card records have a release date, not a modification date, and share one dataset: no lastmod.
  // Thin records (no printed number) are noindex,follow, so they stay out of the sitemap.
  for (const [slug, file] of luffyFiles()) {
    if (!isThinLuffyFile(file)) entries.push(entry(origin, "/luffy-files/cards/" + slug));
  }

  for (const set of getChecklistSets()) {
    entries.push(entry(origin, `/checklists/${encodeURIComponent(set.slug)}`, sourceLastModified(...checklistSource(set.slug))));
  }

  for (const report of reports) {
    entries.push(entry(origin, `/stories/${encodeURIComponent(report.slug)}`, report.date));
  }

  for (const card of [marketing, ...cards]) {
    entries.push(entry(origin, `/pikachu/${encodeURIComponent(card.id)}`));
  }

  for (const card of [...carddass, ...specials]) {
    entries.push(entry(origin, `/carddass/${encodeURIComponent(card.id)}`));
  }

  for (const project of getProjects()) {
    const projectPath = `/research/${encodeURIComponent(project.slug)}`;
    const hasCitation = ["1999-bandai-one-piece", "1998-kfc-pokemon"].includes(project.slug);
    entries.push(entry(origin, projectPath, latestDate(project.updated || project.date || projectDate, hasCitation ? studyDate : undefined)));

    for (const card of project.cards) {
      entries.push(entry(origin, `${projectPath}/cards/${encodeURIComponent(card.id)}`, project.updated || project.date || projectDate));
    }

    // /research/{slug}/read and /carddass/read are client-rendered book shells.
    // Keep them out of the sitemap until those routes server-render the book text.
  }

  for (const post of posts) {
    // Shared product records change these rendered articles without rewriting
    // editorial dates. Leave archive records and unrelated posts untouched.
    const hasProductGallery = /^```product-gallery(?:\s|$)/m.test(post.content);
    const hasGiftProducts = /^```gift-product(?:\s|$)/m.test(post.content);
    const lastModified = latestDate(
      post.updated || post.date,
      getPostShoppingPicks(post.slug) ? shoppingPickDate : undefined,
      hasProductGallery ? productPhotoDate : undefined,
      hasGiftProducts ? giftProductDate : undefined,
      hasProductGallery || hasGiftProducts ? productEmbedDate : undefined,
    );
    const item = entry(origin, `/blog/${encodeURIComponent(post.slug)}`, lastModified);
    const images = postImages(origin, post);
    const videos = postVideos(post);
    if (images.length) item.images = images;
    if (videos.length) item.videos = videos;
    entries.push(item);
  }

  // Single-post tag pages duplicate their one post, so they are noindex and stay out of the sitemap.
  for (const tag of getVisibleTags().filter((item) => isIndexableTag(item.count))) {
    entries.push(entry(origin, `/blog/tag/${encodeURIComponent(tag.slug)}`, latestPostDate(posts.filter((post) => post.tags.some((name) => name === tag.tag)))));
  }

  for (const topic of liveTopics(posts)) {
    entries.push(entry(origin, `/blog/tag/${topic.slug}`, latestPostDate(topic.posts)));
  }

  return Array.from(new Map(entries.map((item) => [item.url, item])).values());
}
