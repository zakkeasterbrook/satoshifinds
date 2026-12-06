import { affiliateLinkAttrs } from "../lib/affiliates";
import { storefrontLink, PAID_LINK_LINE } from "../lib/article-buy.mjs";
import styles from "./StorefrontLink.module.css";

/** "Shop Satoshi's eBay picks" banner for the homepage and /shop. */
export function StorefrontBanner({ slug, heading = "Shop Satoshi’s eBay picks" }: { slug: string; heading?: string }) {
  const position = "banner-storefront";
  const link = storefrontLink({ slug, position });
  return (
    <aside className={styles.banner} aria-label="Satoshi’s eBay picks">
      <div>
        <p className={styles.kicker}>HAND-PICKED ON EBAY</p>
        <p className={styles.heading}>{heading}</p>
        <p className={styles.text}>Cards and sealed product Satoshi is watching, collected in one eBay storefront.</p>
      </div>
      <div className={styles.cta}>
        <a className={styles.button} href={link.href} target="_blank" rel={link.rel} {...affiliateLinkAttrs({ retailer: "ebay", item: "storefront", position, slug })}>
          Shop Satoshi&rsquo;s eBay picks
        </a>
        <span className={styles.paid}>{PAID_LINK_LINE}</span>
      </div>
    </aside>
  );
}
