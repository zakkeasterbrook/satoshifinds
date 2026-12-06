import { NextResponse } from "next/server";
import { ebayLink, withEbayPlacement } from "../../../lib/affiliates";
import { cleanSearchQuery } from "../../../lib/shop-core.mjs";
import { isShopLive, searchListings, SEARCHABLE } from "../../../lib/shop";

/**
 * The /shop search box.
 *  - Plain form submit (no JS, or before the eBay keys are set): 302 to the
 *    eBay affiliate search for that query, limited to the chosen card category.
 *  - format=json with the keys set: live Browse API results that pass the shop's
 *    quality filters. Limited to the taxonomy's card and sealed categories,
 *    cached at the CDN for 10 minutes per query, and rate-limited per IP.
 */
export const dynamic = "force-dynamic";

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 20;
const hits = new Map<string, { count: number; start: number }>();

function limited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const entry = hits.get(ip);
  if (!entry || now - entry.start > WINDOW_MS) {
    hits.set(ip, { count: 1, start: now });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

const noindex = { "X-Robots-Tag": "noindex, nofollow" };

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = cleanSearchQuery(params.get("q") || "");
  const target = SEARCHABLE.find((item) => item.slug === params.get("in")) || SEARCHABLE[0];
  const json = params.get("format") === "json";

  const fallback = new URL(withEbayPlacement(ebayLink(q ? `${target.slug === "pokemon" && !/pok[eé]mon/i.test(q) ? "pokemon " : ""}${q}` : target.label, process.env), `shop-search-${target.slug}`).href);
  fallback.searchParams.set("_sacat", target.categoryId);

  if (!json) {
    if (!q) return NextResponse.redirect(new URL("/shop", request.url), { status: 303, headers: noindex });
    return NextResponse.redirect(fallback.href, { status: 302, headers: { ...noindex, "Cache-Control": "public, s-maxage=3600" } });
  }
  if (!q) return NextResponse.json({ error: "Enter at least two characters." }, { status: 400, headers: noindex });
  if (!isShopLive()) return NextResponse.json({ configured: false, href: fallback.href, listings: [] }, { headers: { ...noindex, "Cache-Control": "public, s-maxage=3600" } });

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ error: "Too many searches. Try again in a minute." }, { status: 429, headers: { ...noindex, "Retry-After": "60" } });

  try {
    const listings = await searchListings(target.slug, q);
    // The client hides each auction again at its end time, so a cached response never shows an ended auction.
    return NextResponse.json({ configured: true, href: fallback.href, listings }, { headers: { ...noindex, "Cache-Control": "public, max-age=0, s-maxage=600, stale-while-revalidate=600" } });
  } catch (error) {
    console.error(`Shop search: ${(error as Error).message}`);
    return NextResponse.json({ configured: true, href: fallback.href, listings: [], error: "eBay search is unavailable right now." }, { status: 502, headers: noindex });
  }
}
