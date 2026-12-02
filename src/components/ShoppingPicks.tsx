import Link from "next/link";
import { buildAffiliateLink } from "../lib/affiliates";
import { getShoppingPicks } from "../lib/shopping-picks";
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
    link: buildAffiliateLink("amazon", pick.amazonUrl),
  }));
  if (entries.length === 0) return null;

  const placementId = placement.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "recommendations";
  const sectionId = `shopping-${placementId}`;
  const headingId = `${sectionId}-heading`;
  const hasAffiliates = entries.some(({ link }) => link.affiliate);
  const hasSearches = entries.some(({ pick }) => pick.amazonLinkType === "search");

  return (
    <section className={styles.section} id={sectionId} aria-labelledby={headingId}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>THE SHORTLIST</p>
        <h2 className={styles.heading} id={headingId}>{title}</h2>
        {description ? <p className={styles.description}>{description}</p> : null}
      </header>

      {hasAffiliates ? (
        <p className={styles.disclosure}>
          As an Amazon Associate I earn from qualifying purchases.{" "}
          <Link href="/affiliate-disclosure">Read our affiliate disclosure</Link>.
        </p>
      ) : null}

      <div className={styles.grid} data-count={entries.length}>
        {entries.map(({ pick, link }) => {
          const cardHeadingId = `${sectionId}-${pick.id}`;
          const action = pick.amazonLinkType === "product" ? "View on Amazon" : "Search Amazon";

          return (
            <article className={styles.card} key={pick.id} aria-labelledby={cardHeadingId}>
              <p className={styles.bestFor}>
                <span>Good for</span>
                {pick.bestFor}
              </p>
              <h3 className={styles.name} id={cardHeadingId}>{pick.name}</h3>
              <p className={styles.reason}>{pick.reason}</p>
              <p className={styles.consideration}>
                <span>Before you choose</span>
                {pick.consideration}
              </p>
              <div className={styles.actions}>
                {link.affiliate ? <p className={styles.cardDisclosure}>
                  We may earn a commission if you buy through this Amazon link.
                </p> : null}
                <a
                  className={styles.amazonLink}
                  href={link.href}
                  target="_blank"
                  rel={link.rel}
                  aria-label={`${action}: ${pick.name} (opens in a new tab)`}
                  data-product-id={pick.id}
                  data-placement={placement}
                >
                  {action}
                </a>
                <Link className={styles.guideLink} href={pick.guideHref}>
                  {pick.guideLabel || "Read the full guide"}
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {hasSearches ? (
        <p className={styles.searchNote}>
          Search links show multiple listings. Check the exact product, seller and delivery date before ordering.
        </p>
      ) : null}
    </section>
  );
}
