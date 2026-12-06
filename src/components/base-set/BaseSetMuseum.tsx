import Link from "next/link";
import Image from "next/image";
import cardData from "../../../data/base-set/cards.json";
import marketData from "../../../data/base-set/market.json";
import collectorFieldGuide from "../../../data/base-set/collector-field-guide.json";
import type { BlogPost } from "../../lib/blog";
import { extractHeadings } from "../../lib/blog-seo.mjs";
import { anchorOffset, articleBlocks, cardProfiles, interleaveArticle } from "../../lib/base-set-story.mjs";
import { ebayLink, ebaySoldLink, withEbayPlacement, withAffiliateTags, AFFILIATE_REL } from "../../lib/affiliates";
import { ebayBuyLink, tcgplayerBuyLink } from "../../lib/ebay-buy.mjs";
import { getProductPhoto, productPhotoLink } from "../../lib/product-photos";
import BlogMarkdown from "../BlogMarkdown";
import ProductPhoto from "../ProductPhoto";
import PostShare from "../PostShare";
import CardCatalog from "./CardCatalog";
import EditionLab from "./EditionLab";
import PopulationExplorer from "./PopulationExplorer";
import ReadingRail from "./ReadingRail";
import ArrowUpRight from "./ArrowUpRight";
import MuseumExperience, { type MuseumObject } from "./MuseumExperience";
import ProductAnatomy from "./ProductAnatomy";
import ReleaseStory from "./ReleaseStory";
import StarterExperience, { type StarterSpecimens } from "./StarterExperience";
import AmbientElements from "./AmbientElements";
import CardBackExhibit from "./CardBackExhibit";
import CardColorGuide from "./CardColorGuide";
import { baseSetCardSearch } from "../../lib/base-set-buying-desk.mjs";
import BuyingDesk from "./BuyingDesk";
import ShoppingPicks from "../ShoppingPicks";
import { CollectionScopeSidebar, CollectorNotes } from "./CollectorFieldNotes";
import { getResearchGraphics, ResearchGraphic } from "./ResearchGraphics";
import { getVisualExhibits, HoloProfiles, InlinePhotoExhibit, TrainerProfiles } from "./VisualExhibits";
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
    const photo = getProductPhoto(card.photoId);
    const catalogSearchQuery = photo?.catalogSearchQuery;
    const query = baseSetCardSearch({ ...card, catalogSearchQuery });
    return {
      number: card.number,
      name: card.name,
      catalogSearchQuery,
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
      affiliateSlug: `base-set-${number}`,
      searchQuery: query,
      buy: ebayBuyLink(query, { slug: `base-set-${number}`, position: "record" }),
      sold: Object.assign(withAffiliateTags(ebaySoldLink(query), { slug: `base-set-${number}`, position: "record-sold" }), { rel: AFFILIATE_REL }),
      tcgplayer: tcgplayerBuyLink({ label: query, query }, { slug: `base-set-${number}`, position: "record" }),
      photo: photo ? {
        src: photo.src,
        width: photo.width,
        height: photo.height,
        alt: photo.alt,
        caption: photo.caption,
        search: Boolean(photo.catalogSearchQuery),
        link: productPhotoLink(photo, `${PLACEMENT}-card-${number}`),
      } : undefined,
    };
  });
}

