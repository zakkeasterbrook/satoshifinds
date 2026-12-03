import Link from "next/link";
import { ebayLink, withEbayPlacement } from "../lib/affiliates";
import { getProductPhotos, productPhotoLink } from "../lib/product-photos";
import { getShopProduct } from "../lib/shop-products";
import ProductPhoto from "./ProductPhoto";
import styles from "./ProductGallery.module.css";

type ProductGalleryProps = {
  ids: readonly string[];
  placement: string;
  title?: string;
};

export default function ProductGallery({ ids, placement, title }: ProductGalleryProps) {
  const entries = getProductPhotos(ids).map((photo) => {
    const product = getShopProduct(photo.id);
    return {
      photo,
      comparisonName: `${photo.brand} ${photo.model}`,
      comparison: product?.ebayQuery
        ? withEbayPlacement(ebayLink(product.ebayQuery), `product-gallery-${placement}-${photo.id}-compare`)
        : null,
    };
  });
  if (entries.length === 0) return null;
  const hasAffiliates = entries.some(({ photo, comparison }) => productPhotoLink(photo, placement).affiliate || comparison?.affiliate);

  return (
    <section className={styles.gallery} aria-label={title || "Product photos and shopping links"}>
      {title ? <p className={styles.heading}>{title}</p> : null}
      {hasAffiliates ? (
        <p className={styles.disclosure}>
          We may earn a commission if you buy through these eBay links.{" "}
          <Link href="/affiliate-disclosure">Details</Link>.
        </p>
      ) : null}
      <div className={styles.grid} data-count={entries.length}>
        {entries.map(({ photo, comparisonName, comparison }) => (
          <article className={styles.card} key={photo.id}>
            <h3 className={styles.name}>{photo.name || `${photo.brand} ${photo.model}`}</h3>
            <ProductPhoto id={photo.id} placement={placement} compact showDisclosure={false} />
            {comparison ? (
              <a
                className={styles.comparison}
                href={comparison.href}
                rel={comparison.rel}
                target="_blank"
                aria-label={`Compare other eBay listings for ${comparisonName} (opens a listing search in a new tab)`}
                data-growth="product_search"
                data-product-id={photo.id}
                data-placement={placement}
              >
                Compare other eBay listings
              </a>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
