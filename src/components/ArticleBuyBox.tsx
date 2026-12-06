import Image from "next/image";
import { affiliateLinkAttrs } from "../lib/affiliates";
import { itemLinks, storefrontLink, PAID_LINK_LINE, type ArticleBuyItem } from "../lib/article-buy.mjs";
import type { EbayBuyConfig } from "../lib/ebay-buy.mjs";
import styles from "./ArticleBuyBox.module.css";

type Variant = "top" | "intro" | "mid" | "end";

const headings: Record<Variant, string> = {
  top: "Shop this card on eBay",
  intro: "Buy it on eBay",
  mid: "Ready to buy? Check eBay",
  end: "Shop this card on eBay",
};

/**
 * Static, no-API buy box. Every link is an EPN-tagged eBay search
 * (customid blog-<slug>-active / -sold / -storefront). Clicks are measured by
 * GrowthAnalytics as affiliate_click with data-placement and data-slug.
 */
export default function ArticleBuyBox({
  items,
  slug,
  variant,
  image,
  imageAlt,
  config,
}: {
  items: ArticleBuyItem[];
  slug: string;
  variant: Variant;
  image?: string;
  imageAlt?: string;
  config?: EbayBuyConfig;
}) {
  if (!items.length) return null;
  const shown = variant === "top" ? items.slice(0, 1) : variant === "end" ? items : items.slice(0, 3);
  const headingId = `buy-box-${variant}`;
  const store = variant === "end" ? storefrontLink({ slug, position: "end-storefront" }) : null;
  return (
    <section className={`${styles.box} ${styles[variant]}`} aria-labelledby={headingId} data-buy-box={variant}>
      <div className={styles.head}>
        <p id={headingId} className={styles.title}>{headings[variant]}</p>
        <p className={styles.paid}>{PAID_LINK_LINE}</p>
      </div>
      <ul className={styles.items}>
        {shown.map((item, index) => {
          const links = itemLinks(item, slug, variant, index, config);
          const photo = item.image || image;
          return (
            <li key={`${item.query}-${index}`} className={styles.item}>
              {photo ? (
                <Image
                  className={styles.photo}
                  src={photo}
                  alt={item.image ? item.label : imageAlt || ""}
                  width={88}
                  height={88}
                  sizes="88px"
                  loading="lazy"
                />
              ) : (
                <span className={styles.photoFallback} aria-hidden="true">eBay</span>
              )}
              <div className={styles.copy}>
                <p className={styles.label}>{item.label}</p>
                <div className={styles.buttons}>
                  <a
                    className={styles.buy}
                    href={links.buy.href}
                    target="_blank"
                    rel={links.buy.rel}
                    {...affiliateLinkAttrs({ retailer: "ebay", item: item.query, position: links.position, slug })}
                    aria-label={`Buy on eBay: ${item.label} (paid link, opens in a new tab)`}
                  >
                    Buy on eBay
                  </a>
                  <a
                    className={styles.sold}
                    href={links.sold.href}
                    target="_blank"
                    rel={links.sold.rel}
                    {...affiliateLinkAttrs({ retailer: "ebay", item: item.query, position: links.soldPosition, slug })}
                    aria-label={`Check price on eBay (sold listings): ${item.label} (paid link, opens in a new tab)`}
                  >
                    Check price on eBay
                  </a>
                  <a
                    className={styles.tcg}
                    href={links.tcgplayer.href}
                    target="_blank"
                    rel={links.tcgplayer.rel}
                    {...affiliateLinkAttrs({ retailer: "tcgplayer", item: item.query, position: links.position, slug })}
                    aria-label={`Buy on TCGplayer: ${item.label} (paid link, opens in a new tab)`}
                  >
                    Buy on TCGplayer
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {store ? (
        <p className={styles.store}>
          <a
            href={store.href}
            target="_blank"
            rel={store.rel}
            {...affiliateLinkAttrs({ retailer: "ebay", item: "storefront", position: "end-storefront", slug })}
          >
            Shop Satoshi&rsquo;s eBay picks &rarr;
          </a>{" "}
          <span>{PAID_LINK_LINE}</span>
        </p>
      ) : null}
    </section>
  );
}
