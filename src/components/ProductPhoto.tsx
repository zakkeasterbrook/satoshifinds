import Image from "next/image";
import Link from "next/link";
import { buildAffiliateLink, withEbayPlacement } from "../lib/affiliates";
import { getProductPhoto, productPhotoLink } from "../lib/product-photos";
import styles from "./ProductPhoto.module.css";

type ProductPhotoProps = {
  id: string;
  placement: string;
  name?: string;
  compact?: boolean;
  showDisclosure?: boolean;
  className?: string;
  priority?: boolean;
  captionMode?: "full" | "details";
  linkLabel?: string;
};

/** The image and its shopping destination always come from the same approved record. */
export default function ProductPhoto({
  id,
  placement,
  name,
  compact = false,
  showDisclosure = true,
  className,
  priority = false,
  captionMode = "full",
  linkLabel,
}: ProductPhotoProps) {
  const photo = getProductPhoto(id);
  if (!photo) return null;
  const shopping = productPhotoLink(photo, placement);
  const productName = name || photo.name || `${photo.brand} ${photo.model}`;
  const destinationLabel = photo.catalogSearchQuery ? (photo.destinationLabel || "Compare matching listings on eBay") : (linkLabel || photo.destinationLabel || "View this product on eBay");
  const credit = photo.catalogSearchQuery
    ? withEbayPlacement(buildAffiliateLink("ebay", photo.sourceUrl), `photo-credit-${placement}-${photo.id}`)
    : shopping;
  const creditLabel = photo.sourceKind === "ebay-catalog" ? "eBay catalog photo" : "eBay listing photo";

  return (
    <figure
      className={[styles.figure, compact ? styles.compact : "", className || ""].filter(Boolean).join(" ")}
      data-product-photo={photo.id}
    >
      {showDisclosure && shopping.affiliate ? (
        <p className={styles.disclosure}>
          We may earn a commission if you buy through this eBay link.{" "}
          <Link href="/affiliate-disclosure">Details</Link>.
        </p>
      ) : null}
      <a
        className={styles.photoLink}
        href={shopping.href}
        target="_blank"
        rel={shopping.rel}
        aria-label={`${destinationLabel}: ${productName} (opens in a new tab)`}
        data-product-id={photo.id}
        data-placement={placement}
        data-growth="product_photo"
      >
        <span className={styles.frame}>
          <Image
            className={styles.image}
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            decoding="async"
            unoptimized
          />
        </span>
        <span className={styles.destination}>{destinationLabel}</span>
      </a>
      <figcaption className={styles.caption}>
        {captionMode === "details" ? <details className={styles.sourceDetails}><summary>Photo details</summary><p>{photo.caption}{" "}<a href={credit.href} target="_blank" rel={credit.rel} data-product-id={photo.id} data-placement={placement} data-growth="product_photo_credit">{creditLabel}</a>.</p></details> : <><span>{photo.caption}</span>{" "}
        <a
          href={credit.href}
          target="_blank"
          rel={credit.rel}
          data-product-id={photo.id}
          data-placement={placement}
          data-growth="product_photo_credit"
        >
          {creditLabel}
        </a>.</>}
      </figcaption>
    </figure>
  );
}
