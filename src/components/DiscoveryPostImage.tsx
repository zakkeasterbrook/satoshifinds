import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "../lib/blog";
import imageRights from "../../data/image-rights.json";
import styles from "./DiscoveryPostImage.module.css";
import LedgerCaption from "./LedgerCaption";

type PostImageSource = Pick<BlogPost, "title" | "heroImage" | "heroAlt">;

type CreditedImage = {
  file: string;
  kind: string;
  title?: string;
  author?: string;
  author_url?: string;
  source_url?: string;
  license?: string;
  license_url?: string;
  caption?: string;
  credit?: string;
  house?: string;
  lot_url?: string;
  alt?: string;
  width?: number;
  height?: number;
};

const images = new Map(
  (imageRights.images as CreditedImage[]).map((image) => [image.file, image]),
);

export function getDiscoveryPostImage(post: PostImageSource): CreditedImage | undefined {
  const image = post.heroImage ? images.get(post.heroImage) : undefined;
  return image && image.file.startsWith("/") && !image.file.startsWith("//") ? image : undefined;
}

export type DiscoveryPostImageProps = {
  post: PostImageSource;
  href: string;
  label?: string;
  sizes?: string;
  className?: string;
};

export default function DiscoveryPostImage({
  post,
  href,
  label = `Read ${post.title}`,
  sizes = "(max-width: 520px) calc(100vw - 40px), (max-width: 760px) 45vw, 280px",
  className,
}: DiscoveryPostImageProps) {
  const image = getDiscoveryPostImage(post);
  if (!image) return null;
  const cropPreview = Boolean(image.kind === "third-party" && image.width && image.height && image.width / image.height >= 1.15);

  return (
    <figure className={`${styles.figure}${className ? ` ${className}` : ""}`}>
      <Link className={styles.imageLink} href={href} aria-label={label}>
        <Image
          className={`${styles.image}${cropPreview ? ` ${styles.photo}` : ""}`}
          src={image.file}
          alt={post.heroAlt || image.alt || post.title}
          fill
          sizes={sizes}
          loading="lazy"
        />
      </Link>
      <figcaption className={styles.credit}>
        {image.kind === "third-party" ? (
          <>
            {image.source_url
              ? <a href={image.source_url} target="_blank" rel="noopener noreferrer">{image.title || "Image source"}</a>
              : image.title}
            {image.author && <> by {image.author_url
              ? <a href={image.author_url} target="_blank" rel="noopener noreferrer">{image.author}</a>
              : image.author}</>}
            {" · "}
            {image.license_url
              ? <a href={image.license_url} target="_blank" rel="noopener noreferrer">{image.license}</a>
              : image.license}
            . Resized{cropPreview ? " and cropped for this preview" : ""}.
          </>
        ) : image.kind === "auction-credited" || image.kind === "official-card-image" || image.kind === "collector-submission" || image.kind === "official-product-render" ? (
          <LedgerCaption entry={{ kind: image.kind, caption: image.caption || "", credit: image.credit, house: image.house, lot_url: image.lot_url }} />
        ) : image.caption || `Original image by ${image.author || "Satoshi Finds"}.`}
      </figcaption>
    </figure>
  );
}
