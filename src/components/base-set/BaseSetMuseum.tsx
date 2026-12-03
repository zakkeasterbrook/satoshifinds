import Link from "next/link";
import cardData from "../../../data/base-set/cards.json";
import marketData from "../../../data/base-set/market.json";
import collectorFieldGuide from "../../../data/base-set/collector-field-guide.json";
import type { BlogPost } from "../../lib/blog";
import { extractHeadings } from "../../lib/blog-seo.mjs";
import { anchorOffset, articleBlocks, cardProfiles, interleaveArticle } from "../../lib/base-set-story.mjs";
import { ebayLink, ebaySoldLink, withEbayPlacement } from "../../lib/affiliates";
import { getProductPhoto, productPhotoLink } from "../../lib/product-photos";
import BlogMarkdown from "../BlogMarkdown";
import ProductPhoto from "../ProductPhoto";
import PostShare from "../PostShare";
import CardCatalog from "./CardCatalog";
import EditionLab from "./EditionLab";
import PopulationExplorer from "./PopulationExplorer";
import ReadingRail from "./ReadingRail";
import ArrowUpRight from "./ArrowUpRight";
import BuyingDesk from "./BuyingDesk";
import { CollectionScopeSidebar, CollectorNotes } from "./CollectorFieldNotes";
import { getResearchGraphics, ResearchGraphic } from "./ResearchGraphics";
import { getVisualExhibits, HeroCardStage, HoloProfiles, InlinePhotoExhibit, TrainerProfiles } from "./VisualExhibits";
import type { MuseumCard, MuseumChapter } from "./types";
import styles from "./Museum.module.css";

const COLLECTION_ID = "the-complete-102-card-collection";
const EDITION_ID = "how-to-identify-an-english-first-edition";
const POPULATION_ID = "read-the-population-not-a-rarity-myth";
const PACKAGING_ID = "the-products-that-carried-the-story";
const BUYING_ID = "build-a-collection-on-your-terms";
const SOURCES_ID = "sources-method-and-the-questions-still-open";
const PLACEMENT = "base-set-museum";

type ArticleSection = { id: string; title: string; body: string };

/** Split only genuine H2s; preserve code fences, every paragraph and every source link. */
function splitArticle(content: string): { introduction: string; sections: ArticleSection[] } {
  const headings = extractHeadings(content).filter((heading) => heading.level === 2);
  const introduction: string[] = [];
  const sections: ArticleSection[] = [];
  let body: string[] = introduction;
  let fence = "";
  for (const line of content.split("\n")) {
    const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!fence) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length) fence = "";
      body.push(line);
      continue;
    }
    const headingMatch = !fence ? line.match(/^##\s+(.+?)\s*#*\s*$/) : null;
    if (headingMatch) {
      if (sections.length) sections[sections.length - 1].body = body.join("\n").trim();
      const heading = headings[sections.length];
      sections.push({ id: heading?.id || `chapter-${sections.length + 1}`, title: heading?.text || headingMatch[1], body: "" });
      body = [];
    } else body.push(line);
  }
  if (sections.length) sections[sections.length - 1].body = body.join("\n").trim();
  return { introduction: introduction.join("\n").trim(), sections };
}

function chapterLabel(section: ArticleSection): string {
  if (section.id === "before-it-was-a-price-chart") return "The story";
  if (section.id === "january-1999-with-the-details-left-in") return "The 1999 launch";
  if (section.id === "the-sixteen-holos-beyond-a-price-ranking") return "The 16 holos";
  if (section.id === "preserve-the-card-before-you-grade-it") return "Care & grading";
  if (section.id === COLLECTION_ID) return "The 102 cards";
  if (section.id === EDITION_ID) return "Identify it";
  if (section.id === POPULATION_ID) return "PSA populations";
  if (section.id === PACKAGING_ID) return "Packs & decks";
  if (/headline.*sold|auction|market|value/.test(section.id)) return "The market";
  if (/fake|authentic|counterfeit/.test(section.id)) return "Authenticity";
  if (/pack|box|sealed|distribution/.test(section.id)) return "Packs & boxes";
  if (/error|variant/.test(section.id)) return "Errors & variants";
  if (/build-a-collection|collect.*terms/.test(section.id)) return "Collect your way";
  if (/sources|bibliography|method/.test(section.id)) return "Sources";
  if (/artist|artwork/.test(section.id)) return "The artists";
  if (/question|faq/.test(section.id)) return "Questions";
  return section.title.length > 26 ? `${section.title.slice(0, 23).trim()}…` : section.title;
}

