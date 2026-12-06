type BuyLink = {
  href: string;
  rel?: string;
  label: string;
};

export type SetBuyButtonLinks = {
  primary: BuyLink;
  secondary?: BuyLink | null;
  attrs: { primary: Record<string, string>; secondary?: Record<string, string> };
  rel: string;
  disclosure: string;
  storefront?: string;
};

import styles from "./SetBuyButtons.module.css";

export default function SetBuyButtons({
  links,
  compact = false,
  storefront = false,
}: {
  links: SetBuyButtonLinks;
  compact?: boolean;
  storefront?: boolean;
}) {
  return (
    <div className={compact ? styles.compact : styles.block}>
      <a
        className={compact ? styles.primaryCompact : `button primary ${styles.primary}`}
        href={links.primary.href}
        target="_blank"
        rel={links.primary.rel || links.rel}
        {...links.attrs.primary}
      >
        {links.primary.label}
      </a>
      {links.secondary ? (
        <a
          className={styles.secondary}
          href={links.secondary.href}
          target="_blank"
          rel={links.secondary.rel || links.rel}
          {...links.attrs.secondary}
        >
          {links.secondary.label}
        </a>
      ) : null}
      {compact ? null : <p className={styles.paid}>{links.disclosure}</p>}
      {storefront && links.storefront ? (
        <p className={styles.hedge}>
          <a href={links.storefront} target="_blank" rel="noopener">
            Curated picks on our eBay storefront
          </a>
        </p>
      ) : null}
    </div>
  );
}
