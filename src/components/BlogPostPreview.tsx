import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "../lib/blog";
import { tagSlug } from "../lib/blog-publish.mjs";
import { displayDate } from "../lib/reports";
import imageRights from "../../data/image-rights.json";
import styles from "./Blog.module.css";
import LedgerCaption from "./LedgerCaption";

type PreviewImage = {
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
};

const previewImages = new Map(
  (imageRights.images as PreviewImage[]).map((image) => [image.file, image]),
);

type BlogPostPreviewProps = {
  post: Pick<BlogPost, "slug" | "title" | "description" | "date" | "minutes" | "badge" | "tags" | "heroImage" | "heroAlt">;
  showTags?: boolean;
};

export default function BlogPostPreview({ post, showTags = false }: BlogPostPreviewProps) {
  const image = post.heroImage ? previewImages.get(post.heroImage) : undefined;
  const hasImage = image && image.file.startsWith("/") && !image.file.startsWith("//");
  const href = `/blog/${post.slug}`;

  return (
    <article className={`${styles.postPreview}${hasImage ? "" : ` ${styles.previewTextOnly}`}`}>
      {hasImage && (
        <figure className={styles.previewFigure}>
          <Link className={styles.previewImage} href={href} aria-label={`Read ${post.title}`}>
            <Image
              src={image.file}
              alt={post.heroAlt || image.alt || post.title}
              fill
              sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1380px) 36vw, 500px"
              loading="lazy"
            />
          </Link>
          <figcaption className={styles.previewCredit}>
            {image.kind === "third-party" ? (
              <>
                {image.source_url ? <a href={image.source_url} target="_blank" rel="noopener noreferrer">{image.title || "Image source"}</a> : image.title}
                {image.author && <> by {image.author_url ? <a href={image.author_url} target="_blank" rel="noopener noreferrer">{image.author}</a> : image.author}</>}
                {". "}
                {image.license_url ? <a href={image.license_url} target="_blank" rel="noopener noreferrer">{image.license}</a> : image.license}
                . Resized for this preview.
              </>
            ) : image.kind === "auction-credited" || image.kind === "official-card-image" || image.kind === "collector-submission" || image.kind === "official-product-render" ? (
              <LedgerCaption entry={{ kind: image.kind, caption: image.caption || "", credit: image.credit, house: image.house, lot_url: image.lot_url }} />
            ) : image.caption || `Original image by ${image.author || "Satoshi Finds"}.`}
          </figcaption>
        </figure>
      )}
      <div className={styles.previewCopy}>
        <p className={styles.previewMeta}>
          <time dateTime={post.date}>{displayDate(post.date)}</time>
          <span>{post.minutes} min read</span>
          {post.badge && <span className={styles.badge}>{post.badge}</span>}
        </p>
        <h2 className={styles.previewTitle}><Link href={href}>{post.title}</Link></h2>
        <p className={styles.previewDescription}>{post.description}</p>
        {showTags && post.tags.length > 0 && (
          <p className={`${styles.tags} ${styles.previewTags}`}>
            {post.tags.map((tag) => (
              <Link key={tag} href={`/blog/tag/${tagSlug(tag)}`}>{tag}</Link>
            ))}
          </p>
        )}
        <Link className={styles.previewRead} href={href}>Read the article</Link>
      </div>
    </article>
  );
}