function MuseumProse({ content, affiliateUrls, placement }: { content: string; affiliateUrls: string[]; placement: string }) {
  const sectionAffiliateUrls = affiliateUrls.filter((href) => content.includes(href));
  const hasAmazonLinks = sectionAffiliateUrls.some((href) => {
    const hostname = new URL(href).hostname;
    return hostname === "amazon.com" || hostname.endsWith(".amazon.com");
  });

  return <div className={styles.prose}>
    {sectionAffiliateUrls.length > 0 ? <p className={styles.variantDisclosure}>
      We may earn a commission from qualifying purchases through the shopping links in this section.{" "}
      {hasAmazonLinks ? <>As an Amazon Associate I earn from qualifying purchases.{" "}</> : null}
      <Link href="/affiliate-disclosure">Affiliate disclosure</Link>.
    </p> : null}
    <BlogMarkdown content={content} affiliateUrls={affiliateUrls} placement={placement} showAffiliateDisclosure={false} />
  </div>;
}

function buildCards(): MuseumCard[] {
  return cardData.map((card) => {
    const number = String(card.number).padStart(3, "0");
    const query = `Pokemon 1999 Base Set 1st Edition ${card.name} ${card.number}/102 English${card.number === 8 ? " Shadowless" : ""}`;
    const photo = getProductPhoto(card.photoId);
    return {
      number: card.number,
      name: card.name,
      rarity: card.rarity,
      type: card.type,
      category: card.category,
      illustrator: card.illustrator || undefined,
      hp: card.hp ?? undefined,
      stage: card.stage || undefined,
      level: card.level || undefined,
      nationalPokedexNumbers: card.nationalPokedexNumbers,
      evolvesFrom: card.evolvesFrom || undefined,
      attacks: card.attacks,
      powers: card.powers,
      weaknesses: card.weaknesses,
      resistances: card.resistances,
      retreatCost: card.retreatCost,
      convertedRetreatCost: card.convertedRetreatCost,
      mechanicsSourceUrl: card.mechanicsSourceUrl,
      mechanicsNote: card.mechanicsNote,
      note: card.note,
      referenceUrl: `https://api.tcgdex.net/v2/en/cards/base1-${card.number}`,
      buy: withEbayPlacement(ebayLink(query), `${PLACEMENT}-card-${number}-active`),
      sold: withEbayPlacement(ebaySoldLink(query), `${PLACEMENT}-card-${number}-sold`),
      photo: photo ? {
        src: photo.src,
        width: photo.width,
        height: photo.height,
        alt: photo.alt,
        caption: photo.caption,
        link: productPhotoLink(photo, `${PLACEMENT}-card-${number}`),
      } : undefined,
    };
  });
}

function buildBuyingPaths() {
  return collectorFieldGuide.buyingPaths.map((path) => ({
    ...path,
    buy: withEbayPlacement(ebayLink(path.searchQuery), `base-set-desk-${path.id}-active`),
    sold: withEbayPlacement(ebaySoldLink(path.searchQuery), `base-set-desk-${path.id}-sold`),
    embed: `/embeds/ebay-base-set-${path.id}.html`,
  }));
}

function ReferenceDownloads() {
  return <aside id="reference-data" className={styles.referenceDownloads} aria-labelledby="reference-downloads-title">
    <p className={styles.eyebrow}>KEEP THE REFERENCE</p>
    <h3 id="reference-downloads-title">A source-dated catalog for research and citation.</h3>
    <p>Keep the complete card index, source links and research notes in a format you can revisit.</p>
    <div><a href="/data/base-set/english-first-edition.json" download>Download the card data · JSON <span aria-hidden="true">↓</span></a><a href="/data/base-set/english-first-edition.md" download>Download the readable reference · Markdown <span aria-hidden="true">↓</span></a><a href="/data/base-set/shopping.json">Current and sold search directory · JSON</a></div>
  </aside>;
}

