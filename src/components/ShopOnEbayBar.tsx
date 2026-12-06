import { affiliateLinkAttrs } from "../lib/affiliates";
import { ebayBuyLink, tcgplayerBuyLink, tcgplayerButtonLabel } from "../lib/ebay-buy.mjs";
import type { EbayBuyButton, EbayBuyConfig } from "../lib/ebay-buy.mjs";
import styles from "./ShopOnEbayBar.module.css";

export default function ShopOnEbayBar({
  buttons,
  slug,
  placement,
  config,
}: {
  buttons: EbayBuyButton[];
  slug?: string;
  /** @deprecated Use slug. */
  placement?: string;
  config?: EbayBuyConfig;
}) {
  const first = buttons[0];
  if (!first) return null;
  const pageSlug = slug || (placement || "").replace(/^blog-/, "");
  const position = "sticky";
  const tags = { slug: pageSlug, position };
  const ebay = ebayBuyLink(first.query, tags);
  const tcg = tcgplayerBuyLink(first, tags, config);
  return (
    <div className={styles.bar} data-ebay-shop-bar="">
      <div className={styles.pair}>
        <a
          className={`button primary ${styles.button}`}
          href={ebay.href}
          target="_blank"
          rel={ebay.rel}
          {...affiliateLinkAttrs({ retailer: "ebay", item: first.query, position, slug: pageSlug })}
        >
          Buy on eBay
        </a>
        <a
          className={`button primary ${styles.button}`}
          href={tcg.href}
          target="_blank"
          rel={tcg.rel}
          {...affiliateLinkAttrs({ retailer: "tcgplayer", item: first.query, position, slug: pageSlug })}
        >
          {tcgplayerButtonLabel(first, config)}
        </a>
      </div>
      <p className={styles.paid}>Paid link. We may earn a commission.</p>
    </div>
  );
}
