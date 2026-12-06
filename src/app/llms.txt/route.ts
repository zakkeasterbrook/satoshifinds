import fs from "node:fs";
import path from "node:path";

import { getVisibleBlogPosts } from "../../lib/blog";
import { buildLlmsTxt } from "../../lib/llms.mjs";
import { siteOrigin } from "../../lib/site";

// Prerendered at build (no serverless function). The hand-written intro lives in
// src/data/llms-base.txt; the "Price guides" and "Guides and articles" sections are
// generated from the published posts, so a new guide appears after the next deploy.
export const dynamic = "force-static";

export function GET() {
  const base = fs.readFileSync(path.join(process.cwd(), "src/data/llms-base.txt"), "utf8");
  return new Response(buildLlmsTxt(base, getVisibleBlogPosts(), siteOrigin()), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" },
  });
}
