import { affiliateLinkAttrs, AMAZON_ASSOCIATE_DISCLOSURE } from "../lib/affiliates";
import { amazonBuyLink, ebayBuyLink, tcgplayerBuyLink } from "../lib/ebay-buy.mjs";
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
  const amazon = amazonBuyLink(config);
  const amazonItem = amazon?.asin || config?.raw || first.query || "amazon";
  return (
    <div className={styles.bar} data-ebay-shop-bar="" data-amazon-shop={amazon ? "1" : undefined}>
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
          Buy on TCGplayer
        </a>
        {amazon ? (
          <a
            className={`button primary ${styles.button}`}
            href={amazon.href}
            target="_blank"
            rel={amazon.rel}
            {...affiliateLinkAttrs({ retailer: "amazon", item: amazonItem, position, slug: pageSlug })}
          >
            Buy on Amazon
          </a>
        ) : null}
      </div>
      <div className={styles.disclosures}>
        <p className={styles.paid}>Paid link. We may earn a commission.</p>
        {amazon ? <p className={styles.paid}>{AMAZON_ASSOCIATE_DISCLOSURE}</p> : null}
      </div>
    </div>
  );
}
