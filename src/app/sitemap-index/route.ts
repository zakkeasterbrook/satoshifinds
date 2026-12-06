import { SITEMAP_IDS, latestLastModified, sitemapGroupOfUrl, sitemapIndexXml } from "../../lib/sitemap-core.mjs";
import { buildSitemapEntries } from "../../lib/sitemap-entries";
import { siteOrigin } from "../../lib/site";

// Prerendered at build, so it adds no serverless function. next.config.ts rewrites
// /sitemap.xml to this route (Next does not serve /sitemap.xml itself once
// generateSitemaps() splits the sitemap).
export const dynamic = "force-static";

// Sitemap index served at /sitemap.xml lists /sitemap/guides.xml (guides, price guides, hubs, tools)
// and /sitemap/archive.xml (card records). A child lastmod is the newest real URL date in
// it, and is left out when none of its URLs has one.
export function GET() {
  const entries = buildSitemapEntries();
  const children = SITEMAP_IDS.map((id) => ({
    id,
    lastModified: latestLastModified(entries.filter((item) => sitemapGroupOfUrl(item.url) === id)),
  }));
  return new Response(sitemapIndexXml(siteOrigin(), children), {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" },
  });
}
