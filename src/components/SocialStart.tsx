import Image from "next/image";
import Link from "next/link";
import { Arrow } from "./Icons";
import JsonLd from "./JsonLd";
import DiscoveryPostImage from "./DiscoveryPostImage";
import EmailSignup from "./EmailSignup";
import SocialPostArchive from "./SocialPostArchive";
import InstagramGuides from "./InstagramGuides";
import DecemberGiftDesk from "./DecemberGiftDesk";
import { isDecemberInNewYork } from "../lib/gifts.mjs";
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
    label: "LATEST COLLECTOR DISCOVERIES",
    title: "Five finds, five kinds of evidence",
    text: "Follow a serialized Luffy sale, Jump Festa packaging, Pandaman’s rules, the KFC beanbag offer and an unopened SpongeBob pack.",
    href: "/blog/collector-finds-december-2026",
    action: "Explore the latest research",
    postSlug: "collector-finds-december-2026",
  },
  {
    label: "THE CARD STORAGE GUIDE",
    title: "How to store vintage Pokémon cards",
    text: "A practical guide to temperature, light, boxes and holders, with the preservation sources linked.",
    href: "/blog/how-to-store-vintage-pokemon-cards",
    action: "Read the storage guide",
    postSlug: "how-to-store-vintage-pokemon-cards",
  },
  {
    label: "THE FIRST LEGO SETS",
    title: "The first LEGO sets, from 1949",
    text: "See the original brick designs, the Kiddicraft connection and the history behind Automatic Binding Bricks.",
    href: "/blog/first-lego-sets-automatic-binding-bricks-history",
    action: "Explore early LEGO",
    postSlug: "first-lego-sets-automatic-binding-bricks-history",
  },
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
  return <SocialStartContent />;
}

export function InstagramStart() {
  return <SocialStartContent instagram />;
}

function SocialStartContent({ instagram = false }: { instagram?: boolean }) {
  return (
    <main id="content" className={styles.page}>
      <JsonLd data={breadcrumbJsonLd([{ name: "Satoshi Finds", url: "/" }, { name: "Start here", url: "/start" }])} />
      <header className={styles.intro}>
        <p className={styles.eyebrow}>THE SATOSHI FINDS RESEARCH DESK</p>
        <h1>A closer look<br /><em>starts here.</em></h1>
        <p className={styles.deck}>Find the research behind the post. Explore the original images, follow the sources, and get to know what you collect.</p>
        <div className={styles.featureActions}>
          {instagram && <Link className={styles.museumAction} href="#instagram-guides">Guides from Instagram</Link>}
          <Link className={styles.museumAction} href="#social-posts">Find a social post</Link>
          <Link className={styles.museumAction} href="/luffy-files">The Luffy Files</Link>
          <Link className={styles.museumAction} href="/blog/english-1st-edition-base-set">Enter the Base Set museum</Link>
        </div>
        <nav className={styles.museumLinks} aria-label="Card scans and checklists from our posts">
          <Link href="/luffy-files/browse?promo=1">Browse Luffy promos</Link>
          <Link href="/carddass/pages/7">See the 1996 Pikachu scan</Link>
          <Link href="/research/1999-bandai-one-piece/pages/23">Compare the two 1999 Luffy cards</Link>
        </nav>
      </header>

      {instagram && <InstagramGuides />}
      <SocialPostArchive />

      {isDecemberInNewYork() && <DecemberGiftDesk placement="social-start" />}

      <section className={styles.museum} aria-labelledby="start-base-set-title">
        <figure>
          <Link
            className={styles.museumImage}
            href="/blog/english-1st-edition-base-set"
            aria-label="Explore the English 1st Edition Base Set museum"
          >
            <Image
              src="/images/blog/english-1st-edition-base-set/base-set-pack-artworks-gage-skidmore.jpg"
              width={1600}
              height={1067}
              alt="Real Charizard, Blastoise and Venusaur Base Set booster wrappers with the top-banner Unlimited layout, arranged in a dealer display."
              sizes="(max-width: 804px) calc(100vw - 44px), 760px"
              loading="eager"
              fetchPriority="high"
            />
          </Link>
          <figcaption className={styles.museumCredit}>
            Unlimited wrappers pictured; compare the first-edition examples inside. Photo:{" "}
            <a href="https://www.flickr.com/photos/gageskidmore/55285351709/" target="_blank" rel="noopener noreferrer">Gage Skidmore</a>
            {" · "}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>
            . Full frame retained; resized.
          </figcaption>
        </figure>
        <div className={styles.museumCopy}>
          <p className={styles.eyebrow}>THE BASE SET MUSEUM</p>
          <h2 id="start-base-set-title"><Link href="/blog/english-1st-edition-base-set">English 1st Edition<br /><em>Base Set.</em></Link></h2>
          <p>Explore all 102 numbered cards, the three pack artworks and the printing details that matter.</p>
          <Link className={styles.museumAction} href="/blog/english-1st-edition-base-set">Explore the Base Set museum</Link>
          <nav className={styles.museumLinks} aria-label="Inside the Base Set museum">
            <Link href="/blog/english-1st-edition-base-set#pack-art">Pack artworks</Link>
            <Link href="/blog/english-1st-edition-base-set#how-to-identify-an-english-first-edition">Identify the printing</Link>
            <Link href="/blog/english-1st-edition-base-set#the-complete-102-card-collection">All 102 cards</Link>
          </nav>
        </div>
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

      <nav className={styles.shopping} aria-label="Find a gift or collecting supply">
        <Link href="/shop"><strong>Shop the finds</strong><span>Live eBay listings of graded cards and sealed product, Pokémon first.</span></Link>
        <Link href="/gifts"><strong>Find a Pokémon gift</strong><span>Choose for a player, pack opener or favorite-character fan.</span></Link>
      </nav>

      <section aria-labelledby="start-book-title">
        <Link href="/carddass/read" className={styles.feature}>
          <div className={styles.book}>
            <Image src="/before-the-booster/cover.webp" width={1100} height={1556} alt="Before the Booster, Satoshi’s illustrated reference to 1996 Pocket Monsters Carddass" sizes="(max-width: 540px) 110px, 190px" loading="lazy" />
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

      <section className={styles.support} aria-labelledby="start-support-title">
        <p className={styles.eyebrow}>KEEP THE RESEARCH GROWING</p>
        <h2 id="start-support-title">Help fund the next discovery.</h2>
        <p>Support the work of finding, photographing, and documenting collectibles, or contribute a source that improves the record.</p>
        <div className={styles.supportActions}>
          <Link className="button primary" href="/support">Support the research <Arrow /></Link>
          <Link href="/about#contribute">Contribute a source <Arrow /></Link>
        </div>
      </section>

      <EmailSignup heading="Get the next collector guide" tag="start" />

      <nav className={styles.social} aria-label="Satoshi Finds social profiles and research feed">
        <span>@satoshifinds</span>
        <a href={site.facebook} target="_blank" rel="noopener noreferrer" data-growth="follow">Facebook <Arrow diagonal /></a>
        <a href={site.instagram} target="_blank" rel="noopener noreferrer" data-growth="follow">Instagram <Arrow diagonal /></a>
        <a href={site.youtube} target="_blank" rel="noopener noreferrer" data-growth="follow">YouTube <Arrow diagonal /></a>
        <a href={site.x} target="_blank" rel="noopener noreferrer" data-growth="follow">X <Arrow diagonal /></a>
        <a href="/feed.xml" data-growth="rss">RSS feed <Arrow /></a>
      </nav>
    </main>
  );
}
