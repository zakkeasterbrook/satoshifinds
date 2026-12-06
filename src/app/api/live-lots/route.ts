import { NextResponse } from "next/server";
import { getVisibleBlogPostMeta } from "../../../lib/blog";
import { deriveArticleQuery, filterActiveLots } from "../../../lib/live-auctions-core.mjs";
import { END_GRACE_MS, getArticleLots, isLiveAuctionSourceConfigured, toLotViews } from "../../../lib/live-auctions";

// Lots are filtered against the clock on every request; never prerender this.
export const dynamic = "force-dynamic";

const headers = (seconds: number) => ({ "Cache-Control": `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=${seconds}` });

/**
 * Live card and sealed auction lots for one article's "Live on eBay" module.
 * Takes a published post slug (not free text), so it cannot be used as an open eBay search proxy.
 */
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug") || "";
  if (!/^[a-z0-9-]{1,120}$/.test(slug)) return NextResponse.json({ lots: [] }, { status: 400, headers: headers(300) });
  const posts = getVisibleBlogPostMeta();
  const post = posts.find((item) => item.slug === slug);
  const query = post ? deriveArticleQuery(post) : "";
  if (!post || !query || !isLiveAuctionSourceConfigured()) return NextResponse.json({ lots: [] }, { headers: headers(300) });

  const lots = await getArticleLots(query, post);
  const views = toLotViews(lots, `blog-${slug}-live`, new Set(posts.map((item) => item.slug)));
  // The client hides each lot again at its end time, so a cached response can never show an ended auction.
  return NextResponse.json({ lots: filterActiveLots(views, Date.now(), { graceMs: END_GRACE_MS }) }, { headers: headers(60) });
}
