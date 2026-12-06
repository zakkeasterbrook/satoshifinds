import type { MetadataRoute } from "next";

import { SITEMAP_IDS, sitemapGroupOfUrl } from "../lib/sitemap-core.mjs";
import { buildSitemapEntries } from "../lib/sitemap-entries";

export const revalidate = 3600;

// Served at /sitemap/guides.xml and /sitemap/archive.xml. The index at
// /sitemap.xml is src/app/sitemap.xml/route.ts.
export async function generateSitemaps() {
  return SITEMAP_IDS.map((id) => ({ id }));
}

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const id = await props.id;
  return buildSitemapEntries().filter((item) => sitemapGroupOfUrl(item.url) === id);
}
