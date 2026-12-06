import Link from "next/link";

import { getPriceGuides } from "../lib/price-guides.mjs";
import { getSetGuides } from "../lib/set-guides";
import type { BlogPost } from "../lib/blog";
import styles from "./PriceGuideLinks.module.css";

/**
 * Server-rendered <a href> list of price guides. `featured` newest guides show
 * first; the rest sit in an open-by-default list so every guide is linked in the
 * HTML and visible without a click.
 */
export default function PriceGuideLinks({ posts, id, heading = "Price guides", featured = 12 }: { posts: BlogPost[]; id: string; heading?: string; featured?: number }) {
  const guides: BlogPost[] = getPriceGuides(posts);
  const sets = getSetGuides();
  if (guides.length === 0 && sets.length === 0) return null;
  const top = guides.slice(0, featured);
  const rest = guides.slice(featured);

  return (
    <section className={styles.section} aria-labelledby={id}>
      <div className={styles.inner}>
        <p className={styles.eyebrow}>PRICE GUIDES</p>
        <h2 id={id}>{heading}</h2>
        <p className={styles.deck}>{guides.length} guides with dated sold prices by grade. Each one shows its source and the day the prices were read.</p>
        {sets.length > 0 && (
          <p className={styles.sets}>
            <Link href="/sets">Pokémon set guides</Link>
            {" — "}
            {sets.slice(0, 6).map((set, index) => (
              <span key={set.slug}>
                {index ? " · " : null}
                <Link href={`/sets/${encodeURIComponent(set.slug)}`}>{set.name}</Link>
              </span>
            ))}
            {sets.length > 6 ? " and more" : null}
            . Dated ETB, chase-card and checklist prices for Scarlet & Violet sets, including 151 and Prismatic Evolutions.
          </p>
        )}
        <ul className={styles.list}>
          {top.map((post) => (
            <li key={post.slug}><Link href={`/blog/${post.slug}`}>{post.title}</Link></li>
          ))}
        </ul>
        {rest.length > 0 && (
          <>
            <h3 className={styles.more}>More price guides</h3>
            <ul className={styles.list}>
              {rest.map((post) => (
                <li key={post.slug}><Link href={`/blog/${post.slug}`}>{post.title}</Link></li>
              ))}
            </ul>
          </>
        )}
        <p className={styles.all}><Link href="/blog/tag/price-guide">Browse the price guide tag</Link></p>
      </div>
    </section>
  );
}
