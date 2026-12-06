import { affiliateLinkAttrs, numberedPosition, AMAZON_ASSOCIATE_DISCLOSURE } from "../lib/affiliates";
import { amazonBuyLink, ebayBuyLink, tcgplayerBuyLink } from "../lib/ebay-buy.mjs";
import type { EbayBuyButton, EbayBuyConfig } from "../lib/ebay-buy.mjs";
import styles from "./BuyOnEbay.module.css";

export default function BuyOnEbay({
  buttons,
  slug,
  placement,
  variant = "top",
  config,
}: {
  buttons: EbayBuyButton[];
  slug?: string;
  /** @deprecated Use slug. Kept so stacked branches can pass the old prop. */
  placement?: string;
  variant?: "top" | "after-table";
  config?: EbayBuyConfig;
}) {
  if (!buttons.length) return null;
  const pageSlug = slug || (placement || "").replace(/^blog-/, "");
  const headingId = variant === "top" ? "buy-on-ebay-heading" : "buy-on-ebay-heading-again";
  const basePosition = variant === "top" ? "hero" : "after-table";
  const amazon = amazonBuyLink(config);
  const amazonItem = amazon?.asin || config?.raw || "amazon";
  return (
    <section className={styles.box} aria-labelledby={headingId} data-ebay-buy-box={variant} data-amazon-buy={amazon ? "1" : undefined}>
      <div className={styles.head}>
        <h2 id={headingId} className={styles.title}>Buy this card</h2>
        <div className={styles.disclosures}>
          <p className={styles.paid}>Paid link. We may earn a commission.</p>
          {amazon ? <p className={styles.paid}>{AMAZON_ASSOCIATE_DISCLOSURE}</p> : null}
        </div>
      </div>
      <ul className={styles.actions}>
        {buttons.map((button, index) => {
          const position = numberedPosition(basePosition, index);
          const tags = { slug: pageSlug, position };
          const ebay = ebayBuyLink(button.query, tags);
          const tcg = tcgplayerBuyLink(button, tags, config);
          const showAmazon = Boolean(amazon) && index === 0;
          return (
            <li key={`${button.query}-${index}`}>
              {buttons.length > 1 ? <p className={styles.label}>{button.label}</p> : null}
              <div className={`${styles.pair} ${showAmazon ? styles.pairWithAmazon : ""}`}>
                <a
                  className={`button primary ${styles.button}`}
                  href={ebay.href}
                  target="_blank"
                  rel={ebay.rel}
                  {...affiliateLinkAttrs({ retailer: "ebay", item: button.query, position, slug: pageSlug })}
                >
                  Buy on eBay
                </a>
                <a
                  className={`button primary ${styles.button}`}
                  href={tcg.href}
                  target="_blank"
                  rel={tcg.rel}
                  {...affiliateLinkAttrs({ retailer: "tcgplayer", item: button.query, position, slug: pageSlug })}
                >
                  Buy on TCGplayer
                </a>
                {showAmazon && amazon ? (
                  <a
                    className={`button primary ${styles.button}`}
                    href={amazon.href}
                    target="_blank"
                    rel={amazon.rel}
                    {...affiliateLinkAttrs({ retailer: "amazon", item: amazonItem, position: basePosition, slug: pageSlug })}
                  >
                    Buy on Amazon
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
