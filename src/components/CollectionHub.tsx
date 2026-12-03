import Link from "next/link";
import Image from "next/image";

import { Arrow } from "./Icons";
import ReportCards from "./ReportCards";
import JsonLd from "./JsonLd";
import DiscoveryPostImage from "./DiscoveryPostImage";
import { site } from "../lib/site";
import {
  EXISTING_ARCHIVES,
  HUBS,
  HUB_CARD_PREVIEW_LIMIT,
  getHubContent,
  hubItemCount,
  type CollectionCategory,
  type HubCard,
  type HubContent,
} from "../lib/categories";
import { displayDate, type ReportMeta } from "../lib/reports";
import { breadcrumbJsonLd, collectionPageJsonLd } from "../lib/structured-data";
import { projectAssetUrl } from "../lib/projects";
import styles from "./CollectionHub.module.css";

export type ArchiveFeature = {
  href: string;
  title: string;
  label: string;
  description: string;
  meta: string;
  image: string;
  alt: string;
  width: number;
  height: number;
};

function researchAsReports(content: HubContent): ReportMeta[] {
  return content.research.map((project) => ({
    slug: project.slug,
    href: `/research/${project.slug}`,
    title: project.title,
    excerpt: project.excerpt,
    date: project.updated || project.date,
    category: project.category,
    topics: project.topics,
    kind: project.kind,
    minutes: Math.max(1, Math.ceil(project.content.split(/\s+/).length / 220)),
    image: project.cover ? projectAssetUrl(project.slug, project.cover) : undefined,
    imageAlt: project.coverAlt,
    affiliate: project.affiliate,
    objects: [],
    scans: [],
    visuals: [],
    sources: [],
  }));
}

function jsonLdItems(features: ArchiveFeature[], content: HubContent, previewCards: HubCard[]) {
  return [
    ...features.map((feature) => ({ name: feature.title, url: feature.href, image: feature.image })),
    ...content.research.map((project) => ({
      name: project.title,
      url: `/research/${project.slug}`,
      image: project.cover ? projectAssetUrl(project.slug, project.cover) : undefined,
    })),
    ...content.stories.map((story) => ({ name: story.title, url: `/stories/${story.slug}`, image: story.image })),
    ...content.posts.map((post) => ({ name: post.title, url: `/blog/${post.slug}`, image: post.heroImage })),
    ...previewCards.map((card) => ({ name: card.title, url: card.href, image: card.image })),
  ];
}

