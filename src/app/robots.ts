import type { MetadataRoute } from "next";
import { siteOrigin } from "../lib/site";

export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private submission review queue and its API; never indexed.
      disallow: ["/submit/review", "/api/submit"],
    },
    sitemap: new URL("/sitemap.xml", origin).href,
  };
}