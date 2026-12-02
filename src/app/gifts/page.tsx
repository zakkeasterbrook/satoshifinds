import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import JsonLd from "../../components/JsonLd";
import ShoppingPicks from "../../components/ShoppingPicks";
import styles from "../../components/GiftGuide.module.css";
import { getVisibleBlogPosts, type BlogPost } from "../../lib/blog";
import { getGiftGuidePosts } from "../../lib/gifts.mjs";
import { pageMetadata } from "../../lib/page-metadata";
import { isIndexableCount } from "../../lib/record-seo.mjs";
import { displayDate } from "../../lib/reports";
import { breadcrumbJsonLd, collectionPageJsonLd } from "../../lib/structured-data";
import imageRights from "../../../data/image-rights.json";

export const revalidate = 3600;

const title = "Pokémon gift guides for parents";
const description =
  "Pokémon gift ideas for parents, organized by age and budget. Guides appear as they are published; products and prices are listed only when a guide is ready.";

const imageCredits = new Map(imageRights.images.map((image) => [image.file, image]));
const parentGuideSlug = "pokemon-gifts-for-kids-2026";
const timingGuideSlug = "last-minute-pokemon-gifts-2026";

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
  const image = post.heroImage ? imageCredits.get(post.heroImage) : undefined;
  return (
    <article className={styles.card}>
      {image && (
        <figure className={styles.figure}>
          <Image className={styles.cover} src={image.file} alt={post.heroAlt || image.title} width={960} height={600} unoptimized />
          <figcaption className={styles.credit}>
            {image.source_url ? <a href={image.source_url} target="_blank" rel="noopener noreferrer">{image.title}</a> : image.title}
            {" by "}
            {image.author_url ? <a href={image.author_url} target="_blank" rel="noopener noreferrer">{image.author}</a> : image.author}
            {" · "}
            {image.license_url ? <a href={image.license_url} target="_blank" rel="noopener noreferrer">{image.license}</a> : image.license}
            . Cropped for layout.
          </figcaption>
        </figure>
      )}
      <div className={styles.cardBody}>
        <p className={styles.date}>
          <time dateTime={post.date}>{displayDate(post.date)}</time> · {post.minutes} min read
          {post.badge && <span className={styles.badge}>{post.badge}</span>}
        </p>
        <h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3>
        <p>{post.description}</p>
        <Link className={styles.guideLink} href={`/blog/${post.slug}`}>Read the full guide</Link>
      </div>
    </article>
  );
}

