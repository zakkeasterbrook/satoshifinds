import Link from "next/link";
import type { BlogPost } from "../lib/blog";
import { displayDate } from "../lib/reports";
import styles from "./Blog.module.css";

export default function RelatedPosts({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) return null;

  return (
    <section className={styles.related} aria-labelledby="related-posts-title">
      <p className="kicker">KEEP READING</p>
      <h2 id="related-posts-title">Related posts</h2>
      <ul className={styles.relatedList}>
        {posts.map((post) => (
          <li key={post.slug}>
            <p className="kicker">
              {displayDate(post.date)} / {post.minutes} min read
              {post.badge && <span className={styles.badge}>{post.badge}</span>}
            </p>
            <h3>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h3>
            <p>{post.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
