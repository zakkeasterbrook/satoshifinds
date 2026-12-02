import Link from "next/link";
import { ebayLink, withEbayPlacement } from "../lib/affiliates";
import EbayListingsConsent from "./EbayListingsConsent";
import styles from "./EbayListings.module.css";

export type EbayListingsKind = "protection" | "albums" | "starter-games";

export type EbayListingsProps = {
  kind: EbayListingsKind;
  placement: string;
  title?: string;
  description?: string;
};

const listings = {
  protection: {
    title: "Compare card protection on eBay.",
    description: "Browse seller listings for Ultra PRO card holders, then check the size and pack count against your cards.",
    embed: "/embeds/ebay-card-protection.html",
    iframeTitle: "eBay advertisement: Ultra PRO card protection listings",
    query: "Ultra Pro 81222 25",
    searchLabel: "Search eBay for Ultra PRO card protection",
  },
  albums: {
    title: "Find a home for your cards.",
    description: "Browse ECLIPSE 9-pocket album listings on eBay. Compare colours, capacity and condition before choosing.",
    embed: "/embeds/ebay-card-albums.html",
    iframeTitle: "eBay advertisement: Ultra PRO ECLIPSE card album listings",
    query: "Ultra Pro Eclipse 9 Pocket Binder",
    searchLabel: "Search eBay for Ultra PRO ECLIPSE 9-pocket albums",
  },
  "starter-games": {
    title: "Battle Academy games on eBay.",
    description: "Browse sealed Battle Academy games on eBay. Check the edition, language and box contents before choosing.",
    embed: "/embeds/ebay-starter-games.html",
    iframeTitle: "eBay advertisement: Pokémon Battle Academy game listings",
    query: "Pokemon Battle Academy new sealed",
    searchLabel: "Search eBay for sealed Pokémon Battle Academy games",
  },
} satisfies Record<EbayListingsKind, {
  title: string;
  description: string;
  embed: string;
  iframeTitle: string;
  query: string;
  searchLabel: string;
}>;

export default function EbayListings({ kind, placement, title, description }: EbayListingsProps) {
  const listing = listings[kind];
  const fallback = withEbayPlacement(ebayLink(listing.query), `epn-${placement}-${kind}-fallback`);
  const placementId = placement.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "listings";
  const sectionId = `ebay-${kind}-${placementId}`;
  const headingId = `${sectionId}-heading`;
  const noticeId = `${sectionId}-notice`;

  return (
    <section className={styles.section} id={sectionId} aria-labelledby={headingId}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>EBAY ADVERTISEMENT</p>
        <h2 className={styles.heading} id={headingId}>{title || listing.title}</h2>
        <p className={styles.description}>{description || listing.description}</p>
        <p className={styles.disclosure}>
          We may earn a commission if you buy through these eBay links.{" "}
          <Link href="/affiliate-disclosure">Read our affiliate disclosure</Link>.
        </p>
      </header>

      <EbayListingsConsent
        id={`${sectionId}-frame`}
        src={listing.embed}
        title={listing.iframeTitle}
        noticeId={noticeId}
      />

      <footer className={styles.footer}>
        <p className={styles.notice} id={noticeId}>
          Listings and photos are supplied by eBay. Results can include related products; check the exact model, seller, condition and delivery details.
        </p>
        <a
          className={styles.fallback}
          href={fallback.href}
          target="_blank"
          rel={fallback.rel}
          aria-label={`${listing.searchLabel} (opens in a new tab)`}
          data-placement={placement}
          data-growth="marketplace_active"
        >
          Search eBay directly
        </a>
      </footer>
    </section>
  );
}