function ChapterContent({ section, post, cards }: { section: ArticleSection; post: BlogPost; cards: MuseumCard[] }) {
  const blocks = articleBlocks(section.body);
  const exhibits = getVisualExhibits(section.id);
  const graphics = getResearchGraphics(section.id);
  const inserts = exhibits.map((exhibit) => ({
    id: exhibit.id,
    kind: "photo",
    start: anchorOffset(blocks, exhibit.anchor, exhibit.id),
  }));
  inserts.push(...graphics.map((graphic) => ({
    id: graphic.id,
    kind: "research",
    start: anchorOffset(blocks, graphic.anchor, graphic.id),
  })));
  const addInteractive = (kind: string, paragraph: string) => inserts.push({
    id: `${section.id}-${kind}`,
    kind,
    start: anchorOffset(blocks, { kind: "after-paragraph", match: paragraph }, kind),
  });
  if (section.id === EDITION_ID) addInteractive("edition", "Before you look at a price, look at the card.");
  if (section.id === COLLECTION_ID) addInteractive("catalog", "The 102-card checklist has a structure");
  if (section.id === COLLECTION_ID) addInteractive("collection-scope", "When you define a complete set, decide how to handle Pikachu");
  if (section.id === POPULATION_ID) addInteractive("population", "That distinction makes population data more useful.");

  const holos = section.id === "the-sixteen-holos-beyond-a-price-ranking" ? cardProfiles(blocks, "holo") : undefined;
  const trainers = section.id === "the-sixteen-holos-beyond-a-price-ranking" ? cardProfiles(blocks, "trainer") : undefined;
  const replacements = [
    ...(holos ? [{ id: "sixteen-holo-profiles", kind: "holos", start: holos.start, end: holos.end }] : []),
    ...(trainers ? [{ id: "eight-trainer-profiles", kind: "trainers", start: trainers.start, end: trainers.end }] : []),
  ];
  const segments = interleaveArticle(section.body, inserts, replacements);

  return <div className={styles.narrative}>
    {segments.map((segment, index) => {
      if (segment.kind === "prose") return segment.content.trim() ? <MuseumProse key={`prose-${index}`} content={segment.content} affiliateUrls={post.affiliateUrls} placement={`${PLACEMENT}-${section.id}`} /> : null;
      if (segment.kind === "photo") {
        const exhibit = exhibits.find((item) => item.id === segment.id);
        return exhibit ? <InlinePhotoExhibit key={segment.id} exhibit={exhibit} /> : null;
      }
      if (segment.kind === "research") {
        const graphic = graphics.find((item) => item.id === segment.id);
        return graphic ? <ResearchGraphic key={segment.id} graphic={graphic} /> : null;
      }
      if (segment.kind === "collection-scope") return <CollectionScopeSidebar key={segment.id} />;
      if (segment.kind === "holos" && holos) return <HoloProfiles key={segment.id} rows={holos.rows} />;
      if (segment.kind === "trainers" && trainers) return <TrainerProfiles key={segment.id} rows={trainers.rows} />;
      if (segment.kind === "edition") return <div className={styles.inlineInteractive} key={segment.id}><EditionLab photos={{
        first: <ProductPhoto id="base1-first-024" placement={`${PLACEMENT}-printing-first`} />,
        shadowless: <ProductPhoto id="base1-printing-charmeleon-shadowless" placement={`${PLACEMENT}-printing-shadowless`} />,
        unlimited: <ProductPhoto id="base1-printing-charmeleon-unlimited" placement={`${PLACEMENT}-printing-unlimited`} />,
        machamp: <ProductPhoto id="base1-printing-machamp-shadowed" placement={`${PLACEMENT}-printing-machamp`} />,
      }} /></div>;
      if (segment.kind === "catalog") return <div className={styles.inlineInteractive} key={segment.id}><div className={styles.downloadShelf}><a href="/downloads/base-set/complete-102-checklist.csv" download><span>CSV · ALL 102 NUMBERED POSITIONS</span><strong>Keep the complete checklist</strong><span aria-hidden="true">↓</span></a></div><CardCatalog cards={cards} /></div>;
      if (segment.kind === "population") return <div className={styles.inlineInteractive} key={segment.id}><PopulationExplorer records={marketData.population} researchedAt={marketData.researchedAt} reportUrl={marketData.officialFullReport} /></div>;
      throw new Error(`Unrecognized museum visual: ${segment.kind}`);
    })}
    <CollectorNotes chapterId={section.id} />
    {section.id === BUYING_ID ? <BuyingDesk paths={buildBuyingPaths()} cards={cards.map(({ number, name }) => ({ number, name }))} /> : null}
    {section.id === SOURCES_ID ? <ReferenceDownloads /> : null}
    {section.id === PACKAGING_ID ? <div className={styles.downloadShelf}><a href="/downloads/base-set/original-theme-decks.json" download><span>JSON · BLACKOUT, BRUSHFIRE, OVERGROWTH &amp; ZAP!</span><strong>Download the four original deck lists</strong><span aria-hidden="true">↓</span></a></div> : null}
  </div>;
}

