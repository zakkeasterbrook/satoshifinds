import Link from "next/link";
import { sectionAnchor, sectionTiles, shopCategoryPath, type ShopCategory, type ShopListingView, type ShopSection, type TileView } from "../lib/shop";
import ShopListingGrid from "./ShopListingGrid";
import StorefrontAffiliateLink from "./StorefrontAffiliateLink";
import styles from "./Shop.module.css";

const usd = (value: number) => `$${value.toLocaleString("en-US")}`;

/** Curated eBay affiliate searches: the row's content before the API keys exist, and its fallback after. */
export function ShopTiles({ tiles, compact = false }: { tiles: TileView[]; compact?: boolean }) {
  return (
    <ul className={`${styles.tiles} ${compact ? styles.tilesCompact : ""}`}>
      {tiles.map((tile) => (
        <li key={tile.href}>
          <a className={styles.tile} href={tile.href} target="_blank" rel={tile.rel} data-growth="product_search">
            <span className={styles.tileMeta}>{tile.auction ? "Auctions · ending soonest" : "Buy It Now"}</span>
            <strong className={styles.tileLabel}>{tile.label}</strong>
            <span className={styles.tileBand}>{usd(tile.minPrice)}–{usd(tile.maxPrice)}</span>
            <span className={styles.tileCta}>Search on eBay <span aria-hidden="true">↗</span><span className="visually-hidden"> (opens eBay in a new tab)</span></span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export type GuideLink = { href: string; title: string };

/** One shop row: heading, intro, live listings (or the curated tiles), and its guide. */
export function ShopRow({ category, section, listings, guide, priority = false, headingLevel = 2 }: {
  category: ShopCategory;
  section: ShopSection;
  listings: ShopListingView[];
  guide?: GuideLink | null;
  priority?: boolean;
  headingLevel?: 2 | 3;
}) {
  const id = sectionAnchor(category, section);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const tiles = <ShopTiles tiles={sectionTiles(category, section)} />;
  return (
    <section className={styles.row} id={id} aria-labelledby={`${id}-title`}>
      <header className={styles.rowHead}>
        <div>
          <Heading className={styles.rowTitle} id={`${id}-title`}>{section.title}</Heading>
          <p className={styles.rowIntro}>{section.intro}</p>
        </div>
        {guide && <Link className={styles.guideLink} href={guide.href}>Read the guide: {guide.title} →</Link>}
      </header>
      {listings.length ? <ShopListingGrid listings={listings} fallback={tiles} priority={priority} /> : tiles}
    </section>
  );
}

/** Compact block for a non-Pokémon category on the landing page. */
export function CategoryBlock({ category, listings }: { category: ShopCategory; listings: ShopListingView[] }) {
  const path = shopCategoryPath(category);
  const leadTiles = category.sections.map((section) => sectionTiles(category, section)[0]);
  return (
    <section className={styles.block} id={category.slug} aria-labelledby={`${category.slug}-block-title`}>
      <header className={styles.blockHead}>
        <p className={styles.eyebrow}>{category.eyebrow}</p>
        <h2 id={`${category.slug}-block-title`}><Link href={path}>{category.label}</Link></h2>
        <p>{category.intro}</p>
        <Link className={styles.blockMore} href={path}>Shop all {category.label} →</Link>
      </header>
      {listings.length ? <ShopListingGrid listings={listings} compact fallback={<ShopTiles tiles={leadTiles} compact />} /> : <ShopTiles tiles={leadTiles} compact />}
    </section>
  );
}

/** Category chips; sticky under the header on scroll. */
export function CategoryNav({ categories, current, label = "Shop by category" }: { categories: ShopCategory[]; current?: string; label?: string }) {
  return (
    <nav className={styles.catNav} aria-label={label}>
      <ul>
        <li><Link href="/shop" aria-current={current === "all" ? "page" : undefined}>All</Link></li>
        {categories.map((category) => (
          <li key={category.slug}><Link href={shopCategoryPath(category)} aria-current={current === category.slug ? "page" : undefined}>{category.label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}

export function PaidLinkNote() {
  return (
    <p className={styles.paidNote}>
      <strong>Paid links: we may earn a commission</strong> if you buy through eBay links on this page, at no extra cost to you. <Link href="/affiliate-disclosure">Affiliate disclosure</Link>
    </p>
  );
}

export function StorefrontCard({ label, blurb }: { url?: string; label: string; blurb: string }) {
  return (
    <aside className={styles.storefront} aria-labelledby="storefront-title">
      <p className={styles.eyebrow}>OUR EBAY STOREFRONT</p>
      <h2 id="storefront-title">{label}</h2>
      <p>{blurb}</p>
      <p className={styles.storefrontLink}>
        <StorefrontAffiliateLink className={styles.buy} position="storefront">Visit the storefront on eBay</StorefrontAffiliateLink>
        <small>Paid link. We may earn a commission if you buy.</small>
      </p>
    </aside>
  );
}

export function ShopNotes() {
  return (
    <section className={styles.notes} aria-label="About these listings">
      <p>Listings, photos and prices come from eBay and change quickly. Satoshi Finds is not the seller. Check the exact card, set, number, grade, certificate and seller before you buy.</p>
      <p>We only show cards and sealed product. Titles that mention resealing, proxies, customs, reprints or supplies are left out, and auctions come down when they end, because eBay can reuse an ended listing&rsquo;s link for a different item.</p>
    </section>
  );
}
