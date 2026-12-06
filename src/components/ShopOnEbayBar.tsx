import { ebayBuyLink } from "../lib/ebay-buy.mjs";
import type { EbayBuyButton } from "../lib/ebay-buy.mjs";
import styles from "./ShopOnEbayBar.module.css";

export default function ShopOnEbayBar({
  buttons,
  placement,
}: {
  buttons: EbayBuyButton[];
  placement: string;
}) {
  const first = buttons[0];
  if (!first) return null;
  const raw = ebayBuyLink(first.query, `${placement}-shop-bar`);
  return (
    <div className={styles.bar} data-ebay-shop-bar="">
      <a className={`button primary ${styles.button}`} href={raw.href} target="_blank" rel={raw.rel}>
        Buy on eBay
      </a>
      <p className={styles.paid}>Paid link. We may earn a commission.</p>
    </div>
  );
}
