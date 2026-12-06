import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "../../components/Icons";
import BlogPostPreview from "../../components/BlogPostPreview";
import styles from "../../components/Blog.module.css";
import { getVisibleBlogPosts, getVisibleTags } from "../../lib/blog";
import PriceGuideLinks from "../../components/PriceGuideLinks";
import JsonLd from "../../components/JsonLd";
import { pageMetadata } from "../../lib/page-metadata";
import { isIndexableCount } from "../../lib/record-seo.mjs";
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
        <nav className={styles.browseLinks} aria-label="Help with your next purchase">
          <span>Looking for a gift?</span>
          <Link href="/blog/pokemon-gifts-for-kids-2026">Pokémon gifts for kids</Link>
          <Link href="/blog/pokemon-gifts-for-adult-collectors">Gifts for adult collectors</Link>
          <Link href="/gifts">Compare gift options</Link>
          <Link href="/buying-guides">Browse buying guides</Link>
          <Link href="/tools/buying-cost">Work out the full cost</Link>
        </nav>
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
        <div className={styles.metaRow}>
          <a className={styles.rss} href="/blog/rss.xml">RSS feed</a>
          {tags.length > 0 && (
            <details className={styles.tagBrowser}>
              <summary>All tags</summary>
              <div className={styles.tags}>
                {tags.map((item) => (
                  <Link key={item.slug} href={`/blog/tag/${item.slug}`}>{item.tag}</Link>
                ))}
              </div>
            </details>
          )}
        </div>
      </section>
      <PriceGuideLinks posts={posts} id="blog-price-guides" heading="Price guides" featured={12} />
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
              {posts.map((post) => <BlogPostPreview key={post.slug} post={post} showTags />)}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
