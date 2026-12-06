import Image from "next/image";
import imageRights from "../../data/image-rights.json";
import { parseImageBlock, withLedgerSize, type ArticleImage } from "../lib/article-images.mjs";
import styles from "./ArticleImages.module.css";

// width/height fall back to the image ledger so every image reserves its space (no layout shift).
const ledger = new Map((imageRights.images as { file: string; width?: number; height?: number }[]).map((entry) => [entry.file, entry]));

function usable(image: ArticleImage): image is ArticleImage & { width: number; height: number } {
  return Boolean(image.src && image.src.startsWith("/") && !image.src.startsWith("//") && image.alt && image.credit && image.width && image.height);
}

function Credit({ image }: { image: ArticleImage }) {
  return (
    <span className={styles.credit}>
      {image.credit}
      {image.source ? <> · <a href={image.source} target="_blank" rel="noopener noreferrer">Source</a></> : null}
    </span>
  );
}

/** Lead image, loaded with priority (use once, near the top). */
export function ArticleHero({ image }: { image: ArticleImage }) {
  const sized = withLedgerSize(image, ledger);
  if (!usable(sized)) return null;
  return (
    <figure className={styles.hero}>
      <Image src={sized.src} alt={sized.alt} width={sized.width} height={sized.height} priority sizes="(max-width: 800px) 100vw, 760px" />
      <figcaption>
        {sized.caption ? <span className={styles.caption}>{sized.caption}</span> : null}
        <Credit image={sized} />
      </figcaption>
    </figure>
  );
}

/** Inline figure with caption and required credit, lazy-loaded. */
export function ArticleFigure({ image }: { image: ArticleImage }) {
  const sized = withLedgerSize(image, ledger);
  if (!usable(sized)) return null;
  return (
    <figure className={styles.figure}>
      <a href={sized.src} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size image: ${sized.alt}`}>
        <Image src={sized.src} alt={sized.alt} width={sized.width} height={sized.height} loading="lazy" sizes="(max-width: 800px) 100vw, 760px" />
      </a>
      <figcaption>
        {sized.caption ? <span className={styles.caption}>{sized.caption}</span> : null}
        <Credit image={sized} />
      </figcaption>
    </figure>
  );
}

/** 2 to 8 images in a responsive grid; each opens full size (no-JS lightbox). */
export function ArticleGallery({ title, images }: { title?: string; images: ArticleImage[] }) {
  const sized = images.map((image) => withLedgerSize(image, ledger)).filter(usable).slice(0, 8);
  if (sized.length < 2) return null;
  return (
    <section className={styles.gallery} aria-label={title || "Photo gallery"}>
      {title ? <p className={styles.galleryTitle}>{title}</p> : null}
      <ul className={sized.length === 2 || sized.length === 4 ? `${styles.grid} ${styles.two}` : styles.grid}>
        {sized.map((image) => (
          <li key={image.src}>
            <figure>
              <a href={image.src} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size image: ${image.alt}`}>
                <Image src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 360px" />
              </a>
              <figcaption>
                {image.caption ? <span className={styles.caption}>{image.caption}</span> : null}
                <Credit image={image} />
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** ```article-hero, ```figure and ```gallery fences in blog Markdown. */
export function imageBlockFromFence(lang: string, body: string) {
  if (lang === "language-article-hero") return <ArticleHero image={parseImageBlock("article-hero", body).images[0]} />;
  if (lang === "language-figure") return <ArticleFigure image={parseImageBlock("figure", body).images[0]} />;
  if (lang === "language-gallery") {
    const block = parseImageBlock("gallery", body);
    return <ArticleGallery title={block.title} images={block.images} />;
  }
  return undefined;
}
