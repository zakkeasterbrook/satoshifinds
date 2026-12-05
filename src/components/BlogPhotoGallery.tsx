import imageRights from "../../data/image-rights.json";
import styles from "./BlogPhotoGallery.module.css";

type Photograph = {
  file: string;
  title: string;
  width?: number;
  height?: number;
  caption: string;
  alt?: string;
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
            <figcaption>
              <strong>{photo.title}</strong>
              <span>{photo.caption}</span>
              <span className={styles.links}>
                <a href={photo.file} target="_blank" rel="noopener noreferrer">View full size</a>
                {photo.source_url && (
                  <a href={photo.source_url} target="_blank" rel="noopener noreferrer">Original source</a>
                )}
                {photo.license_url && (
                  <a href={photo.license_url} target="_blank" rel="noopener noreferrer">Photo license</a>
                )}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
