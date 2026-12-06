import Image from "next/image";
import { affiliateLinkAttrs } from "../lib/affiliates";
import { itemLinks, PAID_LINK_LINE, type ArticleBuyItem } from "../lib/article-buy.mjs";
import type { EbayBuyConfig } from "../lib/ebay-buy.mjs";
import styles from "./ShopOnEbayBar.module.css";

/** Mobile-only sticky "Shop this card" bar. Height is reserved so it never covers copy. */
export default function ShopOnEbayBar({
  item,
  slug,
  image,
  config,
}: {
  item?: ArticleBuyItem;
  slug: string;
  image?: string;
  config?: EbayBuyConfig;
}) {
  if (!item) return null;
  const position = "sticky";
  // Same tagging as the boxes: customid=<slug>-sticky, subId1=<slug>, subId2=sticky.
  const links = itemLinks(item, slug, position, 0, config);
  const photo = item.image || image;
  return (
    <div className={styles.bar} data-ebay-shop-bar="">
      {photo ? <Image className={styles.photo} src={photo} alt="" width={44} height={44} sizes="44px" loading="lazy" /> : null}
      <div className={styles.copy}>
        <p className={styles.title}>Shop this card</p>
        <p className={styles.paid}>{PAID_LINK_LINE}</p>
      </div>
      <div className={styles.pair}>
        <a
          className={styles.button}
          href={links.buy.href}
          target="_blank"
          rel={links.buy.rel}
          {...affiliateLinkAttrs({ retailer: "ebay", item: item.query, position, slug })}
          aria-label={`Buy on eBay: ${item.label} (paid link, opens in a new tab)`}
        >
          eBay
        </a>
        <a
          className={`${styles.button} ${styles.tcg}`}
          href={links.tcgplayer.href}
          target="_blank"
          rel={links.tcgplayer.rel}
          {...affiliateLinkAttrs({ retailer: "tcgplayer", item: item.query, position, slug })}
          aria-label={`Buy on TCGplayer: ${item.label} (paid link, opens in a new tab)`}
        >
          TCGplayer
        </a>
      </div>
    </div>
  );
}