export default function CollectionHub({
  category,
  features = [],
}: {
  category: CollectionCategory;
  features?: ArchiveFeature[];
}) {
  const hub = HUBS[category];
  const content = getHubContent(category);
  const published = features.length > 0 || hubItemCount(content) > 0;
  const previewCards = content.cards.slice(0, HUB_CARD_PREVIEW_LIMIT);
  const remainingCards = content.cards.length - previewCards.length;
  const firstSection = features.length
    ? "archives"
    : content.research.length
      ? "research"
      : content.stories.length
        ? "stories"
        : content.cards.length
          ? "cards"
          : content.posts.length
            ? "blog"
            : "coming";

  const archiveLinks = EXISTING_ARCHIVES.filter((item) => item.href !== hub.path);

  return (
    <main id="content" className={styles.hub}>
      <JsonLd
        data={collectionPageJsonLd({
          name: hub.metaTitle,
          description: hub.metaDescription,
          url: hub.path,
          items: jsonLdItems(features, content, previewCards),
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Satoshi Finds", url: "/" },
          { name: hub.name, url: hub.path },
        ])}
      />
      <section className="page-intro wrap">
        <Link className="breadcrumb" href="/">← Satoshi Finds</Link>
        <p className="kicker">{hub.name.toUpperCase()} / THE RESEARCH COLLECTIONS</p>
        <h1>{hub.name}.<br /><em>{hub.subtitle}</em></h1>
        <p className="hero-deck">{hub.description}</p>
        <div className="actions">
          {published ? (
            <a className="button primary" href={`#${firstSection}`}>
              {features.length ? "Explore the archives" : "Explore the coverage"} <Arrow />
            </a>
          ) : (
            <a className="button primary" href="#coming">Coverage coming soon <Arrow /></a>
          )}
          <Link className="text-link" href="/collections">All research <Arrow /></Link>
        </div>
      </section>

      {features.length > 0 && (
        <section id="archives" className={`section wrap ${styles.archives}`}>
          <div className="section-head">
            <div>
              <p className="kicker">CHOOSE A COLLECTION</p>
              <h2>A different way into the story.</h2>
            </div>
          </div>
          <div className={styles.grid}>
            {features.map((feature) => (
              <Link href={feature.href} key={feature.href} className={styles.card}>
                <div className={styles.image}>
                  <Image src={feature.image} width={feature.width} height={feature.height} alt={feature.alt} sizes="(max-width: 580px) 100vw, (max-width: 950px) 45vw, 30vw" />
                </div>
                <div className={styles.copy}>
                  <span className="kicker">{feature.label}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                  <span className={styles.meta}>{feature.meta}</span>
                  <span className="text-link">Open the collection <Arrow /></span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {content.research.length > 0 && (
        <section id="research" className="section wrap">
          <div className="section-head">
            <div>
              <p className="kicker">RESEARCH PROJECTS</p>
              <h2>Longer investigations.</h2>
            </div>
          </div>
          <ReportCards reports={researchAsReports(content)} />
        </section>
      )}

      {content.stories.length > 0 && (
        <section id="stories" className="section wrap">
          <div className="section-head">
            <div>
              <p className="kicker">FROM THE RESEARCH DESK</p>
              <h2>Stories &amp; documented finds.</h2>
            </div>
          </div>
          <ReportCards reports={content.stories} />
        </section>
      )}

      {previewCards.length > 0 && (
        <section id="cards" className="section wrap">
          <div className="section-head">
            <div>
              <p className="kicker">CARDS &amp; OBJECTS</p>
              <h2>In this collection.</h2>
              <p className={styles.count}>
                {content.cards.length === 1 ? "1 documented card." : `${content.cards.length} documented cards.`}
                {remainingCards > 0 && ` Showing ${previewCards.length}.`}
              </p>
            </div>
          </div>
          <div className={styles.cardList}>
            {previewCards.map((card) => (
              <Link href={card.href} key={card.id} className={styles.cardItem}>
                {card.image ? (
                  <span className={styles.cardThumb}>
                    <Image src={card.image} alt="" width={200} height={280} sizes="80px" />
                  </span>
                ) : (
                  <span className={styles.cardThumb} aria-hidden="true" />
                )}
                <span>
                  <span className={styles.cardCollection}>{card.collection}</span>
                  <strong>{card.title}</strong>
                  <span className={styles.meta}>{card.subtitle}</span>
                </span>
              </Link>
            ))}
          </div>
          {remainingCards > 0 && category === "pokemon" && (
            <p className={styles.more}>
              See the rest in the <Link href="/pikachu">Pikachu archive</Link>, the <Link href="/carddass">Carddass catalog</Link>, or the <Link href="/research/1998-kfc-pokemon">1998 KFC set</Link>.
            </p>
          )}
        </section>
      )}

      {content.posts.length > 0 && (
        <section id="blog" className="section wrap">
          <div className="section-head">
            <div>
              <p className="kicker">FROM THE BLOG</p>
              <h2>Guides and notes.</h2>
            </div>
          </div>
          <div className={styles.postList}>
            {content.posts.map((post) => (
              <article className={styles.postItem} key={post.slug}>
                <DiscoveryPostImage
                  post={post}
                  href={`/blog/${post.slug}`}
                  sizes="(max-width: 580px) calc(100vw - 40px), (max-width: 950px) 45vw, 390px"
                />
                <div className={styles.postCopy}>
                  <p className="kicker">{displayDate(post.date)} / {post.minutes} min read</p>
                  <h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3>
                  <p>{post.description}</p>
                  <Link className="text-link" href={`/blog/${post.slug}`}>Read the post <Arrow /></Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {!published && (
        <section id="coming" className={`wrap ${styles.coming}`}>
          <div>
            <span className={styles.badge}>COVERAGE COMING SOON</span>
            <h2>The next chapter<br /><em>has a place.</em></h2>
            <p>{hub.upcoming}</p>
            <p>In the meantime, these archives are live:</p>
            <ul className={styles.archiveLinks}>
              {archiveLinks.map((item) => (
                <li key={item.href}><Link href={item.href}>{item.title}</Link></li>
              ))}
            </ul>
            <a className="text-link" href={site.x} target="_blank" rel="noopener noreferrer">
              Follow @satoshifinds for updates <Arrow diagonal />
            </a>
          </div>
          <span className={styles.seal} aria-hidden="true">s.</span>
        </section>
      )}

      <section className={`wrap ${styles.contribute}`}>
        <div>
          <p className="kicker">HAVE A PIECE OF THE STORY?</p>
          <h2>A source worth sharing.</h2>
          <p>Original packaging, an unusual specimen, a clearer scan, or a detail that deserves another look. Help the record grow.</p>
        </div>
        <Link className="button outline" href="/about#contribute">Contribute to the research <Arrow /></Link>
      </section>
    </main>
  );
}
