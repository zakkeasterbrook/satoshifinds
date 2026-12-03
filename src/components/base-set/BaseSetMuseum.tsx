import Link from "next/link";
import cardData from "../../../data/base-set/cards.json";
import marketData from "../../../data/base-set/market.json";
import imageRights from "../../../data/image-rights.json";
import type { BlogPost } from "../../lib/blog";
import { extractHeadings } from "../../lib/blog-seo.mjs";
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
import type { MuseumCard, MuseumChapter } from "./types";
import styles from "./Museum.module.css";

const COLLECTION_ID = "the-complete-102-card-collection";
const EDITION_ID = "how-to-identify-an-english-first-edition";
const POPULATION_ID = "read-the-population-not-a-rarity-myth";
const VARIANTS_ID = "the-variants-and-errors-that-belong-here";
const PACKAGING_ID = "the-products-that-carried-the-story";
const PLACEMENT = "base-set-museum";
const packageProducts = [
  { id: "base1-package-pack-charizard", title: "Charizard artwork", label: "BOOSTER WRAPPER" },
  { id: "base1-package-pack-blastoise", title: "Blastoise artwork", label: "BOOSTER WRAPPER" },
  { id: "base1-package-pack-venusaur", title: "Venusaur artwork", label: "BOOSTER WRAPPER" },
  { id: "base1-package-booster-box", title: "The booster display", label: "DISPLAY BOX" },
  { id: "base1-package-starter-set", title: "The 2-Player Starter Set", label: "STARTER PRODUCT" },
  { id: "base1-package-deck-blackout", title: "Blackout", label: "THEME DECK" },
  { id: "base1-package-deck-brushfire", title: "Brushfire", label: "THEME DECK" },
  { id: "base1-package-deck-overgrowth", title: "Overgrowth", label: "THEME DECK" },
  { id: "base1-package-deck-zap", title: "Zap!", label: "THEME DECK" },
] as const;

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

