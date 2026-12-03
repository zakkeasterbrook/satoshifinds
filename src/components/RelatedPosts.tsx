import Link from "next/link";
import type { BlogPost } from "../lib/blog";
import { displayDate } from "../lib/reports";
import DiscoveryPostImage from "./DiscoveryPostImage";
import styles from "./RelatedPosts.module.css";

export default function RelatedPosts({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) return null;

  return (
    <section className={styles.related} aria-labelledby="related-posts-title">
      <p className={styles.eyebrow}>KEEP READING</p>
      <h2 className={styles.heading} id="related-posts-title">Related posts</h2>
      <ul className={styles.list} data-count={posts.length}>
        {posts.map((post) => (
          <li className={styles.item} key={post.slug}>
            <article className={styles.card} aria-labelledby={`related-${post.slug}-title`}>
              <DiscoveryPostImage post={post} href={`/blog/${post.slug}`} />
              <div className={styles.copy}>
                <p className={styles.meta}>
                  <time dateTime={post.date}>{displayDate(post.date)}</time>
                  <span>{post.minutes} min read</span>
                  {post.badge && <span className={styles.badge}>{post.badge}</span>}
                </p>
                <h3 className={styles.title} id={`related-${post.slug}-title`}>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p className={styles.description}>{post.description}</p>
                <Link className={styles.readLink} href={`/blog/${post.slug}`}>Read the article</Link>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
