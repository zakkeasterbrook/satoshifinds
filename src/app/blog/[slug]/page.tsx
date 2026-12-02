import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlogMarkdown from "../../../components/BlogMarkdown";
import EmailSignup from "../../../components/EmailSignup";
import RelatedPosts from "../../../components/RelatedPosts";
import { Arrow } from "../../../components/Icons";
import styles from "../../../components/Blog.module.css";
import { getRelatedBlogPosts, getVisibleBlogPost, getVisibleBlogPosts, tagSlug } from "../../../lib/blog";
import { displayDate } from "../../../lib/reports";
import JsonLd from "../../../components/JsonLd";
import { articleJsonLd, breadcrumbJsonLd } from "../../../lib/structured-data";
import imageRights from "../../../../data/image-rights.json";

// Hero images come from the licence ledger; their credit is printed under the image, like inline images.
const heroLedger = new Map((imageRights.images as { file: string; caption: string }[]).map((e) => [e.file, e.caption]));
const heroCredit = (file: string) => heroLedger.get(file) || "";

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return getVisibleBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = getVisibleBlogPost((await params).slug);
  if (!post) return { title: "Post not found" };
  const path = `/blog/${post.slug}`;
  const images = post.heroImage
    ? [{ url: post.heroImage, alt: post.heroAlt || post.title }]
    : undefined;
  return {
    title: post.title,
    description: post.description,
    authors: [{ name: post.author }],
    keywords: post.keywords,
    alternates: {
      canonical: path,
      types: { "application/rss+xml": "/blog/rss.xml" },
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: path,
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      authors: [post.author],
      tags: post.tags,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: post.heroImage ? [post.heroImage] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getVisibleBlogPost((await params).slug);
  if (!post) notFound();
  const related = getRelatedBlogPosts(post);

  return (
    <main id="content">
      <JsonLd
        data={articleJsonLd({
          type: "BlogPosting",
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          dateModified: post.updated || post.date,
          image: post.heroImage,
          url: `/blog/${post.slug}`,
          keywords: post.keywords.join(", "),
          authorName: post.author,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Satoshi Finds", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: post.title, url: `/blog/${post.slug}` },
        ])}
      />
      <article className="article-shell">
        <Link className="breadcrumb" href="/blog">← All posts</Link>
        <header className="article-header">
          <p className="kicker">
            BLOG
            {post.badge && <span className={styles.badge}>{post.badge}</span>}
          </p>
          <h1>{post.title}</h1>
          <p className="article-deck">{post.description}</p>
          <div className="article-byline">
            <span className="x-avatar">s.</span>
            <span>
              By <b>{post.author}</b>
              <small>
                {displayDate(post.date)}
                {post.updated && post.updated !== post.date ? ` · Updated ${displayDate(post.updated)}` : ""}
                {` · ${post.minutes} min read`}
              </small>
            </span>
          </div>
          {post.tags.length > 0 && (
            <p className={styles.tags}>
              {post.tags.map((tag) => (
                <Link className="small-tag" key={tag} href={`/blog/tag/${tagSlug(tag)}`}>{tag}</Link>
              ))}
            </p>
          )}
          {post.heroImage && (
            <Image
              className={`article-cover ${styles.hero}`}
              src={post.heroImage}
              alt={post.heroAlt || post.title}
              width={1200}
              height={800}
              unoptimized
              priority
            />
          )}
          {post.heroImage && heroCredit(post.heroImage) && (
            <span className={styles.heroCredit}>{heroCredit(post.heroImage)}</span>
          )}
        </header>
        <BlogMarkdown content={post.content} affiliateUrls={post.affiliateUrls} />
        <footer className="article-end">
          <p>Have a source, a correction, or another piece of the story?</p>
          <Link className="text-link" href="/about#contribute">Add to the research <Arrow /></Link>
        </footer>
        <RelatedPosts posts={related} />
      </article>
      <EmailSignup heading="Get the next post" tag="blog" />
    </main>
  );
}
