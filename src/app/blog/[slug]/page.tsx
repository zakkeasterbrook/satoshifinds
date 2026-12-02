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
import { site, siteOrigin } from "../../../lib/site";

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

  const origin = siteOrigin();
  const canonical = new URL(`/blog/${post.slug}`, origin).href;
  const image = post.heroImage
    ? post.heroImage.startsWith("http")
      ? post.heroImage
      : new URL(post.heroImage, origin).href
    : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    author: { "@type": "Organization", name: post.author, url: origin },
    publisher: { "@type": "Organization", name: site.name, url: origin },
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    url: canonical,
    keywords: post.keywords.join(", "),
    image,
  };

  return (
    <main id="content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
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
        </header>
        {post.hasAffiliates && (
          <p className="affiliate-note">
            This post contains affiliate links. Satoshi Finds may earn a commission when you buy through them, at no extra cost to you.{" "}
            <Link href="/affiliate-disclosure">Affiliate disclosure</Link>.
          </p>
        )}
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
