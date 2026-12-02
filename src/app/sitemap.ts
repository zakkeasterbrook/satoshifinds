import type { MetadataRoute } from "next";

import { getVisibleBlogPosts, getVisibleTags } from "../lib/blog";
import { indexableHubPaths } from "../lib/categories";
import { getReports } from "../lib/reports";
import { getProjects } from "../lib/projects";
import { cards, marketing } from "../lib/pikachu";
import { siteOrigin } from "../lib/site";
import { getChecklistSets } from "../lib/checklists";

import carddass from "../data/carddass/catalog.json";
import specials from "../data/carddass/specials.json";

export const revalidate = 3600;

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  const url = (pathname: string) => new URL(pathname, origin).href;
  const entries: MetadataRoute.Sitemap = [];

  const pages = [
    "/",
    "/stories",
    "/blog",
    "/gifts",
    "/collections",
    ...indexableHubPaths(),
    "/pikachu",
    "/carddass",
    "/carddass/catalog",
    "/carddass/read",
    "/about",
    "/support",
    "/affiliate-disclosure",
    "/privacy",
    "/checklists",
  ];

  for (const pathname of pages) {
    entries.push({ url: url(pathname) });
  }

  for (const set of getChecklistSets()) {
    entries.push({
      url: url(`/checklists/${encodeURIComponent(set.slug)}`),
    });
  }

  for (const report of getReports()) {
    entries.push({
      url: url(`/stories/${encodeURIComponent(report.slug)}`),
      lastModified: report.date,
    });
  }

  for (const card of [marketing, ...cards]) {
    entries.push({
      url: url(`/pikachu/${encodeURIComponent(card.id)}`),
    });
  }

  for (const card of [...carddass, ...specials]) {
    entries.push({
      url: url(`/carddass/${encodeURIComponent(card.id)}`),
    });
  }

  for (const project of getProjects()) {
    const projectPath = `/research/${encodeURIComponent(project.slug)}`;

    entries.push({
      url: url(projectPath),
      lastModified: project.updated || project.date,
    });

    for (const card of project.cards) {
      entries.push({
        url: url(`${projectPath}/cards/${encodeURIComponent(card.id)}`),
      });
    }

    if (project.book) {
      entries.push({
        url: url(`${projectPath}/read`),
      });
    }
  }


  for (const post of getVisibleBlogPosts()) {
    entries.push({
      url: url(`/blog/${encodeURIComponent(post.slug)}`),
      lastModified: post.updated || post.date,
    });
  }

  for (const tag of getVisibleTags()) {
    entries.push({
      url: url(`/blog/tag/${encodeURIComponent(tag.slug)}`),
    });
  }

  return Array.from(
    new Map(entries.map((entry) => [entry.url, entry])).values(),
  );
}
