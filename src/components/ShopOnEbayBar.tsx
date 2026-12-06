import { ebayBuyLink } from "../lib/ebay-buy.mjs";
import type { EbayBuyConfig } from "../lib/ebay-buy.mjs";
import styles from "./ShopOnEbayBar.module.css";

export default function ShopOnEbayBar({ config, placement }: { config: EbayBuyConfig; placement: string }) {
  const raw = ebayBuyLink(config.raw, `${placement}-shop-bar`);
  return (
    <div className={styles.bar} data-ebay-shop-bar="">
      <a className={`button primary ${styles.button}`} href={raw.href} target="_blank" rel={raw.rel}>
        Shop on eBay
      </a>
      <p className={styles.paid}>Paid link. We may earn a commission.</p>
    </div>
  );
}
