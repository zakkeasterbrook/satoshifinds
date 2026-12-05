import Link from "next/link";
import { ebayLink, withEbayPlacement } from "../lib/affiliates";
import type { SocialFind } from "../lib/social-posts";
import styles from "./SocialStart.module.css";

export default function SocialFindComparison({ find }: { find: SocialFind }) {
  if (!find.comparison) return null;
  const { query, label, note } = find.comparison;
  const placement = "social-archive-" + find.id;
  const comparison = withEbayPlacement(ebayLink(query), placement);
  return (
    <aside className={styles.compareFind} aria-label={label}>
      <p>{note}</p>
      {comparison.affiliate && <p>We may earn a commission if you buy through this eBay link. <Link href="/affiliate-disclosure">Affiliate disclosure</Link>.</p>}
      <a href={comparison.href} rel={comparison.rel} target="_blank" data-growth="product_search" data-product-id={find.id} data-placement={placement}>{label} ↗</a>
    </aside>
  );
}
