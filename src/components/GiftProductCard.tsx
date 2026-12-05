import Link from "next/link";

import giftProducts from "../../data/gift-products.json";
import { buildAffiliateLink, ebayLink, withEbayPlacement } from "../lib/affiliates";
import { getProductPhoto } from "../lib/product-photos";
import { getShopProduct } from "../lib/shop-products";
import { getShoppingPicks } from "../lib/shopping-picks";
import ProductPhoto from "./ProductPhoto";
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

const catalogue = giftProducts as { checked: string; products: GiftProduct[] };
const productsById = new Map(catalogue.products.map((product) => [product.id, product]));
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
  const photo = getProductPhoto(product.id);
  const pickId = getShopProduct(id)?.shoppingPickId;
  const pick = pickId ? getShoppingPicks([pickId])[0] : undefined;
  const amazon = pick ? buildAffiliateLink("amazon", pick.amazonUrl) : undefined;
  const scheduledAtCheck = product.releaseDate > catalogue.checked;
  const disclosure = shopping.affiliate || amazon?.affiliate ? (
    <p className={styles.disclosure}>
      {amazon?.affiliate && "As an Amazon Associate I earn from qualifying purchases. "}
      {shopping.affiliate && "We may earn a commission if you buy through these eBay links. "}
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
          <ProductPhoto
            id={product.id}
            name={product.name}
            placement={placement}
            className={styles.productPhoto}
          />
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
          data-growth="product_search"
          data-product-id={photo?.id || product.id}
          data-placement={placement}
          aria-label={`Compare ${product.shortName} on eBay (opens a listing search in a new tab)`}
        >
          Compare on eBay
        </a>
        {amazon && pick && (
          <a className={styles.retailerLink} href={amazon.href} rel={amazon.rel} target="_blank"
            aria-label={`${pick.amazonLinkType === "product" ? "View" : "Search for"} ${product.shortName} on Amazon (opens in a new tab)`}
            data-growth={pick.amazonLinkType === "product" ? "product_view" : "product_search"}
            data-product-id={product.id} data-placement={placement}>
            {pick.amazonLinkType === "product" ? "View on Amazon" : "Search Amazon"}
          </a>
        )}
        <p className={styles.searchNote}>Compare the exact product, seller and delivery estimate before ordering.</p>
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
