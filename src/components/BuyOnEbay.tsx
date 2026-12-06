import { ebayBuyLink } from "../lib/ebay-buy.mjs";
import type { EbayBuyButton } from "../lib/ebay-buy.mjs";
import styles from "./BuyOnEbay.module.css";

export default function BuyOnEbay({
  buttons,
  placement,
  variant = "top",
}: {
  buttons: EbayBuyButton[];
  placement: string;
  variant?: "top" | "after-table";
}) {
  if (!buttons.length) return null;
  const headingId = variant === "top" ? "buy-on-ebay-heading" : "buy-on-ebay-heading-again";
  return (
    <section className={styles.box} aria-labelledby={headingId} data-ebay-buy-box={variant}>
      <div className={styles.head}>
        <h2 id={headingId} className={styles.title}>Buy on eBay</h2>
        <p className={styles.paid}>Paid link. We may earn a commission.</p>
      </div>
      <ul className={styles.actions}>
        {buttons.map((button, index) => {
          const link = ebayBuyLink(button.query, `${placement}-buy-${variant}-${index + 1}`);
          return (
            <li key={`${button.query}-${index}`}>
              <a className={`button primary ${styles.button}`} href={link.href} target="_blank" rel={link.rel}>
                {button.label}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
