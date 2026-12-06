import { ebayBuyLink } from "../lib/ebay-buy.mjs";
import type { EbayBuyConfig } from "../lib/ebay-buy.mjs";
import styles from "./BuyOnEbay.module.css";

export default function BuyOnEbay({ config, placement }: { config: EbayBuyConfig; placement: string }) {
  const raw = ebayBuyLink(config.raw, `${placement}-buy-raw`);
  const graded = config.graded ? ebayBuyLink(config.graded, `${placement}-buy-graded`) : null;
  return (
    <section className={styles.box} aria-labelledby="buy-on-ebay-heading">
      <div className={styles.copy}>
        <h2 id="buy-on-ebay-heading" className={styles.title}>Buy on eBay</h2>
        <p className={styles.paid}>Paid link. We may earn a commission.</p>
      </div>
      <p className={styles.actions}>
        <a className={`button primary ${styles.primary}`} href={raw.href} target="_blank" rel={raw.rel}>
          {graded ? "Shop raw copies" : "Buy on eBay"}
        </a>
        {graded && (
          <a className={`button outline ${styles.secondary}`} href={graded.href} target="_blank" rel={graded.rel}>
            Shop graded copies
          </a>
        )}
      </p>
    </section>
  );
}
