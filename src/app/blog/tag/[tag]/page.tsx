import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "../../../../components/Icons";
import JsonLd from "../../../../components/JsonLd";
import styles from "../../../../components/Blog.module.css";
import { getVisibleBlogPosts, getVisiblePostsByTag, getVisibleTags, isIndexableTag, type BlogPost } from "../../../../lib/blog";
import { getTopic, liveTopics, postsForTopic, TOPIC_INDEX_MINIMUM, TOPICS } from "../../../../lib/blog-topics.mjs";
import { displayDate } from "../../../../lib/reports";
import { breadcrumbJsonLd, collectionPageJsonLd } from "../../../../lib/structured-data";

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  const slugs = new Set([...getVisibleTags().map((item) => item.slug), ...TOPICS.map((topic) => topic.slug)]);
  return [...slugs].map((tag) => ({ tag }));
}

/** A topic hub (curated cluster) when the slug is a topic with posts, else a plain tag page. */
function resolve(slug: string) {
  const topic = getTopic(slug);
  if (topic) {
    const posts = postsForTopic(getVisibleBlogPosts(), topic.slug);
    if (posts.length) return { kind: "topic" as const, topic, posts, slug: topic.slug, indexable: posts.length >= TOPIC_INDEX_MINIMUM };
  }
  const found = getVisiblePostsByTag(slug);
  if (!found) return undefined;
  return { kind: "tag" as const, tag: found.tag, posts: found.posts, slug: found.slug, indexable: isIndexableTag(found.posts.length) };
}

function trimDescription(text: string) {
  return text.length <= 155 ? text : `${text.slice(0, 152).replace(/\s+\S*$/, "")}…`;
}

export async function generateMetadata({ params }: { params: Promise<{ tag: string }> }): Promise<Metadata> {
  const found = resolve((await params).tag);
  if (!found) return { title: "Tag not found" };
  const title = found.kind === "topic" ? found.topic.title : `${found.tag} guides and articles`;
  const description = found.kind === "topic"
    ? found.topic.description
    : trimDescription(`${found.posts.length} Satoshi Finds ${found.posts.length === 1 ? "article" : "articles"} on ${found.tag}: ${found.posts.slice(0, 3).map((post) => post.title.split(/[:?]/)[0]).join("; ")}.`);
  return {
    title,
    description,
    alternates: { canonical: `/blog/tag/${found.slug}` },
    robots: found.indexable ? undefined : { index: false, follow: true },
  };
}

function PostList({ posts }: { posts: BlogPost[] }) {
  return (
    <div className={styles.indexList}>
      {posts.map((post) => (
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
  );
}

export default async function BlogTagPage({ params }: { params: Promise<{ tag: string }> }) {
  const found = resolve((await params).tag);
  if (!found) notFound();
  const path = `/blog/tag/${found.slug}`;
  const name = found.kind === "topic" ? found.topic.name : found.tag;
  const others = found.kind === "topic" ? liveTopics(getVisibleBlogPosts()).filter((t) => t.slug !== found.slug) : [];

  return (
    <main id="content">
      <JsonLd data={breadcrumbJsonLd([
        { name: "Satoshi Finds", url: "/" },
        { name: "Blog", url: "/blog" },
        { name, url: path },
      ])} />
      {found.kind === "topic" && (
        <JsonLd data={collectionPageJsonLd({
          name: found.topic.title,
          description: found.topic.description,
          url: path,
          items: found.posts.map((post: BlogPost) => ({ name: post.title, url: `/blog/${post.slug}`, image: post.heroImage })),
        })} />
      )}
      <section className="page-intro wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link> / <Link href="/blog">Blog</Link> / <span aria-current="page">{name}</span>
        </nav>
        <p className="kicker">{found.kind === "topic" ? "BLOG / TOPIC" : "BLOG / TAG"}</p>
        <h1>{name}</h1>
        <p className="hero-deck">
          {found.kind === "topic" ? `${found.topic.intro} ` : ""}
          {found.posts.length} {found.posts.length === 1 ? "post" : "posts"} in this topic.
        </p>
      </section>
      <section className="wrap journal-section">
        <PostList posts={found.posts} />
        {others.length > 0 && (
          <nav className={styles.topicNav} aria-label="More topics">
            <p className="kicker">MORE TOPICS</p>
            <p className={styles.tags}>
              {others.map((topic) => (
                <Link className="small-tag" key={topic.slug} href={`/blog/tag/${topic.slug}`}>{topic.name} ({topic.posts.length})</Link>
              ))}
            </p>
          </nav>
        )}
      </section>
    </main>
  );
}
