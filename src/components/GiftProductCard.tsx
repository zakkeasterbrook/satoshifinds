import Image from "next/image";
import Link from "next/link";

import giftProducts from "../../data/gift-products.json";
import imageRights from "../../data/image-rights.json";
import { ebayLink, withEbayPlacement } from "../lib/affiliates";
import styles from "./GiftProductCard.module.css";

type GiftProduct = {
  id: string;
  name: string;
  shortName: string;
  kind: string;
  bestFor: string;
  summary: string;
  contents: string[];
  packCount: number;
  readyToPlay: boolean;
  releaseDate: string;
  releaseRegion: string;
  releaseSource: string;
  officialUrl: string;
  sourceUrls: string[];
  ebayQuery: string;
  watchFor: string;
  image: string | null;
};

type LedgerImage = {
  file: string;
  alt?: string;
  caption: string;
  width?: number;
  height?: number;
};

const catalogue = giftProducts as { checked: string; products: GiftProduct[] };
const productsById = new Map(catalogue.products.map((product) => [product.id, product]));
const imagesByPath = new Map(
  (imageRights.images as LedgerImage[]).map((entry) => [entry.file, entry]),
);
const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(date: string) {
  return dateFormat.format(new Date(`${date}T12:00:00Z`));
}

type Props = {
  id: string;
  placement?: string;
  compact?: boolean;
};

/** Product facts and attribution stay on the server; native details needs no client script. */
export default function GiftProductCard({ id, placement = "gifts", compact = false }: Props) {
  const product = productsById.get(id);
  if (!product) return null;

  const shopping = withEbayPlacement(ebayLink(product.ebayQuery), `${placement}-${product.id}`);
  // A photo must be a local, ledgered asset. A missing approval renders useful text and the official photo link.
  const image = product.image?.startsWith("/images/") ? imagesByPath.get(product.image) : undefined;
  const photo = image?.alt && image.caption ? image : undefined;
  const scheduledAtCheck = product.releaseDate > catalogue.checked;
  const disclosure = shopping.affiliate ? (
    <p className={styles.disclosure}>
      We may earn a commission if you buy through these eBay links.{" "}
      <Link href="/affiliate-disclosure">Details</Link>.
    </p>
  ) : null;

  return (
    <article
      className={`${styles.card}${compact ? ` ${styles.compact}` : ""}`}
      data-gift-product={product.id}
      aria-label={product.name}
    >
      <header className={styles.header}>
        <p className={styles.bestFor}>{product.bestFor}</p>
        <h3 className={styles.title}>{product.name}</h3>
        <p className={styles.summary}>{product.summary}</p>
      </header>

      {photo ? (
        <>
          {disclosure}
          <figure className={styles.figure}>
            <a
              className={styles.photoLink}
              href={shopping.href}
              target="_blank"
              rel={shopping.rel}
              data-growth="marketplace_active"
              aria-label={`Compare ${product.shortName} listings on eBay (opens a new tab)`}
            >
              <Image
                src={photo.file}
                alt={photo.alt || product.name}
                width={photo.width || 800}
                height={photo.height || 600}
                loading="lazy"
                decoding="async"
                unoptimized
              />
              <span className={styles.photoDestination}>Compare eBay listings</span>
            </a>
            <figcaption className={styles.credit}>{photo.caption}</figcaption>
          </figure>
        </>
      ) : null}

      <div className={styles.body}>
        <p className={styles.facts}>
          {product.readyToPlay ? (
            <span>Complete playable {product.id === "battle-academy-2024" ? "decks" : "deck"}</span>
          ) : (
            <span>{product.packCount} booster {product.packCount === 1 ? "pack" : "packs"}</span>
          )}
          <span>{product.readyToPlay ? "No booster packs" : "Random pack contents"}</span>
        </p>

        <details className={styles.contents}>
          <summary>What&apos;s included</summary>
          <ul>
            {product.contents.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </details>

        <p className={styles.watchFor}><strong>Before buying:</strong> {product.watchFor}</p>

        <p className={styles.dates}>
          <a href={product.releaseSource} target="_blank" rel="noopener noreferrer">
            {scheduledAtCheck ? "Scheduled " : ""}{product.releaseRegion} release:{" "}
            <time dateTime={product.releaseDate}>{formatDate(product.releaseDate)}</time>
          </a>
          <span>Facts checked <time dateTime={catalogue.checked}>{formatDate(catalogue.checked)}</time></span>
        </p>
      </div>

      <footer className={styles.footer}>
        {disclosure}
        <a
          className={styles.shopButton}
          href={shopping.href}
          target="_blank"
          rel={shopping.rel}
          data-growth="marketplace_active"
          aria-label={`Compare ${product.shortName} on eBay (opens a listing search in a new tab)`}
        >
          Compare on eBay
        </a>
        <p className={styles.searchNote}>Opens a listing search. Check the exact product, seller and delivery estimate.</p>
        <a
          className={styles.officialLink}
          href={product.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View official ${product.shortName} product photos (opens a new tab)`}
        >
          View official product photos
        </a>
      </footer>
    </article>
  );
}
