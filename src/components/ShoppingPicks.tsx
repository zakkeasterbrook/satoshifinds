import Link from "next/link";
import { buildAffiliateLink, ebayLink, withEbayPlacement } from "../lib/affiliates";
import { getShoppingPicks } from "../lib/shopping-picks";
import { getProductPhoto, productPhotoLink } from "../lib/product-photos";
import ProductPhoto from "./ProductPhoto";
import styles from "./ShoppingPicks.module.css";

type ShoppingPicksProps = {
  ids: readonly string[];
  placement: string;
  title?: string;
  description?: string;
};

export default function ShoppingPicks({
  ids,
  placement,
  title = "A few useful picks",
  description,
}: ShoppingPicksProps) {
  const entries = getShoppingPicks(ids).map((pick) => ({
    pick,
    photo: getProductPhoto(pick.id),
    amazon: buildAffiliateLink("amazon", pick.amazonUrl),
    ebay: pick.ebayQuery
      ? withEbayPlacement(ebayLink(pick.ebayQuery), `shopping-${placement}-${pick.id}`)
      : null,
  }));
  if (entries.length === 0) return null;

  const placementId = placement.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "recommendations";
  const sectionId = `shopping-${placementId}`;
  const headingId = `${sectionId}-heading`;
  const hasAmazonAffiliates = entries.some(({ amazon }) => amazon.affiliate);
  const hasEbayAffiliates = entries.some(({ ebay, photo }) => ebay?.affiliate || (photo && productPhotoLink(photo, placement).affiliate));
  const hasAffiliates = hasAmazonAffiliates || hasEbayAffiliates;
  const hasSearches = entries.some(({ pick, ebay }) => pick.amazonLinkType === "search" || ebay);
  const hasImages = entries.some(({ photo }) => Boolean(photo));

  return (
    <section className={styles.section} id={sectionId} aria-labelledby={headingId}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>THE SHORTLIST</p>
        <h2 className={styles.heading} id={headingId}>{title}</h2>
        {description ? <p className={styles.description}>{description}</p> : null}
      </header>

      {hasAffiliates ? (
        <p className={styles.disclosure}>
          {hasAmazonAffiliates ? "As an Amazon Associate I earn from qualifying purchases. " : ""}
          {hasEbayAffiliates
            ? `We may ${hasAmazonAffiliates ? "also " : ""}earn a commission from purchases through eBay links. `
            : ""}
          <Link href="/affiliate-disclosure">Read our affiliate disclosure</Link>.
        </p>
      ) : null}

      <div className={styles.grid} data-count={entries.length} data-has-images={hasImages}>
        {entries.map(({ pick, amazon, ebay, photo }) => {
          const cardHeadingId = `${sectionId}-${pick.id}`;
          const action = pick.amazonLinkType === "product" ? "View on Amazon" : "Search Amazon";
          const affiliateLinks = amazon.affiliate && ebay?.affiliate
            ? "these Amazon or eBay links"
            : amazon.affiliate
              ? "this Amazon link"
              : ebay?.affiliate
                ? "this eBay link"
                : null;

          return (
            <article
              className={styles.card}
              key={pick.id}
              aria-labelledby={cardHeadingId}
              data-has-image={Boolean(photo)}
            >
              {photo ? (
                <div className={styles.figure}>
                  <ProductPhoto id={pick.id} name={pick.name} placement={placement} compact showDisclosure={false} />
                </div>
              ) : null}
              <div className={styles.body}>
                <p className={styles.bestFor}>
                  <span>Good for</span>{" "}
                  {pick.bestFor}
                </p>
                <h3 className={styles.name} id={cardHeadingId}>{pick.name}</h3>
                <p className={styles.reason}>{pick.reason}</p>
                <p className={styles.consideration}>
                  <span>Before you choose.</span>{" "}
                  {pick.consideration}
                </p>
                <div className={styles.actions}>
                  {affiliateLinks ? (
                    <p className={styles.cardDisclosure}>
                      We may earn a commission if you buy through {affiliateLinks}.
                    </p>
                  ) : null}
                  <div className={styles.merchantLinks} data-merchant-count={ebay ? 2 : 1}>
                    <a
                      className={`${styles.merchantLink} ${styles.amazonLink}`}
                      href={amazon.href}
                      target="_blank"
                      rel={amazon.rel}
                      aria-label={`${action}: ${pick.name} (opens in a new tab)`}
                      data-growth={pick.amazonLinkType === "product" ? "product_view" : "product_search"}
                      data-product-id={photo?.id || pick.id}
                      data-placement={placement}
                    >
                      {action}
                    </a>
                    {ebay ? (
                      <a
                        className={`${styles.merchantLink} ${styles.ebayLink}`}
                        href={ebay.href}
                        target="_blank"
                        rel={ebay.rel}
                        aria-label={`Search eBay: ${pick.name} (opens in a new tab)`}
                        data-growth="product_search"
                        data-product-id={photo?.id || pick.id}
                        data-placement={placement}
                      >
                        Search eBay
                      </a>
                    ) : null}
                  </div>
                  <Link className={styles.guideLink} href={pick.guideHref}>
                    {pick.guideLabel || "Read the full guide"}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {hasSearches ? (
        <p className={styles.searchNote}>
          Search links show multiple listings. Compare the exact product, condition, seller and delivery date before ordering.
        </p>
      ) : null}
    </section>
  );
}
