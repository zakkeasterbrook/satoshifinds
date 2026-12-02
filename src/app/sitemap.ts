import type { MetadataRoute } from "next";

import { getVisibleBlogPosts, getVisibleTags } from "../lib/blog";
import { indexableHubPaths } from "../lib/categories";
import { getChecklistSets } from "../lib/checklists";
import { getGiftGuidePosts } from "../lib/gifts.mjs";
import { cards, marketing } from "../lib/pikachu";
import { getProjects } from "../lib/projects";
import { isIndexableCount } from "../lib/record-seo.mjs";
import { getReports } from "../lib/reports";
import { siteOrigin } from "../lib/site";
import { parseContentDate, sourceLastModified } from "../lib/source-dates";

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
    { path: "/" },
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
    entries.push(entry(origin, `/blog/${encodeURIComponent(post.slug)}`, post.updated || post.date));
  }

  for (const tag of getVisibleTags()) {
    entries.push(entry(origin, `/blog/tag/${encodeURIComponent(tag.slug)}`, latestPostDate(posts.filter((post) => post.tags.some((name) => name === tag.tag)))));
  }

  return Array.from(new Map(entries.map((item) => [item.url, item])).values());
}
