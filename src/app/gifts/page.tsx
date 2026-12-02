import type { Metadata } from "next";
import Link from "next/link";

import { Arrow } from "../../components/Icons";
import JsonLd from "../../components/JsonLd";
import styles from "../../components/GiftGuide.module.css";
import { getVisibleBlogPosts, tagSlug, type BlogPost } from "../../lib/blog";
import {
  GIFT_AGES,
  GIFT_BUDGETS,
  getGiftGuidePosts,
  groupPostsByGiftBand,
} from "../../lib/gifts.mjs";
import { pageMetadata } from "../../lib/page-metadata";
import { isIndexableCount } from "../../lib/record-seo.mjs";
import { displayDate } from "../../lib/reports";
import { breadcrumbJsonLd, collectionPageJsonLd } from "../../lib/structured-data";

export const revalidate = 3600;

const title = "Pokémon gift guides for parents";
const description =
  "Pokémon gift ideas for parents, organized by age and budget. Guides appear as they are published; products and prices are listed only when a guide is ready.";

export function generateMetadata(): Metadata {
  const guides = getGiftGuidePosts(getVisibleBlogPosts());
  return pageMetadata({
    title,
    description,
    path: "/gifts",
    robots: isIndexableCount(guides.length, "/gifts") ? undefined : { index: false, follow: true },
  });
}

function GuideCard({ post }: { post: BlogPost }) {
  return (
    <article className={styles.card}>
      <p className="kicker">
        {displayDate(post.date)} / {post.minutes} min read
        {post.badge && <span className={styles.badge}>{post.badge}</span>}
      </p>
      <h3>
        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
      </h3>
      <p>{post.description}</p>
      {post.tags.length > 0 && (
        <p className={styles.tags}>
          {post.tags.map((tag) => (
            <Link className="small-tag" key={tag} href={`/blog/tag/${tagSlug(tag)}`}>
              {tag}
            </Link>
          ))}
        </p>
      )}
      <Link className="text-link" href={`/blog/${post.slug}`}>
        Read the guide <Arrow />
      </Link>
    </article>
  );
}

function BandGrid({
  bands,
  emptyTitle,
}: {
  bands: { id: string; label: string; posts: BlogPost[] }[];
  emptyTitle: string;
}) {
  return (
    <div className={styles.bands}>
      {bands.map((band) => (
        <section className={styles.band} key={band.id} id={band.id} aria-labelledby={`${band.id}-title`}>
          <h3 id={`${band.id}-title`}>{band.label}</h3>
          {band.posts.length > 0 ? (
            <div className={styles.cards}>
              {band.posts.map((post: BlogPost) => (
                <GuideCard key={post.slug} post={post} />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <span className={styles.coming}>Guides coming soon</span>
              <p>{emptyTitle} for {band.label.toLowerCase()} will appear here when a guide is published.</p>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}

export default function GiftsPage() {
  const featured = getGiftGuidePosts(getVisibleBlogPosts());
  const byAge = groupPostsByGiftBand(featured, GIFT_AGES, "giftAges");
  const byBudget = groupPostsByGiftBand(featured, GIFT_BUDGETS, "giftBudgets");

  return (
    <main id="content" className={styles.page}>
      <JsonLd
        data={collectionPageJsonLd({
          name: title,
          description,
          url: "/gifts",
          items: featured.map((post: BlogPost) => ({
            name: post.title,
            url: `/blog/${post.slug}`,
            image: post.heroImage,
          })),
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Satoshi Finds", url: "/" },
          { name: "Gift guides", url: "/gifts" },
        ])}
      />

      <section className="page-intro wrap">
        <Link className="breadcrumb" href="/blog">
          ← The blog
        </Link>
        <p className="kicker">A SEASONAL GUIDE / FOR PARENTS</p>
        <h1>
          Pokémon gifts.
          <br />
          <em>By age and budget.</em>
        </h1>
        <p className="hero-deck">
          Practical gift guides for parents who want to give Pokémon well, arranged by age and budget.
          Guides appear here as they are published. We don&apos;t list products or prices on this page
          until a guide is ready.
        </p>
        <div className="actions">
          {featured.length > 0 ? (
            <a className="button primary" href="#guides">
              Browse the guides <Arrow />
            </a>
          ) : (
            <Link className="button primary" href="/blog">
              Read the blog <Arrow />
            </Link>
          )}
          <a className="text-link" href="#ages">
            By age
          </a>
          <a className="text-link" href="#budgets">
            By budget
          </a>
        </div>
      </section>

      <section className={`section wrap ${styles.section}`} id="guides" aria-labelledby="guides-title">
        <div className="section-head">
          <div>
            <p className="kicker">THE GUIDES</p>
            <h2 id="guides-title">Featured gift guides.</h2>
          </div>
          {featured.length > 0 && (
            <Link className="text-link" href="/blog/tag/gift-guide">
              Gift guide tag <Arrow />
            </Link>
          )}
        </div>
        {featured.length > 0 ? (
          <>
            <p className="result-count" role="status">
              {featured.length} {featured.length === 1 ? "guide" : "guides"}
            </p>
            <div className={styles.cards}>
              {featured.map((post: BlogPost) => (
                <GuideCard key={post.slug} post={post} />
              ))}
            </div>
          </>
        ) : (
          <div className={`empty-panel ${styles.heroEmpty}`}>
            <span className={styles.coming}>Guides coming soon</span>
            <h2>The first guides are on the way.</h2>
            <p>
              This page will collect Pokémon gift guides for parents, organized by age and budget,
              as soon as they are published. Nothing is listed here until a guide is ready — we
              don&apos;t invent products or prices.
            </p>
            <Link className="button primary" href="/blog">
              Browse the blog <Arrow />
            </Link>
          </div>
        )}
      </section>

      <section className={`section wrap ${styles.section}`} id="ages" aria-labelledby="ages-title">
        <div className="section-head">
          <div>
            <p className="kicker">BY AGE</p>
            <h2 id="ages-title">Who is it for?</h2>
          </div>
        </div>
        <BandGrid bands={byAge} emptyTitle="A guide" />
      </section>

      <section className={`section wrap ${styles.section}`} id="budgets" aria-labelledby="budgets-title">
        <div className="section-head">
          <div>
            <p className="kicker">BY BUDGET</p>
            <h2 id="budgets-title">What will you spend?</h2>
          </div>
        </div>
        <BandGrid bands={byBudget} emptyTitle="A guide" />
      </section>
    </main>
  );
}