function buildDisplayObjects(): MuseumObject[] {
  const specimens = [
    { id: "base1-package-booster-box-three-quarter", name: "The booster box", label: "36-PACK FORMAT", kind: "box" as const },
    { id: "base1-first-004", name: "Charizard", label: "004 / 102", kind: "card" as const },
    { id: "base1-first-002", name: "Blastoise", label: "002 / 102", kind: "card" as const },
    { id: "base1-first-015", name: "Venusaur", label: "015 / 102", kind: "card" as const },
    { id: "base1-package-pack-charizard", name: "Charizard pack", label: "WRAPPER ART", kind: "pack" as const },
    { id: "base1-package-pack-blastoise", name: "Blastoise pack", label: "WRAPPER ART", kind: "pack" as const },
    { id: "base1-package-pack-venusaur", name: "Venusaur pack", label: "WRAPPER ART", kind: "pack" as const },
  ];
  return specimens.flatMap((specimen) => {
    const photo = getProductPhoto(specimen.id);
    return photo ? [{
      ...specimen,
      src: photo.src,
      width: photo.width,
      height: photo.height,
      alt: photo.alt,
      caption: photo.caption,
      sourceLabel: photo.catalogSearchQuery ? "Compare matching eBay listings (catalog reference photograph)" : photo.sourceKind === "ebay-catalog" ? "eBay catalog photo" : "eBay listing photo",
      search: Boolean(photo.catalogSearchQuery),
      link: productPhotoLink(photo, `base-set-display-${specimen.id}`),
    }] : [];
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

function buildStarterSpecimens(): StarterSpecimens {
  return Object.fromEntries((["bulbasaur", "charmander", "squirtle"] as const).flatMap((starter, index) => {
    const photo = getProductPhoto(["base1-first-044", "base1-first-046", "base1-first-063"][index]);
    if (!photo) return [];
    const link = productPhotoLink(photo, `base-set-starter-${starter}`);
    return [[starter, { src: photo.src, width: photo.width, height: photo.height, href: link.href, alt: photo.alt, caption: photo.caption }]];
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
    {section.id === BUYING_ID ? <BuyingDesk paths={buildBuyingPaths()} cards={cards.map(({ number, name, catalogSearchQuery }) => ({ number, name, catalogSearchQuery }))} /> : null}
    {section.id === SOURCES_ID ? <ReferenceDownloads /> : null}
    {section.id === PACKAGING_ID ? <div className={styles.downloadShelf}><a href="/downloads/base-set/original-theme-decks.json" download><span>JSON · BLACKOUT, BRUSHFIRE, OVERGROWTH &amp; ZAP!</span><strong>Download the four original deck lists</strong><span aria-hidden="true">↓</span></a></div> : null}
  </div>;
}

export default function BaseSetMuseum({ post, shareUrl, shareImage }: { post: BlogPost; shareUrl?: string; shareImage?: string }) {
  const { introduction, sections } = splitArticle(post.content);
  const cards = buildCards();
  const chapters: MuseumChapter[] = [
    { id: "release-story", label: "The retail release" },
    { id: "pack-art", label: "The wrappers" },
    { id: "sealed-inspection", label: "Seals & crimps" },
    { id: "pack-weights", label: "Pack weights" },
    { id: "card-back", label: "Read the back" },
    { id: "card-colors", label: "Card colors" },
    ...sections.map((section) => ({ id: section.id, label: chapterLabel(section) })),
  ];
  const date = post.updated || post.date;
  const reviewed = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
  const firstChapter = sections[0]?.id || "museum-story";
  const holoCount = cards.filter((card) => card.rarity === "Rare Holo").length;
  const trainerCount = cards.filter((card) => card.category === "trainer").length;
  const energyCount = cards.filter((card) => card.category === "energy").length;
  const displayObjects = buildDisplayObjects();

  return (
    <StarterExperience starters={buildStarterSpecimens()} media={{
      bulbasaur: { image: "/images/blog/english-1st-edition-base-set/starter-world-bulbasaur.webp" },
      charmander: { image: "/images/blog/english-1st-edition-base-set/starter-world-charmander.webp" },
      squirtle: { image: "/images/blog/english-1st-edition-base-set/starter-world-squirtle.webp" },
    }}>
    <main className={styles.museum} id="content">
      <div id="museum-top" className={styles.museumTop} />
      <header className={`${styles.hero} ${styles.cinematicHero}`}>
        <AmbientElements variant="hero" />
        <div className={styles.cinemaInner}>
          <div className={styles.cinemaTopline}>
            <nav aria-label="Breadcrumb"><Link href="/">Satoshi Finds</Link><span aria-hidden="true">/</span><Link href="/blog">The Journal</Link><span aria-hidden="true">/</span><span>Base Set</span></nav>
            <span className={styles.archiveNumber}><span aria-hidden="true">✦</span> THE COLLECTOR’S MUSEUM · 001</span>
          </div>
          <div className={styles.cinemaGrid}>
            <div className={styles.cinemaCopy}>
              {post.heroImage ? <figure className={styles.releaseCover}><Image src={post.heroImage} alt={post.heroAlt || "English first-edition Base Set — original editorial cover"} width={1600} height={1067} sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1190px) 640px, 40vw" priority /><figcaption>Base Set artwork in the wild. These are Unlimited wrappers; compare the first-edition examples below. <a href="https://www.flickr.com/photos/gageskidmore/55285351709/" target="_blank" rel="noopener noreferrer">Photo: Gage Skidmore</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, resized.</figcaption></figure> : null}
              <p className={styles.cinemaKicker}><span />ENGLISH 1ST EDITION · BASE SET</p>
              <h1 className={styles.heroHeadline}>The set that <br /><em>started everything.</em></h1>
              <p className={styles.cinemaDescription}>One box. Thirty-six packs. A whole collecting world inside.</p>
              <p className={styles.cinemaStandfirst}>Explore the original English Pokémon collection, card by card and pack by pack, with its history and sources attached.</p>
              <div className={styles.cinemaActions}><a className={styles.goldButton} href="#product-anatomy">Explore the box <span aria-hidden="true"><ArrowUpRight /></span></a><a className={styles.heroTextLink} href={`#${COLLECTION_ID}`}>All 102 cards <span aria-hidden="true">↗</span></a></div>
              <nav className={styles.heroQuickLinks} aria-label="Visual guides"><a href="#release-story">The retail release</a><a href="#pack-art">Pack artworks</a><a href="#sealed-inspection">Seals &amp; crimps</a><a href="#pack-weights">Pack weights</a><a href="#card-back">The card back</a><a href="#card-colors">Color guide</a></nav>
              <a className={styles.storyEntrance} href={`#${firstChapter}`}><span aria-hidden="true">↓</span> Start with the story</a>
              <p className={styles.cinemaByline}>By {post.author}<span aria-hidden="true">·</span><time dateTime={date}>Reviewed {reviewed}</time></p>
            </div>
            <MuseumExperience objects={displayObjects} />
          </div>
          <div className={styles.boxArithmetic} aria-label="Base Set booster-box format">
            <div className={styles.arithmeticTitle}><span>INSIDE THE ORIGINAL FORMAT</span><strong>Small pack.<br />Big possibilities.</strong></div>
            <dl><div><dt>Packs per box</dt><dd>36<span className={styles.mathOperator} aria-hidden="true">×</span></dd></div><div><dt>Cards per pack</dt><dd>11<span className={styles.mathOperator} aria-hidden="true">=</span></dd></div><div><dt>Cards per box</dt><dd>396</dd></div><div className={styles.holoExpectation}><dt>Expected holos, on average</dt><dd>~12</dd></div></dl>
            <p>About one holo per three packs in Wizards’ contemporary description. An average, never a guarantee of a particular box’s contents. <a href="https://web.archive.org/web/19991128072255id_/http://www.wizards.com:80/pokemon/Booster.asp" target="_blank" rel="noopener noreferrer">Read the source</a></p>
          </div>
          <p className={styles.heroAffiliate}>Some source and shopping links are affiliate links. We may earn a commission from qualifying purchases. <Link href="/affiliate-disclosure">How this works</Link>.</p>
        </div>
      </header>

      <ReadingRail chapters={chapters} />
      <div className="wrap"><ShoppingPicks ids={["ultra-pro-toploaders", "eclipse-binder"]} placement="base-set-museum-protection" title="Keep your own collection safe." description="Compare holders and albums for compatible raw cards. Check the actual card and sleeve dimensions; these are not grading-slab holders." /></div>

      <div className={styles.productEntrance}><ReleaseStory /></div>

      <div className={styles.productEntrance}><ProductAnatomy /></div>

      <div className={styles.productEntrance}><CardBackExhibit /></div>

      <div className={styles.productEntrance}><CardColorGuide /></div>

      <div className={styles.journeyEntrance}>
        <div><p className={styles.eyebrow}>CHOOSE YOUR WAY IN</p><h2>A collection worth<br /><em>looking closer at.</em></h2></div>
        <a href={`#${COLLECTION_ID}`}><span>01 / THE OBJECTS</span><strong>Meet all {cards.length} cards</strong><p>{holoCount} holo Pokémon. {trainerCount} Trainers. {energyCount} Energy cards. Every numbered position.</p><span className={styles.journeyArrow} aria-hidden="true">↗</span></a>
        <a href={`#${EDITION_ID}`}><span>02 / THE DETAILS</span><strong>Learn what to look for</strong><p>Stamps, shadows, wrappers and the distinctions that change a collection.</p><span className={styles.journeyArrow} aria-hidden="true">↗</span></a>
        <a href={`#${BUYING_ID}`}><span>03 / YOUR COLLECTION</span><strong>Find your next piece</strong><p>Follow a collecting path, compare sold records and inspect the actual offer.</p><span className={styles.journeyArrow} aria-hidden="true">↗</span></a>
      </div>

      <article id="museum-story" className={styles.story} aria-label={post.title}>
        {introduction ? <div className={styles.opening}><MuseumProse content={introduction} affiliateUrls={post.affiliateUrls} placement={PLACEMENT} /></div> : null}
        {sections.map((section, index) => (
          <section className={styles.chapter} key={section.id} aria-labelledby={section.id} data-chapter={section.id}>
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
    </StarterExperience>
  );
}
