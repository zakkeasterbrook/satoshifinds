import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import EmailSignup from "../components/EmailSignup";
import { getVisibleBlogPosts } from "../lib/blog";
import { cards, coverageLabel } from "../lib/pikachu";
import { defaultTitle, pageMetadata } from "../lib/page-metadata";
import { getProjects } from "../lib/projects";
import { displayDate } from "../lib/reports";
import { isDecemberInNewYork } from "../lib/gifts.mjs";
import book from "../data/carddass/book.json";
import carddass from "../data/carddass/catalog.json";
import specials from "../data/carddass/specials.json";
import imageRights from "../../data/image-rights.json";
import styles from "./home.module.css";

export const revalidate = 3600;
export const metadata: Metadata = pageMetadata({
  title: defaultTitle,
  description: "Know what you collect. Explore Pokémon card archives, photographed variants, original research, practical buying guides, and free collector tools.",
  path: "/",
});

export default function Home() {
  const posts = getVisibleBlogPosts();
  const featuredPost = posts.find((post) => post.slug === "how-to-read-psa-population-reports") || posts[0];
  const featuredImageCredit = (imageRights.images as { file: string; kind: string; author?: string; title?: string; source_url?: string; license?: string; license_url?: string }[])
    .find((entry) => entry.file === featuredPost?.heroImage && entry.kind === "third-party");
  const recentPosts = posts.filter((post) => post.slug !== featuredPost?.slug).slice(0, 3);
  const kfc = getProjects().find((project) => project.slug === "1998-kfc-pokemon");
  const timelineYears = [...new Set(cards.map((card) => card.year))]
    .sort((a, b) => a - b)
    .map((year) => ({ year, count: cards.filter((card) => card.year === year).length }));
  const largestYearCount = Math.max(1, ...timelineYears.map((item) => item.count));
  const peakYear = [...timelineYears].sort((a, b) => b.count - a.count)[0];

  return (
    <main id="content" className={styles.home}>
      {isDecemberInNewYork() && (
        <aside className={styles.seasonal} aria-label="Seasonal gift guide">
          <div className={styles.container}>
            <span>CHRISTMAS GIFT GUIDE</span>
            <Link href="/gifts">Compare Pokémon gifts, 30th Celebration boxes and last-minute options</Link>
          </div>
        </aside>
      )}
      <section className={`${styles.container} ${styles.hero}`} aria-labelledby="home-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>INDEPENDENT COLLECTIBLE RESEARCH</p>
          <h1 id="home-title">Know what<br />you <em>collect.</em></h1>
          <p className={styles.heroDeck}>Look past the listing. Discover the history, examine the details, and make your next collecting decision with better evidence.</p>
          <div className={styles.actions}>
            <Link className={styles.primaryButton} href="/collections">Explore the archives</Link>
            <Link className={styles.secondaryButton} href="/buying-guides">Buy with better information</Link>
          </div>
          <p className={styles.heroNote}>Real scans. Linked sources. Room for what we don’t yet know.</p>
        </div>
        <figure className={styles.specimenDesk}>
          <div className={styles.deskHeader}><span>LOOK CLOSER</span><span>SATOSHI FINDS / RESEARCH DESK</span></div>
          <div className={styles.specimens}>
            <span className={styles.orbit} aria-hidden="true" />
            <span className={styles.specimenYear} aria-hidden="true">1996</span>
            <Link href="/carddass/read" className={styles.heroBook} aria-label="Read Before the Booster, the Carddass research book">
              <Image src="/before-the-booster/cover.webp" width={1100} height={1556} alt="Before the Booster, Satoshi’s illustrated reference to 1996 Pocket Monsters Carddass" loading="eager" fetchPriority="high" sizes="(max-width: 600px) 48vw, (max-width: 960px) 33vw, 280px" />
            </Link>
            <Link href="/pikachu/P006" className={styles.heroCard} aria-label="Examine the Japanese No Rarity Pikachu record">
              <Image src="/archive/pikachu/thumbs/P006.webp" width={898} height={1253} alt="Japanese No Rarity Pikachu card from the archive" loading="eager" sizes="(max-width: 600px) 40vw, (max-width: 960px) 28vw, 225px" />
            </Link>
            <div className={styles.specimenTag}><span>ONE DETAIL. A DIFFERENT STORY.</span><strong>The missing rarity symbol.</strong><Link href="/pikachu/P006">Open the specimen record</Link></div>
          </div>
          <figcaption><span>Explore the images, sources, and qualifications in each record.</span><b aria-hidden="true">s.</b></figcaption>
        </figure>
      </section>
      <section className={styles.proofBand} aria-label="Current publication coverage">
        <div className={`${styles.container} ${styles.proofGrid}`}>
          <Link href="/pikachu"><strong>{cards.length}</strong><span>Pikachu archive entries</span></Link>
          <Link href="/carddass/catalog"><strong>{carddass.length + specials.length}</strong><span>Carddass catalog records</span></Link>
          <Link href="/carddass/read"><strong>{book.pages.length}</strong><span>Illustrated book pages</span></Link>
          <Link href="/blog"><strong>{posts.length}</strong><span>Published collecting guides &amp; posts</span></Link>
        </div>
      </section>
      <section className={`${styles.container} ${styles.section}`} aria-labelledby="start-title">
        <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>THE COLLECTOR’S DESK</p><h2 id="start-title">A better place to start.</h2></div><p>Find the context before you commit to the card.</p></div>
        <div className={styles.pathGrid}>
          <Link href="/collections" className={styles.pathCard}><span className={styles.pathIcon} aria-hidden="true">✳</span><h3>Identify the find.</h3><p>Compare scans, print variants, card backs, and the evidence behind the date.</p><span className={styles.inlineLink}>Browse research archives</span></Link>
          <Link href="/tools" className={styles.pathCard}><span className={styles.pathIcon} aria-hidden="true">＋</span><h3>Work out the numbers.</h3><p>Understand a population report and calculate what a purchase will really cost.</p><span className={styles.inlineLink}>Open free collector tools</span></Link>
          <Link href="/buying-guides" className={styles.pathCard}><span className={styles.pathIcon} aria-hidden="true">▤</span><h3>Choose with context.</h3><p>Read practical guides to buying, grading, storing, and protecting your collection.</p><span className={styles.inlineLink}>Explore buying guides</span></Link>
        </div>
      </section>
      <section className={`${styles.container} ${styles.section} ${styles.archiveSection}`} id="research" aria-labelledby="archives-title">
        <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>THE ORIGINAL RESEARCH</p><h2 id="archives-title">Go beyond the front of the card.</h2></div><Link className={styles.inlineLink} href="/collections">All research archives</Link></div>
        <div className={styles.archiveGrid}>
          <article className={styles.bookFeature}>
            <div className={styles.bookCopy}>
              <p className={styles.eyebrow}>JAPAN / BANDAI / 1996</p><h3>Before<br /><em>the Booster.</em></h3>
              <p>The Carddass story, from vending machines to the illustrations on the back. Read the book, compare red and green, and follow the sources.</p>
              <p className={styles.featureMeta}>{book.pages.length} illustrated pages · Parts 1 &amp; 2</p>
              <div className={styles.actions}><Link className={styles.lightButton} href="/carddass/read">Read the book</Link><Link className={styles.inlineLink} href="/carddass/catalog">Browse the catalog</Link></div>
            </div>
            <Link className={styles.archiveBook} href="/carddass/read" tabIndex={-1} aria-hidden="true"><Image src="/before-the-booster/cover.webp" width={1100} height={1556} alt="" sizes="(max-width: 600px) 48vw, 250px" /></Link>
          </article>
          <article className={styles.pikachuFeature}>
            <div><p className={styles.eyebrow}>THE PIKACHU ARCHIVE / {coverageLabel}</p><h3>One character.<br />So many stories.</h3><p>Promotions, packaging, print differences, and the details a listing title can miss.</p><Link className={styles.inlineLink} href="/pikachu">Explore {cards.length} cataloged entries</Link></div>
            <div className={styles.pikachuScans} aria-hidden="true"><Image src="/archive/pikachu/thumbs/P002.webp" width={600} height={850} alt="" sizes="(max-width: 600px) 30vw, 130px" /><Image src="/archive/pikachu/thumbs/P005.webp" width={600} height={850} alt="" sizes="(max-width: 600px) 30vw, 130px" /><Image src="/archive/pikachu/thumbs/P006.webp" width={898} height={1253} alt="" sizes="(max-width: 600px) 30vw, 130px" /></div>
          </article>
        </div>
        {kfc && <Link href={`/research/${kfc.slug}`} className={styles.kfcFeature}><div className={styles.kfcImage}><Image src={kfc.cover} width={350} height={400} alt={kfc.coverAlt} sizes="110px" /></div><div><p className={styles.eyebrow}>A PROMOTION WORTH REMEMBERING</p><h3>Seven little cards. The 1998 KFC Pokémon story.</h3><p>The mini-card designs, the shared reverse, and the objects that put the promotion in context.</p></div><span className={styles.inlineLink}>Open the collection study</span></Link>}
      </section>
      {peakYear && (
        <section className={`${styles.container} ${styles.coverage}`} aria-labelledby="coverage-title">
          <div className={styles.coverageCopy}><p className={styles.eyebrow}>INSIDE OUR DATA</p><h2 id="coverage-title">The record,<br /><em>with its limits.</em></h2><p>{peakYear.year} has the most entries in our Pikachu archive: <strong>{peakYear.count} of {cards.length}</strong>. Open any year to compare the actual records.</p><p className={styles.dataCaveat}>These are counts of our catalog entries, including variants. They measure archive coverage—not print runs, surviving supply, or rarity.</p><Link href="/data" className={styles.inlineLink}>Explore and download the data</Link></div>
          <figure className={styles.yearChart}><figcaption>Pikachu archive entries by catalog year</figcaption><ul>{timelineYears.map((item) => <li key={item.year}><Link href={`/pikachu#timeline-${item.year}`} aria-label={`Explore ${item.count} Pikachu archive entries from ${item.year}`}><span className={styles.chartYear}>{item.year}</span><span className={styles.chartTrack}><span className={styles.chartFill} style={{ width: `${(item.count / largestYearCount) * 100}%` }} /></span><strong>{item.count}</strong></Link></li>)}</ul><p>Calculated from the current <Link href="/pikachu">Pikachu catalog</Link>. Research dates and image qualifications remain in each record.</p></figure>
        </section>
      )}
      <section className={styles.toolsBand} aria-labelledby="tools-title">
        <div className={`${styles.container} ${styles.section}`}>
          <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>USE THE RESEARCH</p><h2 id="tools-title">Better questions.<br /><em>Better collecting.</em></h2></div><Link className={styles.lightButton} href="/tools">All collector tools</Link></div>
          <div className={styles.toolsGrid}>
            <Link href="/tools/population" className={styles.toolCard}><span className={styles.toolLabel}>THE POPULATION REPORT LAB</span><div className={styles.populationPreview} aria-hidden="true"><span>POP 1</span><b>≠</b><span>ONE OF ONE</span></div><h3>A census is only part of the story.</h3><p>Calculate grade shares, compare dated snapshots, and keep the report’s scope visible.</p><span className={styles.inlineLink}>Explore the population lab</span></Link>
            <Link href="/tools/buying-cost" className={styles.toolCard}><span className={styles.toolLabel}>THE BUYING COST CALCULATOR</span><div className={styles.costPreview} aria-hidden="true"><span>Price</span><b>+</b><span>Fees</span><b>+</b><span>Shipping</span></div><h3>The winning bid isn’t the whole bill.</h3><p>Plan for the costs around a purchase before deciding what you’re comfortable spending.</p><span className={styles.inlineLink}>Calculate your buying cost</span></Link>
          </div>
          <p className={styles.toolNote}>Free to use. Enter your own numbers. No account required.</p>
        </div>
      </section>
      {featuredPost && (
        <section className={`${styles.container} ${styles.section}`} aria-labelledby="reading-title">
          <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>FROM THE RESEARCH DESK</p><h2 id="reading-title">Worth a closer read.</h2></div><Link className={styles.inlineLink} href="/blog">Browse all {posts.length} posts</Link></div>
          <div className={styles.readingGrid}>
            <article className={styles.featuredArticle}>
              <Link href={`/blog/${featuredPost.slug}`} className={styles.featuredImage} tabIndex={-1} aria-hidden="true">{featuredPost.heroImage && !featuredPost.heroImage.startsWith("https://") ? <Image src={featuredPost.heroImage} alt="" fill sizes="(max-width: 800px) 90vw, 600px" /> : <span className={styles.articleWordmark}>Look<br /><em>closer.</em></span>}<span className={styles.articleBadge}>THE READING LIST</span></Link>
              {featuredImageCredit && <p className={styles.imageCredit}><a href={featuredImageCredit.source_url} target="_blank" rel="noopener noreferrer">{featuredImageCredit.title || "Photograph"}</a> by {featuredImageCredit.author}. <a href={featuredImageCredit.license_url} target="_blank" rel="noopener noreferrer">{featuredImageCredit.license}</a>. Resized and cropped for this preview.</p>}
              <div className={styles.featuredArticleCopy}><p className={styles.articleMeta}><time dateTime={featuredPost.date}>{displayDate(featuredPost.date)}</time><span>{featuredPost.minutes} min read</span></p><h3><Link href={`/blog/${featuredPost.slug}`}>{featuredPost.title}</Link></h3><p>{featuredPost.description}</p><Link className={styles.inlineLink} href={`/blog/${featuredPost.slug}`}>Read the full guide</Link></div>
            </article>
            <div className={styles.recentList}>{recentPosts.map((post) => <article className={styles.recentArticle} key={post.slug}><p className={styles.articleMeta}><time dateTime={post.date}>{displayDate(post.date)}</time><span>{post.minutes} min read</span></p><h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3><p>{post.description}</p><Link className={styles.inlineLink} href={`/blog/${post.slug}`}>Read the guide</Link></article>)}</div>
          </div>
        </section>
      )}
      <section className={`${styles.container} ${styles.standard}`} aria-labelledby="standards-title">
        <div><p className={styles.eyebrow}>RARE FINDS. REAL HISTORY.</p><h2 id="standards-title">The evidence stays<br />with the story.</h2></div>
        <div className={styles.standardCopy}><p>Sources you can open. Dates attached to changing figures. Image references identified as references. A clear distinction between what an object shows and what we infer.</p><p>See something we missed? A better scan, original packaging, or a contemporary advertisement can improve the record.</p><div className={styles.actions}><Link className={styles.secondaryButton} href="/about#contribute">Contribute a source</Link><Link className={styles.inlineLink} href="/support">Support the research</Link></div></div>
      </section>
      <EmailSignup heading="Keep a place at the research desk." tag="home" />
    </main>
  );
}
