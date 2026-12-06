import Image from "next/image";
import imageRights from "../../data/image-rights.json";
import LedgerCaption from "./LedgerCaption";
import styles from "./BlogPhotoGallery.module.css";

type Photograph = {
  file: string;
  title: string;
  width?: number;
  height?: number;
  caption: string;
  credit?: string;
  house?: string;
  lot_url?: string;
  src?: string;
  alt?: string;
  kind?: string;
  source_url?: string;
  license_url?: string;
};

export default function BlogPhotoGallery({ files, title }: { files: string[]; title?: string }) {
  const requested = new Set(files);
  const photos = (imageRights.images as Photograph[]).filter(photo => requested.has(photo.file));
  if (!photos.length) return null;

  return (
    <section className={styles.gallery} aria-label={title || "Photographs"}>
      {title && <p className={styles.heading}>{title}</p>}
      <div className={styles.grid}>
        {photos.map(photo => (
          <figure key={photo.file}>
            {photo.kind === "official-card-image" && (photo.src || photo.file) ? (
              <a
                className={styles.imageLink}
                href={photo.src || photo.file}
                target="_blank"
                rel="nofollow noopener"
                aria-label={"Open official card image of " + photo.title}
              >
                <Image
                  src={photo.src || photo.file}
                  alt={photo.alt || photo.title}
                  width={photo.width || 734}
                  height={photo.height || 1024}
                />
              </a>
            ) : (
              <a
                className={styles.imageLink}
                href={photo.file}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={"Open full-size photograph of " + photo.title}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.file}
                  alt={photo.alt || photo.title}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  decoding="async"
                />
              </a>
            )}
            <figcaption>
              <strong>{photo.title}</strong>
              <span><LedgerCaption entry={{ kind: photo.kind || "", caption: photo.caption, credit: photo.credit, house: photo.house, lot_url: photo.lot_url }} /></span>
              <span className={styles.links}>
                {photo.kind === "official-card-image" && (photo.src || photo.file) ? (
                  <a href={photo.src || photo.file} target="_blank" rel="nofollow noopener">Official card image</a>
                ) : (
                  <a href={photo.file} target="_blank" rel="noopener noreferrer">View full size</a>
                )}
                {photo.source_url && (
                  <a href={photo.source_url} target="_blank" rel="noopener noreferrer">Original source</a>
                )}
                {photo.license_url && (
                  <a href={photo.license_url} target="_blank" rel="noopener noreferrer">Photo license</a>
                )}
                {photo.kind === "auction-credited" && photo.lot_url && (
                  <a href={photo.lot_url} target="_blank" rel="nofollow noopener">Auction lot</a>
                )}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
