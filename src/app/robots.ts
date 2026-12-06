import type { MetadataRoute } from "next";
import { robotsRules } from "../lib/robots-policy.mjs";
import { siteOrigin } from "../lib/site";

export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin();

  return {
    rules: robotsRules(),
    // The sitemap index; it lists /sitemap/guides.xml and /sitemap/archive.xml once the split ships.
    sitemap: new URL("/sitemap.xml", origin).href,
  };
}
