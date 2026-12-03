import Image from "next/image";
import Link from "next/link";
import { Arrow } from "./Icons";
import JsonLd from "./JsonLd";
import DiscoveryPostImage from "./DiscoveryPostImage";
import { getVisibleBlogPost } from "../lib/blog";
import { cards, coverageLabel } from "../lib/pikachu";
import { site } from "../lib/site";
import { breadcrumbJsonLd } from "../lib/structured-data";
import book from "../data/carddass/book.json";
import styles from "./SocialStart.module.css";

type ReadingItem = {
  label: string;
  title: string;
  text: string;
  href: string;
  action: string;
  postSlug?: string;
};

const reading: ReadingItem[] = [
  {
    label: "READ THE EVIDENCE",
    title: "What does “Pop 1” really mean?",
    text: "Understand what a grading census counts before paying a premium for a rarity claim.",
    href: "/blog/how-to-read-psa-population-reports",
    action: "Read the population guide",
    postSlug: "how-to-read-psa-population-reports",
  },
  {
    label: "THE 1998 KFC POKÉMON PROMOTION",
    title: "Seven little cards. A larger story.",
    text: "Explore all seven card designs, their shared reverse, and the original booklet that puts the promotion in context.",
    href: "/research/1998-kfc-pokemon",
    action: "Explore the KFC collection study",
  },
  {
    label: "THE PIKACHU ARCHIVE",
    title: "One character. So many stories.",
    text: `${cards.length} cataloged entries from ${coverageLabel}. Compare the images, print details, and evidence behind each record.`,
    href: "/pikachu",
    action: "Explore the archive",
  },
  {
    label: "BUY WITH CONTEXT",
    title: "Make the next collecting decision a better one.",
    text: "Start with the guides to identification, sleeves, binders, and displays. Check the sources and current offers before you buy.",
    href: "/buying-guides",
    action: "Browse the buying guides",
    postSlug: "best-card-sleeves-and-top-loaders-for-pokemon-cards",
  },
];

function ReadingEntry({ item }: { item: ReadingItem }) {
  const post = item.postSlug ? getVisibleBlogPost(item.postSlug) : undefined;

  return (
    <article className={styles.entry}>
      {post && (
        <DiscoveryPostImage
          post={post}
          href={item.href}
          label={item.action}
          sizes="(max-width: 640px) calc(100vw - 44px), 370px"
        />
      )}
      <div className={styles.entryCopy}>
        <p className={styles.eyebrow}>{item.label}</p>
        <h3><Link href={item.href}>{item.title}</Link></h3>
        <p className={styles.entryText}>{item.text}</p>
        <Link className={styles.entryAction} href={item.href}>{item.action} <Arrow /></Link>
      </div>
    </article>
  );
}

/** Shared server-rendered hub. Channel entry routes retain their path for aggregate page analytics. */
export default function SocialStart() {
  return (
    <main id="content" className={styles.page}>
      <JsonLd data={breadcrumbJsonLd([{ name: "Satoshi Finds", url: "/" }, { name: "Start here", url: "/start" }])} />
      <header className={styles.intro}>
        <p className={styles.eyebrow}>THE SATOSHI FINDS RESEARCH DESK</p>
        <h1>A closer look<br /><em>starts here.</em></h1>
        <p className={styles.deck}>Find the research behind the post. Explore the original images, follow the sources, and get to know what you collect.</p>
      </header>

      <nav className={styles.shopping} aria-label="Find a gift or collecting supply">
        <Link href="/shop"><strong>Shop the finds</strong><span>Browse product photos, useful supplies and retailer comparisons.</span></Link>
        <Link href="/gifts"><strong>Find a Pokémon gift</strong><span>Choose for a player, pack opener or favorite-character fan.</span></Link>
      </nav>

      <section aria-labelledby="start-book-title">
        <Link href="/carddass/read" className={styles.feature}>
          <div className={styles.book}>
            <Image src="/before-the-booster/cover.webp" width={1100} height={1556} alt="Before the Booster, Satoshi’s illustrated reference to 1996 Pocket Monsters Carddass" sizes="(max-width: 540px) 110px, 190px" loading="eager" fetchPriority="high" />
          </div>
          <div className={styles.featureCopy}>
            <p className={styles.eyebrow}>START WITH THE FREE BOOK</p>
            <h2 id="start-book-title">Before<br /><em>the Booster.</em></h2>
            <p>The story of 1996 Pocket Monsters Carddass, from the fronts you recognize to the illustrations on the back.</p>
            <span className={styles.detail}>{book.pages.length} illustrated pages · Read online</span>
            <span className={styles.featureAction}>Open the book <Arrow /></span>
          </div>
        </Link>
      </section>

      <section className={styles.reading} aria-labelledby="start-reading-title">
        <div className={styles.sectionHeading}>
          <h2 id="start-reading-title">Follow your curiosity.</h2>
          <Link href="/blog">All guides <Arrow /></Link>
        </div>
        <div className={styles.readingGrid}>
          {reading.filter((item) => item.postSlug).map((item) => <ReadingEntry item={item} key={item.href} />)}
        </div>
        <div className={styles.archiveGrid}>
          {reading.filter((item) => !item.postSlug).map((item) => <ReadingEntry item={item} key={item.href} />)}
        </div>
        <div className={styles.toolNote}>
          <span>Working through a purchase or a population claim?</span>
          <Link href="/tools">Open the free collector tools <Arrow /></Link>
        </div>
      </section>

      <section className={styles.support} aria-labelledby="start-support-title">
        <p className={styles.eyebrow}>KEEP THE RESEARCH GROWING</p>
        <h2 id="start-support-title">Help fund the next discovery.</h2>
        <p>Support the work of finding, photographing, and documenting collectibles, or contribute a source that improves the record.</p>
        <div className={styles.supportActions}>
          <Link className="button primary" href="/support">Support the research <Arrow /></Link>
          <Link href="/about#contribute">Contribute a source <Arrow /></Link>
        </div>
      </section>

      <nav className={styles.social} aria-label="Satoshi Finds social profiles and research feed">
        <span>@satoshifinds</span>
        <a href={site.instagram} target="_blank" rel="noopener noreferrer" data-growth="follow">Instagram <Arrow diagonal /></a>
        <a href={site.x} target="_blank" rel="noopener noreferrer" data-growth="follow">X <Arrow diagonal /></a>
        <a href="/feed.xml" data-growth="rss">RSS feed <Arrow /></a>
      </nav>
    </main>
  );
}
