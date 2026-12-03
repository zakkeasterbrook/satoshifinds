import Link from "next/link";
import { getProductPhotos, productPhotoLink } from "../lib/product-photos";
import ProductPhoto from "./ProductPhoto";
import styles from "./ProductGallery.module.css";

type ProductGalleryProps = {
  ids: readonly string[];
  placement: string;
  title?: string;
};

export default function ProductGallery({ ids, placement, title }: ProductGalleryProps) {
  const photos = getProductPhotos(ids);
  if (photos.length === 0) return null;
  const hasAffiliates = photos.some((photo) => productPhotoLink(photo, placement).affiliate);

  return (
    <section className={styles.gallery} aria-label={title || "Product photos and shopping links"}>
      {title ? <p className={styles.heading}>{title}</p> : null}
      {hasAffiliates ? (
        <p className={styles.disclosure}>
          We may earn a commission if you buy through these eBay links.{" "}
          <Link href="/affiliate-disclosure">Details</Link>.
        </p>
      ) : null}
      <div className={styles.grid} data-count={photos.length}>
        {photos.map((photo) => (
          <article className={styles.card} key={photo.id}>
            <h3 className={styles.name}>{photo.name || `${photo.brand} ${photo.model}`}</h3>
            <ProductPhoto id={photo.id} placement={placement} compact showDisclosure={false} />
          </article>
        ))}
      </div>
    </section>
  );
}