export default function GiftsPage() {
  const posts = getVisibleBlogPosts();
  const guides = getGiftGuidePosts(posts);
  const featured = guides.slice(0, 2);
  const moreGuides = guides.slice(2);
  const visibleSlugs = new Set(posts.map((post) => post.slug));
  const guideLink = (slug: string, section = "", fallback = "/buying-guides") =>
    visibleSlugs.has(slug) ? `/blog/${slug}${section ? `#${section}` : ""}` : fallback;

  return (
    <main id="content" className={styles.page}>
      <JsonLd data={collectionPageJsonLd({
        name: title,
        description,
        url: "/gifts",
        items: guides.map((post: BlogPost) => ({ name: post.title, url: `/blog/${post.slug}`, image: post.heroImage })),
      })} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Satoshi Finds", url: "/" }, { name: "Gift guides", url: "/gifts" }])} />

      <section className={`page-intro wrap ${styles.intro}`}>
        <Link className="breadcrumb" href="/blog">The blog</Link>
        <p className="kicker">THOUGHTFUL GIFTS / FOR POKÉMON FANS</p>
        <h1>Pokémon gifts.<br /><em>For their kind of fun.</em></h1>
        <p className="hero-deck">
          Learning the game, opening a new set, or looking after a favourite card?
          Start with what they enjoy, then find a gift that fits.
        </p>
        <div className={styles.quickLinks}>
          <a className="button primary" href="#choose">Find a starting point</a>
          <a href="#ages">By age</a>
          <a href="#budgets">By budget</a>
          <a href="#guides">Read the guides</a>
        </div>
      </section>

      <section className={`wrap ${styles.section}`} id="choose" aria-labelledby="choose-title">
        <div className={styles.sectionHead}>
          <p className="kicker">START WITH THEM</p>
          <h2 id="choose-title">What do they enjoy?</h2>
        </div>
        <div className={styles.intentGrid}>
          <article className={styles.intentCard}>
            <p className={styles.eyebrow}>A FIRST GAME</p>
            <h3>Learn to play.</h3>
            <p>A ready-to-play set gives a new player cards, rules and a shared activity.</p>
            <Link className={styles.intentLink} href={guideLink(parentGuideSlug, "gifts-by-age")}>Find a beginner-friendly gift</Link>
          </article>
          <article className={styles.intentCard}>
            <p className={styles.eyebrow}>THE SURPRISE INSIDE</p>
            <h3>Open some packs.</h3>
            <p>Compare tins, small collections and larger boxes by what is actually included.</p>
            <Link className={styles.intentLink} href={guideLink(parentGuideSlug, "sealed-product-or-single-cards")}>Choose a sealed gift</Link>
          </article>
          <article className={styles.intentCard}>
            <p className={styles.eyebrow}>A GROWING COLLECTION</p>
            <h3>Keep cards safe.</h3>
            <p>A well-chosen binder, sleeve or holder can be useful long after the wrapping is gone.</p>
            <Link className={styles.intentLink} href="/buying-guides#protect">Compare storage and protection</Link>
          </article>
        </div>
        {visibleSlugs.has(timingGuideSlug) && (
          <aside className={styles.timing}>
            <p><strong>Shopping for a date?</strong> Check delivery, pickup and gifts that can arrive later.</p>
            <Link href={guideLink(timingGuideSlug, "last-minute-checklist")}>See the last-minute checklist</Link>
          </aside>
        )}
      </section>

      <div className={`wrap ${styles.picks}`}>
        <ShoppingPicks
          ids={["battle-academy", "anniversary-binder", "eclipse-binder"]}
          placement="gift-hub"
          title="A few useful places to start"
          description="A first game, a collection to open, or a home for their cards. Choose the one that matches what they already enjoy."
        />
      </div>

      <section className={`wrap ${styles.section}`} id="guides" aria-labelledby="guides-title">
        <div className={styles.sectionHead}>
          <p className="kicker">THE FULL PICTURE</p>
          <h2 id="guides-title">A little context makes a better gift.</h2>
          <p>What is in the box, who it suits, and what to check before you order.</p>
        </div>
        {featured.length > 0 ? (
          <div className={styles.cards}>
            {featured.map((post: BlogPost) => <GuideCard key={post.slug} post={post} />)}
          </div>
        ) : (
          <div className={styles.empty}>
            <p>Explore our collecting stories and buying guides for ideas.</p>
            <Link className={styles.guideLink} href="/buying-guides">Browse buying guides</Link>
          </div>
        )}
        {moreGuides.length > 0 && (
          <nav className={styles.moreGuides} aria-label="More gift guides">
            <h3>More gift guides</h3>
            <ul>{moreGuides.map((post: BlogPost) => <li key={post.slug}><Link href={`/blog/${post.slug}`}>{post.title}</Link></li>)}</ul>
          </nav>
        )}
      </section>

      <div className={`wrap ${styles.adviceGrid}`}>
        <section className={styles.advice} id="ages" aria-labelledby="ages-title">
          <p className="kicker">BY AGE</p>
          <h2 id="ages-title">Start with experience.</h2>
          <p>Age is a useful clue. Knowing how they like to play or collect is even better.</p>
          <dl className={styles.adviceList}>
            <div><dt>New players, about 6 and up</dt><dd>Look for a game with clear rules and everything needed to start. Check the age rating on the box.</dd></div>
            <div><dt>Tweens who enjoy collecting</dt><dd>A small sealed collection or a binder can suit someone who likes opening, sorting and trading.</dd></div>
            <div><dt>Teens and experienced collectors</dt><dd>Ask which set, deck or storage format they use. A specific request is a helpful shortcut.</dd></div>
          </dl>
          <Link className={styles.guideLink} href={guideLink(parentGuideSlug, "gifts-by-age")}>Read the age-by-age advice</Link>
        </section>
        <section className={styles.advice} id="budgets" aria-labelledby="budgets-title">
          <p className="kicker">BY BUDGET</p>
          <h2 id="budgets-title">Choose a limit first.</h2>
          <p>Compare the delivered total and the contents. Prices vary between listings and editions.</p>
          <dl className={styles.adviceList}>
            <div><dt>A small extra</dt><dd>Start with sleeves, a few holders or another useful accessory. Check dimensions and pack counts.</dd></div>
            <div><dt>One complete present</dt><dd>Compare a starter game, a binder or a sealed collection by how the recipient will use it.</dd></div>
            <div><dt>A larger budget</dt><dd>Confirm the exact product they want before paying a premium for a new release or a larger box.</dd></div>
          </dl>
          <Link className={styles.guideLink} href={guideLink(parentGuideSlug, "gifts-by-budget-prices-as-of-december-2-2026")}>Read the dated budget comparison</Link>
        </section>
      </div>

      <section className={`wrap ${styles.section} ${styles.accessorySection}`} aria-labelledby="accessories-title">
        <div className={styles.sectionHead}>
          <p className="kicker">A USEFUL FINISHING TOUCH</p>
          <h2 id="accessories-title">Give their favourite cards a home.</h2>
        </div>
        <div className={styles.accessories}>
          <Link className={styles.accessory} href={guideLink("best-binders-for-vintage-pokemon-cards", "binders")}>
            <h3>Binders</h3><p>Compare pockets, capacity and closure.</p><span>Read the binder guide</span>
          </Link>
          <Link className={styles.accessory} href={guideLink("best-card-sleeves-and-top-loaders-for-pokemon-cards", "what-we-would-buy")}>
            <h3>Sleeves and holders</h3><p>Match the layers to the card and how it is stored.</p><span>Find the right fit</span>
          </Link>
          <Link className={styles.accessory} href={guideLink("best-display-cases-for-graded-pokemon-cards")}>
            <h3>Graded-card displays</h3><p>Check slab fit, display space and protection.</p><span>Compare display options</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
