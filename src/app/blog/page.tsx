import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "../../components/Icons";
import styles from "../../components/Blog.module.css";
import { getVisibleBlogPosts, getVisibleTags, tagSlug } from "../../lib/blog";
import JsonLd from "../../components/JsonLd";
import { pageMetadata } from "../../lib/page-metadata";
import { isIndexableCount } from "../../lib/record-seo.mjs";
import { displayDate } from "../../lib/reports";
import { breadcrumbJsonLd } from "../../lib/structured-data";
import { liveTopics } from "../../lib/blog-topics.mjs";

export const revalidate = 3600;

export function generateMetadata(): Metadata {
  const posts = getVisibleBlogPosts();
  return pageMetadata({
    title: "Pokémon Card Collecting Guides & Market News",
    description: "Guides to vintage and Japanese Pokémon cards, grading, storage and supplies, plus auction results and release news, with every figure sourced.",
    path: "/blog",
    robots: isIndexableCount(posts.length) ? undefined : { index: false, follow: true },
    alternates: { types: { "application/rss+xml": "/blog/rss.xml" } },
  });
}

export default function BlogIndexPage() {
  const posts = getVisibleBlogPosts();
  const tags = getVisibleTags();
  const topics = liveTopics(posts);

  return (
    <main id="content">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Satoshi Finds", url: "/" },
          { name: "Blog", url: "/blog" },
        ])}
      />
      <section className="page-intro wrap">
        <p className="kicker">GUIDES / NOTES / THE HOBBY</p>
        <h1>The blog.</h1>
        <p className="hero-deck">Practical collecting guides and research notes, published as they are ready. Follow the evidence, compare the details, and make informed decisions about the cards you collect.</p>
        <p className={styles.metaRow}>
          <a className={styles.rss} href="/blog/rss.xml">RSS feed</a>
          {tags.length > 0 && (
            <span className={styles.tags}>
              {tags.map((item) => (
                <Link className="small-tag" key={item.slug} href={`/blog/tag/${item.slug}`}>
                  {item.tag}
                </Link>
              ))}
            </span>
          )}
        </p>
        {topics.length > 0 && (
          <nav aria-label="Browse by topic">
            <div className={styles.topicGrid}>
              {topics.map((topic) => (
                <Link className={styles.topicCard} key={topic.slug} href={`/blog/tag/${topic.slug}`}>
                  <strong>{topic.name}</strong>
                  <span>{topic.posts.length} guides</span>
                </Link>
              ))}
            </div>
          </nav>
        )}
      </section>
      <section className="wrap journal-section">
        {posts.length === 0 ? (
          <div className="empty-panel">
            <h2>New posts are on the way.</h2>
            <p>Nothing is public on the blog yet. Check back soon, or browse the research reports in the meantime.</p>
            <Link className="button primary" href="/stories">Read the reports <Arrow /></Link>
          </div>
        ) : (
          <>
            <p className="result-count" role="status">{posts.length} {posts.length === 1 ? "post" : "posts"}</p>
            <div className={styles.indexList}>
              {posts.map((post) => (
                <article className={styles.indexItem} key={post.slug}>
                  <p className="kicker">
                    {displayDate(post.date)} / {post.minutes} min read
                    {post.badge && <span className={styles.badge}>{post.badge}</span>}
                  </p>
                  <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
                  <p>{post.description}</p>
                  {post.tags.length > 0 && (
                    <p className={styles.tags}>
                      {post.tags.map((tag) => (
                        <Link className="small-tag" key={tag} href={`/blog/tag/${tagSlug(tag)}`}>{tag}</Link>
                      ))}
                    </p>
                  )}
                  <Link className="text-link" href={`/blog/${post.slug}`}>Read the post <Arrow /></Link>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