export default function BaseSetMuseum({ post, shareUrl, shareImage }: { post: BlogPost; shareUrl?: string; shareImage?: string }) {
  const { introduction, sections } = splitArticle(post.content);
  const cards = buildCards();
  const approvedPackages = packageProducts.filter((product) => getProductPhoto(product.id));
  const chapters: MuseumChapter[] = sections.map((section) => ({ id: section.id, label: chapterLabel(section) }));
  const hero = imageRights.images.find((entry) => entry.file === post.heroImage);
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
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}><span className={styles.heroStar} aria-hidden="true">✦</span> A SATOSHI FINDS COLLECTOR’S REFERENCE</p>
              <h1>{title}{subtitle ? <em>{subtitle}</em> : null}</h1>
              <p className={styles.heroDescription}>{post.description}</p>
              <div className={styles.heroActions}><a className={styles.goldButton} href={`#${firstChapter}`}>Enter the story <span aria-hidden="true"><ArrowUpRight /></span></a><a className={styles.heroTextLink} href={`#${COLLECTION_ID}`}>Explore all 102 cards <span aria-hidden="true">↓</span></a></div>
              <p className={styles.heroByline}>By {post.author}<span aria-hidden="true">·</span>{post.minutes} min read<span aria-hidden="true">·</span><time dateTime={date}>Reviewed {reviewed}</time></p>
            </div>
            <div className={styles.heroVisual}>
              <div className={styles.coverTopline}><span>ONE SMALL STAMP</span><span>A WHOLE WORLD OF STORIES</span></div>
              {hero ? <figure className={styles.heroPlate}>
                {/* Ledgered original artwork. Partner card photos stay in the catalog. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={hero.file} alt={post.heroAlt || hero.alt || "Original diagram of the 102-card English first-edition Base Set collection"} width={1200} height={630} fetchPriority="high" decoding="async" />
                <figcaption>{hero.caption}</figcaption>
              </figure> : <div className={styles.constellation} role="img" aria-label="Original diagram: 102 numbered positions, including 16 holo Pokémon">
                <div className={styles.constellationTitle}><span>THE ORIGINAL</span><strong>102</strong><span>NUMBERED POSITIONS</span></div>
                <div className={styles.constellationGrid} aria-hidden="true">{cards.map((card) => <span key={card.number} data-holo={card.rarity === "Rare Holo"}>{String(card.number).padStart(3, "0")}</span>)}</div>
                <p>Sixteen foils. One extraordinary beginning.</p>
              </div>}
              <p className={styles.coverFootnote}>English language · Wizards of the Coast · First-edition printing</p>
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
        {sections.map((section, index) => (
          <section className={styles.chapter} key={section.id} aria-labelledby={section.id}>
            <header className={styles.chapterHeading}><p className={styles.eyebrow}><span>{String(index + 1).padStart(2, "0")}</span> THE BASE SET ARCHIVE</p><h2 id={section.id}>{section.title}</h2></header>
            {section.body ? <MuseumProse content={section.body} affiliateUrls={post.affiliateUrls} placement={`${PLACEMENT}-${section.id}`} /> : null}
            {section.id === EDITION_ID ? <div className={styles.exhibit}><EditionLab /></div> : null}
            {section.id === COLLECTION_ID ? <div className={styles.exhibit}><div className={styles.downloadShelf}><a href="/downloads/base-set/complete-102-checklist.csv" download><span>CSV · ALL 102 NUMBERED POSITIONS</span><strong>Keep the complete checklist</strong><span aria-hidden="true">↓</span></a></div><CardCatalog cards={cards} /></div> : null}
            {section.id === POPULATION_ID ? <div className={styles.exhibit}><PopulationExplorer records={marketData.population} researchedAt={marketData.researchedAt} reportUrl={marketData.officialFullReport} /></div> : null}
            {section.id === PACKAGING_ID ? <div className={styles.exhibit}>
              {approvedPackages.length ? <div className={styles.productCabinet}>
                <div className={styles.exhibitHeading}><div><p className={styles.eyebrow}>THE PRODUCT CABINET</p><h3>Before the binder,<br /><em>there was the box.</em></h3></div><p>The wrappers, displays and constructed products that carried Base Set into collections.</p></div>
                <p className={styles.cabinetScope}>The starter and theme-deck boxes shown here are related Base Set products. Their packaging is not proof of first-edition or Shadowless contents. Read each pictured offer’s caption and description for its printing, quantity, condition and contents.</p>
                <p className={styles.variantDisclosure}>These unmodified partner photos link directly to their matching eBay listings or catalog pages. We may earn a commission from qualifying purchases. <Link href="/affiliate-disclosure">Affiliate details</Link>.</p>
                <div className={styles.packageGrid}>{approvedPackages.map((product) => <article className={styles.packageItem} key={product.id}><p className={styles.eyebrow}>{product.label}</p><h4>{product.title}</h4><ProductPhoto id={product.id} name={product.title} placement={`${PLACEMENT}-${product.id}`} showDisclosure={false} className={styles.packagePhoto} /></article>)}</div>
              </div> : null}
              <div className={styles.downloadShelf}><a href="/downloads/base-set/original-theme-decks.json" download><span>JSON · BLACKOUT, BRUSHFIRE, OVERGROWTH &amp; ZAP!</span><strong>Download the four original deck lists</strong><span aria-hidden="true">↓</span></a></div>
            </div> : null}
            {section.id === VARIANTS_ID && getProductPhoto("base1-first-058") && getProductPhoto("base1-first-058-yellow") ? <div className={styles.pikachuComparison}>
              <div className={styles.exhibitHeading}><div><p className={styles.eyebrow}>THE VARIANT DESK · 058 / 102</p><h3>Two cheeks.<br /><em>One checklist number.</em></h3></div><p>Inspect the two first-edition Pikachu variants side by side. The card number stays 58/102.</p></div>
              <p className={styles.variantDisclosure}>Each unmodified partner photo links to its own matching eBay destination. We may earn a commission from qualifying purchases. <Link href="/affiliate-disclosure">Affiliate details</Link>.</p>
              <div className={styles.pikachuPhotoGrid}><div><h4>Red cheeks</h4><ProductPhoto id="base1-first-058" placement={`${PLACEMENT}-red-cheeks`} showDisclosure={false} className={styles.variantPhoto} /></div><div><h4>Yellow cheeks</h4><ProductPhoto id="base1-first-058-yellow" placement={`${PLACEMENT}-yellow-cheeks`} showDisclosure={false} className={styles.variantPhoto} /></div></div>
            </div> : null}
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
