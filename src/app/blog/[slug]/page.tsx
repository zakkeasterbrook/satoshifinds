import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlogMarkdown from "../../../components/BlogMarkdown";
import BaseSetMuseum from "../../../components/base-set/BaseSetMuseum";
import CollectorNextStep from "../../../components/CollectorNextStep";
import EmailSignup from "../../../components/EmailSignup";
import RelatedPosts from "../../../components/RelatedPosts";
import PostShare from "../../../components/PostShare";
import ShoppingPicks from "../../../components/ShoppingPicks";
import EbayListings, { type EbayListingsKind } from "../../../components/EbayListings";
import BuyOnEbay from "../../../components/BuyOnEbay";
import ShopOnEbayBar from "../../../components/ShopOnEbayBar";
import LiveOnEbay from "../../../components/LiveOnEbay";
import { deriveArticleQuery } from "../../../lib/live-auctions-core.mjs";
import { isLiveAuctionSourceConfigured } from "../../../lib/live-auctions";
import { shopLinkForGuide } from "../../../lib/shop";
import { getPostShoppingPicks } from "../../../lib/shopping-picks";
import { siteOrigin } from "../../../lib/site";
import { topicsForPost } from "../../../lib/blog-topics.mjs";
import { isGiftGuidePost } from "../../../lib/gifts.mjs";
import { Arrow } from "../../../components/Icons";
import styles from "../../../components/Blog.module.css";
import { getRelatedBlogPosts, getVisibleBlogPost, getVisibleBlogPosts, tagSlug } from "../../../lib/blog";
import { displayDate } from "../../../lib/reports";
import JsonLd from "../../../components/JsonLd";
import { articleJsonLd, breadcrumbJsonLd, faqPageJsonLd } from "../../../lib/structured-data";
import { faqFromMarkdown, searchDescription, searchTitle, tocHeadings, wordCount } from "../../../lib/blog-seo.mjs";
import imageRights from "../../../../data/image-rights.json";
import { site } from "../../../lib/site";
import { blogShareUrl, loadLedger, postShareSpec } from "../../../lib/share-card.mjs";
import { BASE_SET_SLUG, BASE_SET_REFERENCE_PATH, BASE_SET_REFERENCE_MARKDOWN_PATH, baseSetArticleExtensions, baseSetReferenceJsonLd } from "../../../lib/base-set-reference";
import { splitBuyBoxSlots } from "../../../lib/ebay-buy.mjs";
import LedgerCaption from "../../../components/LedgerCaption";

