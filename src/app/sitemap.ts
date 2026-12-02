import type { MetadataRoute } from "next";

import { getVisibleBlogPosts, getVisibleTags, isIndexableTag } from "../lib/blog";
import { indexableHubPaths } from "../lib/categories";
import { getChecklistSets } from "../lib/checklists";
import { getGiftGuidePosts } from "../lib/gifts.mjs";
import { cards, marketing } from "../lib/pikachu";
import { getProjects } from "../lib/projects";
import { isIndexableCount } from "../lib/record-seo.mjs";
import { getReports } from "../lib/reports";
import { siteOrigin } from "../lib/site";
import { parseContentDate, sourceLastModified } from "../lib/source-dates";

import imageRights from "../../data/image-rights.json";
import videoLedger from "../../data/videos.json";
import { findEmbeds } from "../lib/blog-embeds.mjs";
import { liveTopics } from "../lib/blog-topics.mjs";
import carddass from "../data/carddass/catalog.json";
import specials from "../data/carddass/specials.json";

export const revalidate = 3600;

const PIKACHU_SOURCES = ["src/data/pikachu/cards.json", "src/data/pikachu/details.json", "src/lib/pikachu.ts"];
const CARDDASS_SOURCES = ["src/data/carddass/catalog.json", "src/data/carddass/specials.json"];
const PROJECT_SOURCES = ["src/data/projects.generated.json"];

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
  if (date) item.lastModified = date;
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

function latestPostDate(posts: { updated?: string; date?: string }[]) {
  const dates = posts
    .map((post) => parseContentDate(post.updated || post.date))
    .filter((date): date is Date => date instanceof Date);
  if (dates.length === 0) return undefined;
  return new Date(Math.max(...dates.map((date) => date.getTime())));
}

function checklistSource(slug: string) {
  if (slug.startsWith("carddass-")) return CARDDASS_SOURCES;
  if (slug === "1998-kfc-pokemon") return PROJECT_SOURCES;
  return [`data/checklists/sets/${slug}.json`];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  const entries: MetadataRoute.Sitemap = [];
  const posts = getVisibleBlogPosts();
  const guides = getGiftGuidePosts(posts);
  const pikachuDate = sourceLastModified(...PIKACHU_SOURCES);
  const carddassDate = sourceLastModified(...CARDDASS_SOURCES);
  const projectDate = sourceLastModified(...PROJECT_SOURCES);
  const reports = getReports();

  const pages: Array<{ path: string; lastModified?: Date }> = [
    { path: "/", lastModified: sourceLastModified("src/app/page.tsx") },
    { path: "/start", lastModified: sourceLastModified("src/app/start/page.tsx", "src/components/SocialStart.tsx") },
    { path: "/tools", lastModified: sourceLastModified("src/app/tools/page.tsx") },
    { path: "/tools/population", lastModified: sourceLastModified("src/app/tools/population/page.tsx", "src/lib/population-math.mjs") },
    { path: "/tools/buying-cost", lastModified: sourceLastModified("src/app/tools/buying-cost/page.tsx", "src/lib/buying-cost.mjs") },
    { path: "/data", lastModified: sourceLastModified("src/app/data/page.tsx", ...PIKACHU_SOURCES) },
    { path: "/buying-guides", lastModified: sourceLastModified("src/app/buying-guides/page.tsx") },
    { path: "/stories", lastModified: latestPostDate(reports) },
    { path: "/collections", lastModified: projectDate },
    { path: "/pikachu", lastModified: pikachuDate },
    { path: "/carddass", lastModified: carddassDate },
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
    pages.push({ path: "/gifts", lastModified: latestPostDate(guides) });
  }

  for (const path of indexableHubPaths()) {
    pages.push({ path });
  }

  for (const page of pages) {
    entries.push(entry(origin, page.path, page.lastModified));
  }

  for (const set of getChecklistSets()) {
    entries.push(entry(origin, `/checklists/${encodeURIComponent(set.slug)}`, sourceLastModified(...checklistSource(set.slug))));
  }

  for (const report of reports) {
    entries.push(entry(origin, `/stories/${encodeURIComponent(report.slug)}`, report.date));
  }

  for (const card of [marketing, ...cards]) {
    entries.push(entry(origin, `/pikachu/${encodeURIComponent(card.id)}`, pikachuDate));
  }

  for (const card of [...carddass, ...specials]) {
    entries.push(entry(origin, `/carddass/${encodeURIComponent(card.id)}`, carddassDate));
  }

  for (const project of getProjects()) {
    const projectPath = `/research/${encodeURIComponent(project.slug)}`;
    entries.push(entry(origin, projectPath, project.updated || project.date || projectDate));

    for (const card of project.cards) {
      entries.push(entry(origin, `${projectPath}/cards/${encodeURIComponent(card.id)}`, project.updated || project.date || projectDate));
    }

    // /research/{slug}/read and /carddass/read are client-rendered book shells.
    // Keep them out of the sitemap until those routes server-render the book text.
  }

  for (const post of posts) {
    const item = entry(origin, `/blog/${encodeURIComponent(post.slug)}`, post.updated || post.date);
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
