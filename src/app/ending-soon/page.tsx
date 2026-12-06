import type { Metadata } from "next";
import Link from "next/link";
import { preconnect } from "react-dom";
import JsonLd from "../../components/JsonLd";
import LiveLots from "../../components/LiveLots";
import { getVisibleBlogPostMeta } from "../../lib/blog";
import { getEndingSoonLots, toLotViews } from "../../lib/live-auctions";
import { pageMetadata } from "../../lib/page-metadata";
import StorefrontAffiliateLink from "../../components/StorefrontAffiliateLink";
import { breadcrumbJsonLd, collectionPageJsonLd } from "../../lib/structured-data";
import styles from "./ending-soon.module.css";

// eBay reuses an ended auction's URL for another item, so this page is rendered
// per request and filtered against the clock. The eBay responses themselves are
// cached for five minutes (see src/lib/live-auctions.ts).
export const dynamic = "force-dynamic";

const PATH = "/ending-soon";
const TITLE = "Rare cards ending soon on eBay";
const DESCRIPTION = "Live eBay auctions of Pokémon cards and sealed product, mostly $30 to $500, ending soonest first, with sourced past sales where we have them.";

export async function generateMetadata(): Promise<Metadata> {
  const lots = await getEndingSoonLots();
  return pageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    path: PATH,
    // An empty list is a thin page; keep it out of search until lots are live.
    ...(lots.length === 0 ? { robots: { index: false, follow: true } } : {}),
  });
}

export default async function EndingSoonPage() {
  const live = await getEndingSoonLots();
  const lots = toLotViews(live, { slug: "ending-soon" }, live.length ? new Set(getVisibleBlogPostMeta().map((post) => post.slug)) : new Set());
  if (lots.length) preconnect("https://i.ebayimg.com");

  return (
    <main id="content" className={`wrap page-intro ${styles.page}`}>
      <JsonLd
        data={collectionPageJsonLd({
          name: TITLE,
          description: DESCRIPTION,
          url: PATH,
          items: lots.map((lot) => ({ name: lot.title, url: `${PATH}#${lot.itemId}` })),
        })}
      />
      <JsonLd data={breadcrumbJsonLd([{ name: "Satoshi Finds", url: "/" }, { name: "Ending soon", url: PATH }])} />
      <Link className="breadcrumb" href="/shop">← Shop</Link>
      <p className="kicker">LIVE ON EBAY</p>
      <h1>Ending <em>soon.</em></h1>
      <p className={styles.disclosure}>
        <strong>Paid link. We may earn a commission if you buy.</strong>{" "}
        <Link href="/affiliate-disclosure">Affiliate disclosure</Link>
      </p>
      <p className="hero-deck">
        Live eBay auctions of Pok&eacute;mon cards and sealed product, mostly $30 to $500, ending soonest first. No sleeves, binders or cases. Times are Eastern (ET).
        Each lot comes down when its auction ends, because eBay can reuse an ended listing&rsquo;s link for a different item.
      </p>

      <div className={styles.list}>
        <LiveLots
          lots={lots}
          priority
          watchHash
          empty={
            <div className={styles.empty}>
              <h2>No auctions qualify right now.</h2>
              <p>
                We only list live auctions of Pok&eacute;mon cards and sealed product. Nothing meets that bar at the moment. Check back later, or read our{" "}
                <Link href="/blog">latest research</Link>.
              </p>
            </div>
          }
        />
      </div>

      <section className={styles.storefront} aria-labelledby="storefront-heading">
        <p className="kicker">OUR EBAY STOREFRONT</p>
        <h2 id="storefront-heading">Picks from Satoshi Finds</h2>
        <p>
          Collections we keep on eBay: Vintage Star Wars Cards, Sealed Pok&eacute;mon Games &amp; Product, and Vintage One Piece &amp; Japanese Rarities.
        </p>
        <p className={styles.storefrontLink}>
          <StorefrontAffiliateLink className="button primary" position="storefront">Visit the Satoshi Finds storefront on eBay</StorefrontAffiliateLink>
          <span>Paid link. We may earn a commission if you buy.</span>
        </p>
      </section>

      <section className={styles.notes} aria-label="About these listings">
        <p>
          Where one of our articles cites a sale of the same card and grade, it is listed under the lot with its source. Those are earlier sales of other copies, not a valuation.
        </p>
        <p>
          Listings, photos and bids come from eBay and change quickly. Check the exact card, grade, certificate number, photos and seller before you bid. Satoshi Finds is not the seller.
        </p>
      </section>
    </main>
  );
}
