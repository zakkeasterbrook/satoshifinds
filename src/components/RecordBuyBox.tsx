import { affiliateLinkAttrs } from "../lib/affiliates";
import { PAID_LINK_LINE, recordBuyLinks, type RecordBuyPosition } from "../lib/record-buy.mjs";
import styles from "./RecordBuyBox.module.css";

export default function RecordBuyBox({
  query,
  slug,
  position,
  tcgplayerProductId,
  heading,
}: {
  query: string;
  slug: string;
  position: RecordBuyPosition;
  tcgplayerProductId?: string | number;
  heading?: string;
}) {
  if (!query?.trim()) return null;
  const links = recordBuyLinks({ query, slug, position, tcgplayerProductId });
  const title = heading || (position === "set" ? "Shop this set" : "Shop this card");
  const headingId = `buy-box-${position}-${slug}`;
  const item = links.query;
  return (
    <aside className={styles.box} aria-labelledby={headingId} data-buy-box={position}>
      <div className={styles.head}>
        <p id={headingId} className={styles.title}>{title}</p>
        <p className={styles.paid}>{PAID_LINK_LINE}</p>
      </div>
      <div className={styles.actions}>
        <a
          className={`button primary ${styles.button}`}
          href={links.buy.href}
          target="_blank"
          rel={links.buy.rel}
          aria-label={`Buy on eBay: ${item} (paid link, opens in a new tab)`}
          {...affiliateLinkAttrs({ retailer: "ebay", item, position, slug })}
        >
          Buy on eBay
        </a>
        <a
          className={`button outline ${styles.button}`}
          href={links.tcgplayer.href}
          target="_blank"
          rel={links.tcgplayer.rel || "sponsored nofollow noopener"}
          aria-label={`Buy on TCGplayer: ${item} (paid link, opens in a new tab)`}
          {...affiliateLinkAttrs({ retailer: "tcgplayer", item, position, slug })}
        >
          Buy on TCGplayer
        </a>
      </div>
      <p className={styles.sold}>
        <a
          href={links.sold.href}
          target="_blank"
          rel={links.sold.rel}
          aria-label={`Check sold prices on eBay: ${item} (paid link, opens in a new tab)`}
          {...affiliateLinkAttrs({ retailer: "ebay", item, position: `${position}-sold`, slug })}
        >
          Check sold prices on eBay
        </a>
      </p>
    </aside>
  );
}