export default function BaseSetMuseum({ post, shareUrl, shareImage }: { post: BlogPost; shareUrl?: string; shareImage?: string }) {
  const { introduction, sections } = splitArticle(post.content);
  const cards = buildCards();
  const chapters: MuseumChapter[] = sections.map((section) => ({ id: section.id, label: chapterLabel(section) }));
  const titleBreak = post.title.indexOf(": ");
  const title = titleBreak >= 0 ? post.title.slice(0, titleBreak) : post.title;
  const subtitle = titleBreak >= 0 ? post.title.slice(titleBreak + 2) : "";
  const date = post.updated || post.date;
  const reviewed = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
  const firstChapter = sections[0]?.id || "museum-story";
  const holoCount = cards.filter((card) => card.rarity === "Rare Holo").length;
  const trainerCount = cards.filter((card) => card.category === "trainer").length;
  const energyCount = cards.filter((card) => card.category === "energy").length;

  return (
    <main className={styles.museum} id="content">
      <div id="museum-top" className={styles.museumTop} />
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroTopline}>
            <nav aria-label="Breadcrumb"><Link href="/">Satoshi Finds</Link><span aria-hidden="true">/</span><Link href="/blog">The Journal</Link><span aria-hidden="true">/</span><span>The Base Set collection</span></nav>
            <span className={styles.archiveNumber}>ARCHIVE 001 · 1999</span>
          </div>
          <figure className={styles.threadHero}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.heroImage || "/images/blog/english-1st-edition-base-set/museum-hero.png"} alt={post.heroAlt || "Original Satoshi Finds graphic: 1999, English first-edition Pokémon Base Set, and 102 points representing the collection."} width={1200} height={630} loading="eager" fetchPriority="high" decoding="async" />
          </figure>
          <div className={`${styles.heroGrid} ${styles.heroTextOnly}`}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}><span className={styles.heroStar} aria-hidden="true">✦</span> A SATOSHI FINDS COLLECTOR’S REFERENCE</p>
              <h1>{title}{subtitle ? <em>{subtitle}</em> : null}</h1>
              <p className={styles.heroDescription}>{post.description}</p>
              <div className={styles.heroActions}><a className={styles.goldButton} href={`#${firstChapter}`}>Enter the story <span aria-hidden="true"><ArrowUpRight /></span></a><a className={styles.heroTextLink} href={`#${COLLECTION_ID}`}>Explore all 102 cards <span aria-hidden="true">↓</span></a></div>
              <p className={styles.heroByline}>By {post.author}<span aria-hidden="true">·</span>{post.minutes} min read<span aria-hidden="true">·</span><time dateTime={date}>Reviewed {reviewed}</time></p>
            </div>
          </div>
          <dl className={styles.heroStats}><div><dt>Numbered cards</dt><dd>{cards.length}</dd></div><div><dt>Holo Pokémon</dt><dd>{holoCount}</dd></div><div><dt>Trainer cards</dt><dd>{trainerCount}</dd></div><div><dt>Energy cards</dt><dd>{String(energyCount).padStart(2, "0")}</dd></div></dl>
        </div>
      </header>

      <ReadingRail chapters={chapters} />

      <div className={styles.museumOrientation}>
        <p><span className={styles.eyebrow}>TAKE THE LONG WAY THROUGH</span>A story to read. A collection to explore. Sources to follow.</p>
        <div><a href={`#${EDITION_ID}`}>Identify a printing <span aria-hidden="true"><ArrowUpRight /></span></a><a href={`#${POPULATION_ID}`}>Explore the PSA snapshot <span aria-hidden="true"><ArrowUpRight /></span></a><a href={`#${COLLECTION_ID}`}>Build your checklist <span aria-hidden="true"><ArrowUpRight /></span></a></div>
      </div>

      <article id="museum-story" className={styles.story} aria-label={post.title}>
        {introduction ? <div className={styles.opening}><MuseumProse content={introduction} affiliateUrls={post.affiliateUrls} placement={PLACEMENT} /></div> : null}
        <div className={styles.openingPhotoStage}><HeroCardStage /></div>
        {sections.map((section, index) => (
          <section className={styles.chapter} key={section.id} aria-labelledby={section.id}>
            <header className={styles.chapterHeading}><p className={styles.eyebrow}><span>{String(index + 1).padStart(2, "0")}</span> THE BASE SET ARCHIVE</p><h2 id={section.id}>{section.title}</h2></header>
            <ChapterContent section={section} post={post} cards={cards} />
          </section>
        ))}
      </article>

      {shareUrl ? <div className={styles.museumShare}><PostShare url={shareUrl} title={post.title} image={shareImage} variant="end" /></div> : null}

      <footer className={styles.museumClosing}>
        <p className={styles.eyebrow}>THE STORY DOESN’T END AT 102</p>
        <h2>Your next chapter<br /><em>belongs to you.</em></h2>
        <p>Revisit a favorite. Inspect a detail. Keep a record of the cards that matter to you.</p>
        <a className={styles.goldButton} href={`#${COLLECTION_ID}`}>Return to the collection <span aria-hidden="true">↑</span></a>
        <p className={styles.closingNote}>An independent Satoshi Finds reference. Pokémon names and artwork belong to their respective rights holders. No affiliation with or endorsement by The Pokémon Company is implied.</p>
      </footer>
    </main>
  );
}
