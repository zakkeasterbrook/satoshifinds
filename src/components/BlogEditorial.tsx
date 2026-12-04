import Image from "next/image";
import Link from "next/link";

import { tagSlug, type BlogPost } from "../lib/blog";
import { displayDate } from "../lib/reports";
import { Arrow } from "./Icons";
import styles from "./BlogEditorial.module.css";

/**
 * Shared editorial pieces for the /blog index and the homepage: a featured
 * story, a market-news strip, topic tiles, and a post card grid.
 * Every card uses one "stretched" title link, so the link name is exactly the
 * visible post title and the tag chips stay separate, valid links.
 */

const MAX_CHIPS = 3;

type ImageSizes = string;

function PostMedia({
  post,
  sizes,
  priority = false,
  className,
}: {
  post: BlogPost;
  sizes: ImageSizes;
  priority?: boolean;
  className?: string;
}) {
  const label = post.tags[0] || "Satoshi Finds";
  return (
    <div className={`${styles.media} ${className || ""}`}>
      {post.heroImage ? (
        <Image
          className={/\.png$/i.test(post.heroImage) ? `${styles.mediaImage} ${styles.mediaContain}` : styles.mediaImage}
          src={post.heroImage}
          alt={post.heroAlt || ""}
          fill
          sizes={sizes}
          priority={priority}
        />
      ) : (
        <div className={styles.fallback} aria-hidden="true">
          <span className={styles.fallbackSeal}>s.</span>
          <span className={styles.fallbackLabel}>{label}</span>
        </div>
      )}
    </div>
  );
}

function PostMeta({ post }: { post: BlogPost }) {
  return (
    <p className={styles.meta}>
      <time dateTime={post.date}>{displayDate(post.date)}</time>
      <span aria-hidden="true"> · </span>
      <span>{post.minutes} min read</span>
      {post.badge && <span className={styles.badge}>{post.badge}</span>}
    </p>
  );
}

function TagChips({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <ul className={styles.chips} aria-label="Tags">
      {tags.slice(0, MAX_CHIPS).map((tag) => (
        <li key={tag}>
          <Link className={styles.chip} href={`/blog/tag/${tagSlug(tag)}`}>
            {tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function FeaturedStory({
  post,
  eyebrow = "Featured story",
  priority = true,
}: {
  post: BlogPost;
  eyebrow?: string;
  /** Set false on the homepage, where the archive hero already has the LCP image. */
  priority?: boolean;
}) {
  return (
    <section className={`${styles.featured} wrap`} aria-labelledby="featured-story-title">
      <article className={styles.featuredCard}>
        <PostMedia
          post={post}
          priority={priority}
          className={styles.featuredMedia}
          sizes="(max-width: 900px) calc(100vw - 40px), 640px"
        />
        <div className={styles.featuredBody}>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h2 id="featured-story-title" className={styles.featuredTitle}>
            <Link className={styles.stretch} href={`/blog/${post.slug}`} prefetch={false}>{post.title}</Link>
          </h2>
          <PostMeta post={post} />
          <p className={styles.featuredDeck}>{post.description}</p>
          <TagChips tags={post.tags} />
          <span className={styles.cta} aria-hidden="true">
            Read the story <Arrow />
          </span>
        </div>
      </article>
    </section>
  );
}

export function NewsStrip({
  posts,
  headingId = "market-news-title",
  allHref = "/blog/tag/market-news",
}: {
  posts: BlogPost[];
  headingId?: string;
  allHref?: string;
}) {
  if (posts.length === 0) return null;
  return (
    <section className={styles.news} aria-labelledby={headingId}>
      <div className={`${styles.newsInner} wrap`}>
        <div className={styles.newsHead}>
          <div>
            <p className={styles.eyebrowLight}>Market news</p>
            <h2 id={headingId} className={styles.newsTitle}>Latest market news</h2>
          </div>
          <Link className={styles.newsAll} href={allHref}>
            All market news <Arrow />
          </Link>
        </div>
        <ol className={styles.newsList}>
          {posts.map((post, index) => (
            <li key={post.slug} className={styles.newsItem}>
              <span className={styles.newsNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <p className={styles.newsMeta}>
                <time dateTime={post.date}>{displayDate(post.date)}</time>
                <span aria-hidden="true"> · </span>
                <span>{post.minutes} min read</span>
                {post.badge && <span className={styles.badgeLight}>{post.badge}</span>}
              </p>
              <h3 className={styles.newsItemTitle}>
                <Link className={styles.stretch} href={`/blog/${post.slug}`} prefetch={false}>{post.title}</Link>
              </h3>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export type TopicTile = { href: string; title: string; blurb: string };

export function CategoryTiles({
  tiles,
  heading = "Browse by topic",
  headingId = "topic-tiles-title",
}: {
  tiles: TopicTile[];
  heading?: string;
  headingId?: string;
}) {
  if (tiles.length === 0) return null;
  return (
    <section className={`${styles.topics} wrap`} aria-labelledby={headingId}>
      <p className={styles.eyebrow}>Topics</p>
      <h2 id={headingId} className={styles.sectionTitle}>{heading}</h2>
      <ul className={styles.tileGrid}>
        {tiles.map((tile) => (
          <li key={tile.href}>
            <Link className={styles.tile} href={tile.href}>
              <span className={styles.tileTitle}>{tile.title}</span>
              <span className={styles.tileBlurb}>{tile.blurb}</span>
              <span className={styles.tileArrow} aria-hidden="true"><Arrow /></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PostGrid({
  posts,
  heading,
  headingId,
  eyebrow = "The blog",
  children,
}: {
  posts: BlogPost[];
  heading: string;
  headingId: string;
  eyebrow?: string;
  children?: React.ReactNode;
}) {
  if (posts.length === 0) return null;
  return (
    <section className={`${styles.gridSection} wrap`} aria-labelledby={headingId}>
      <div className={styles.gridHead}>
        <div>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h2 id={headingId} className={styles.sectionTitle}>{heading}</h2>
        </div>
        {children}
      </div>
      <ul className={styles.grid}>
        {posts.map((post) => (
          <li key={post.slug}>
            <article className={styles.card}>
              <PostMedia
                post={post}
                sizes="(max-width: 640px) calc(100vw - 40px), (max-width: 1000px) calc(50vw - 40px), 400px"
              />
              <div className={styles.cardBody}>
                <PostMeta post={post} />
                <h3 className={styles.cardTitle}>
                  <Link className={styles.stretch} href={`/blog/${post.slug}`} prefetch={false}>{post.title}</Link>
                </h3>
                <p className={styles.cardDeck}>{post.description}</p>
                <TagChips tags={post.tags} />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
