import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "../../../../components/Icons";
import styles from "../../../../components/Blog.module.css";
import { getVisiblePostsByTag, getVisibleTags, isIndexableTag } from "../../../../lib/blog";
import { displayDate } from "../../../../lib/reports";

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return getVisibleTags().map((item) => ({ tag: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ tag: string }> }): Promise<Metadata> {
  const { tag } = await params;
  const found = getVisiblePostsByTag(tag);
  if (!found) return { title: "Tag not found" };
  return {
    title: `${found.tag} guides and articles`,
    description: `${found.posts.length} Satoshi Finds ${found.posts.length === 1 ? "article" : "articles"} on ${found.tag}: ${found.posts.slice(0, 3).map((post) => post.title.split(/[:?]/)[0]).join("; ")}.`.replace(/^(.{0,150})\s.*$/, (all, head) => (all.length > 155 ? `${head}…` : all)),
    alternates: { canonical: `/blog/tag/${found.slug}` },
    robots: isIndexableTag(found.posts.length) ? undefined : { index: false, follow: true },
  };
}

export default async function BlogTagPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  const found = getVisiblePostsByTag(tag);
  if (!found) notFound();

  return (
    <main id="content">
      <section className="page-intro wrap">
        <Link className="breadcrumb" href="/blog">← All posts</Link>
        <p className="kicker">BLOG / TAG</p>
        <h1>{found.tag}</h1>
        <p className="hero-deck">{found.posts.length} {found.posts.length === 1 ? "post" : "posts"} in this topic.</p>
      </section>
      <section className="wrap journal-section">
        <div className={styles.indexList}>
          {found.posts.map((post) => (
            <article className={styles.indexItem} key={post.slug}>
              <p className="kicker">
                {displayDate(post.date)} / {post.minutes} min read
                {post.badge && <span className={styles.badge}>{post.badge}</span>}
              </p>
              <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
              <p>{post.description}</p>
              <Link className="text-link" href={`/blog/${post.slug}`}>Read the post <Arrow /></Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