// Hero images come from the licence ledger; their credit is printed under the image, like inline images.
type HeroLedgerImage = { file: string; caption: string; kind: string; credit?: string; house?: string; lot_url?: string; src?: string };
const heroLedger = new Map((imageRights.images as HeroLedgerImage[]).flatMap((e) => {
  const rows: [string, HeroLedgerImage][] = [[e.file, e]];
  if (e.src && e.src !== e.file) rows.push([e.src, e]);
  return rows;
}));
const heroEntry = (file: string) => heroLedger.get(file);
const ebayPlacements: Record<string, EbayListingsKind> = {
  "best-binders-for-vintage-pokemon-cards": "albums",
  "best-card-sleeves-and-top-loaders-for-pokemon-cards": "protection",
};
// Every ledger image in the post body (hero first) for BlogPosting.image.
const postImages = (post: { heroImage?: string; content: string }) => {
  const files = new Set<string>(post.heroImage ? [post.heroImage] : []);
  for (const m of post.content.matchAll(/(\/images\/[^),\s]+)/g)) if (heroLedger.has(m[1])) files.add(m[1]);
  return [...files];
};

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return getVisibleBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = getVisibleBlogPost((await params).slug);
  if (!post) return { title: "Post not found" };
  const path = `/blog/${post.slug}`;
  // Social preview: the branded 1200x630 share card (src/lib/share-card.mjs), pre-rendered at build.
  const spec = postShareSpec(post, loadLedger());
  const images = "problem" in spec
    ? [{ url: "/opengraph-image", width: 1200, height: 630, alt: post.title }]
    : [{ url: blogShareUrl(post.slug, spec), width: 1200, height: 630, alt: spec.alt, type: "image/jpeg" }];
  return {
    title: { absolute: searchTitle(post) },
    description: searchDescription(post),
    authors: [{ name: post.author }],
    keywords: post.keywords,
    alternates: {
      canonical: path,
      types: {
        "application/rss+xml": "/blog/rss.xml",
        ...(post.slug === BASE_SET_SLUG ? {
          "application/json": BASE_SET_REFERENCE_PATH,
          "text/markdown": BASE_SET_REFERENCE_MARKDOWN_PATH,
        } : {}),
      },
    },
    openGraph: {
      type: "article",
      siteName: site.name,
      locale: "en_US",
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
      site: "@satoshifinds",
      creator: "@satoshifinds",
      title: post.title,
      description: post.description,
      images: images.map(({ url, alt }) => ({ url, alt })),
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getVisibleBlogPost((await params).slug);
  if (!post) notFound();
  const related = getRelatedBlogPosts(post);
  const toc = tocHeadings(post.content);
  const topics = topicsForPost(post);
  const primaryTopic = topics[0];
  const shareUrl = new URL(`/blog/${post.slug}`, siteOrigin()).href;
  const pinImage = new URL(blogShareUrl(post.slug, postShareSpec(post, loadLedger())), siteOrigin()).href;
  const faqs = faqFromMarkdown(post.content);
  // Gift guides already show product photos and shopping links beside the advice.
  const shoppingPicks = isGiftGuidePost(post) ? undefined : getPostShoppingPicks(post.slug);
  const ebayPlacement = ebayPlacements[post.slug];
  const ebayBuy = post.ebayBuy;
  const ebayBuyButtons = post.ebayBuyButtons || [];
  const showEbayBuy = ebayBuyButtons.length > 0;
  const slots = showEbayBuy ? splitBuyBoxSlots(post.content) : null;
  // Live card and sealed auctions on Pokémon articles, after the markdown.
  const isPokemon = post.category === "pokemon" || post.tags.some((tag) => /pok[eé]mon/i.test(tag));
  const liveEbay = isPokemon && isLiveAuctionSourceConfigured() && Boolean(deriveArticleQuery(post));
  // Guides named in data/shop-taxonomy.json link back to their /shop row.
  const shopLink = shopLinkForGuide(post.slug);
  const structuredData = (
    <>
      <JsonLd
        data={{ ...articleJsonLd({
          type: "BlogPosting",
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          dateModified: post.updated || post.date,
          image: postImages(post),
          url: `/blog/${post.slug}`,
          keywords: post.keywords.join(", "),
          authorName: post.author,
          wordCount: wordCount(post.content),
          articleSection: post.tags[0],
        }), ...(post.slug === BASE_SET_SLUG ? baseSetArticleExtensions(post.content) : {}) }}
      />
      {post.slug === BASE_SET_SLUG && <JsonLd data={baseSetReferenceJsonLd()} />}
      {faqs.length > 0 && <JsonLd data={faqPageJsonLd({ url: `/blog/${post.slug}`, faqs })} />}
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Satoshi Finds", url: "/" },
          { name: "Blog", url: "/blog" },
          ...(primaryTopic ? [{ name: primaryTopic.name, url: `/blog/tag/${primaryTopic.slug}` }] : []),
          { name: post.title, url: `/blog/${post.slug}` },
        ])}
      />
    </>
  );

  if (post.slug === "english-1st-edition-base-set") {
    return <>{structuredData}<BaseSetMuseum post={post} shareUrl={shareUrl} shareImage={pinImage} /><EmailSignup heading="Keep a place in the collection." tag="blog-base-set-museum" /></>;
  }

  return (
    <main id="content">
      {structuredData}
      <article className={showEbayBuy ? `article-shell ${styles.hasEbayBuy}` : "article-shell"}>
        <nav className={`breadcrumb ${styles.crumbs}`} aria-label="Breadcrumb">
          <Link href="/">Home</Link> / <Link href="/blog">Blog</Link>
          {primaryTopic && <> / <Link href={`/blog/tag/${primaryTopic.slug}`}>{primaryTopic.name}</Link></>}
        </nav>
        <header className="article-header">
          <p className="kicker">
            BLOG
            {post.badge && <span className={styles.badge}>{post.badge}</span>}
          </p>
          <h1>{post.title}</h1>
          <p className="article-deck">{post.description}</p>
          <div className="article-byline">
            <span className="x-avatar" aria-hidden="true">S</span>
            <span>
              By <b>{post.author}</b>
              <small>
                <time dateTime={post.date}>{displayDate(post.date)}</time>
                {post.updated && post.updated !== post.date ? <> · Updated <time dateTime={post.updated}>{displayDate(post.updated)}</time></> : ""}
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
          {post.heroImage && !showEbayBuy && (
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
          {post.heroImage && !showEbayBuy && heroEntry(post.heroImage) && (
            <span className={styles.heroCredit}><LedgerCaption entry={heroEntry(post.heroImage)!} /></span>
          )}
        </header>
        {showEbayBuy && slots?.disclosure ? (
          <BlogMarkdown content={slots.disclosure} affiliateUrls={post.affiliateUrls} placement={`blog-${post.slug}`} slug={post.slug} intro />
        ) : null}
        {showEbayBuy ? <BuyOnEbay buttons={ebayBuyButtons} slug={post.slug} config={ebayBuy} variant="top" /> : null}
        {showEbayBuy && post.heroImage && (
          <>
            <Image
              className={`article-cover ${styles.hero}`}
              src={post.heroImage}
              alt={post.heroAlt || post.title}
              width={1200}
              height={800}
              unoptimized
            />
            {heroEntry(post.heroImage) && (
              <span className={styles.heroCredit}><LedgerCaption entry={heroEntry(post.heroImage)!} /></span>
            )}
          </>
        )}
        <PostShare url={shareUrl} title={post.title} image={pinImage} />
        {shoppingPicks && (
          <ShoppingPicks
            ids={shoppingPicks.ids}
            placement={`blog-${post.slug}`}
            title={shoppingPicks.title}
            description={shoppingPicks.description}
          />
        )}
        {toc.length > 0 && (
          <nav className={styles.toc} aria-label="In this article">
            <p className="kicker">IN THIS ARTICLE</p>
            <ol>
              {toc.map((h) => (
                <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>
              ))}
            </ol>
          </nav>
        )}
        {showEbayBuy && slots?.mid ? (
          <BlogMarkdown content={slots.mid} affiliateUrls={post.affiliateUrls} placement={`blog-${post.slug}`} slug={post.slug} ebayBuy={ebayBuy} />
        ) : null}
        {showEbayBuy && slots?.afterTable ? <BuyOnEbay buttons={ebayBuyButtons} slug={post.slug} config={ebayBuy} variant="after-table" /> : null}
        <BlogMarkdown content={showEbayBuy ? (slots?.rest || "") : post.content} affiliateUrls={post.affiliateUrls} placement={`blog-${post.slug}`} slug={post.slug} ebayBuy={ebayBuy} />
        {ebayPlacement && <EbayListings key={post.slug} kind={ebayPlacement} placement={`blog-${post.slug}`} />}
        {liveEbay && <LiveOnEbay key={post.slug} slug={post.slug} />}
        {shopLink && <p className="shop-live-link"><Link href={shopLink.href}>Shop live listings <Arrow /></Link><span>{shopLink.label}, on eBay. Paid links.</span></p>}
        <CollectorNextStep tags={post.tags} />
        <PostShare url={shareUrl} title={post.title} image={pinImage} variant="end" />
        <footer className="article-end">
          <p>Have a source, a correction, or another piece of the story?</p>
          <Link className="text-link" href="/about#contribute">Add to the research <Arrow /></Link>
        </footer>
        <RelatedPosts posts={related} />
        {topics.length > 0 && (
          <nav className={styles.topicNav} aria-label="Topics in this article">
            <p className="kicker">MORE IN</p>
            <p className={styles.tags}>
              {topics.map((topic) => (
                <Link className="small-tag" key={topic.slug} href={`/blog/tag/${topic.slug}`}>{topic.name}</Link>
              ))}
            </p>
          </nav>
        )}
      </article>
      <EmailSignup heading="Get the next post" tag="blog" />
      {showEbayBuy ? <ShopOnEbayBar buttons={ebayBuyButtons} slug={post.slug} config={ebayBuy} /> : null}
    </main>
  );
}
