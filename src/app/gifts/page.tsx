import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import GiftProductCard from "../../components/GiftProductCard";
import JsonLd from "../../components/JsonLd";
import ShoppingPicks from "../../components/ShoppingPicks";
import EbayListings from "../../components/EbayListings";
import styles from "../../components/GiftGuide.module.css";
import { getVisibleBlogPosts, type BlogPost } from "../../lib/blog";
import { getGiftGuidePosts } from "../../lib/gifts.mjs";
import { pageMetadata } from "../../lib/page-metadata";
import { displayDate } from "../../lib/reports";
import { breadcrumbJsonLd, collectionPageJsonLd, faqPageJsonLd } from "../../lib/structured-data";
import imageRights from "../../../data/image-rights.json";
import giftProducts from "../../../data/gift-products.json";

export const revalidate = 3600;

const title = "Pokémon Christmas Gifts 2026";
const description = "Find Pokémon Christmas gifts for kids and collectors. Compare 30th Celebration boxes, beginner decks, pack counts, delivery checks and last-minute options.";
export const metadata: Metadata = pageMetadata({ title, description, path: "/gifts" });

const anniversaryIds = ["30th-mini-tin", "30th-booster-bundle", "30th-sylveon-box", "30th-greninja-box", "30th-elite-trainer-box", "30th-binder-collection"];
const playerIds = ["battle-academy-2024", "mega-greninja-league-deck"];
const hero = imageRights.images.find((image) => image.file === "/images/blog/visual-collecting/gifts.jpg")!;
const guideOrder = ["pokemon-30th-celebration-gift-guide-2026", "pokemon-gifts-for-kids-2026", "last-minute-pokemon-gifts-2026"];
const faqs = [
  { question: "What is a good Pokémon gift for a beginner?", answer: "For someone who wants to learn to play, start by comparing Battle Academy. The 2024 edition includes three complete decks, a board and tutorials. Booster packs and Elite Trainer Boxes do not provide a complete ready-to-play deck." },
  { question: "Which 30th Celebration gift should I compare first?", answer: "For a small pack-opening gift, compare the two-pack Mini Tin. For packs alone, compare the six-pack Booster Bundle. For a Sylveon or Greninja fan, consider the matching ex Box. The standard Elite Trainer Box adds sleeves and storage to nine packs." },
  { question: "Will a gift ordered online arrive by Christmas?", answer: "Check the seller's handling time and the checkout delivery estimate for your address. A product release date, carrier shipping recommendation or marketplace search result does not guarantee Christmas delivery. Check local pickup or an electronic gift card when time is short." },
];

function PhotoCredit({ image }: { image: (typeof imageRights.images)[number] }) {
  return <><p>{image.caption}</p><p>
    <a href={image.source_url} target="_blank" rel="noopener noreferrer">Original photo</a>{" · "}
    <a href={image.license_url} target="_blank" rel="noopener noreferrer">{image.license}</a>.
    {" "}Cropped to fit this layout.
  </p></>;
}

function GuideCard({ post }: { post: BlogPost }) {
  const credit = imageRights.images.find((image) => image.file === post.heroImage);
  return <article className={styles.guideCard}>
    {post.heroImage ? <Link href={`/blog/${post.slug}`} className={styles.guideImage} aria-label={`Read ${post.title}`}>
      <Image src={post.heroImage} alt={post.heroAlt || post.title} width={720} height={480} unoptimized loading="lazy" />
    </Link> : null}
    <div className={styles.guideBody}>
      <p className={styles.eyebrow}>{displayDate(post.updated || post.date)} · {post.minutes} min read</p>
      <h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3>
      <p>{post.description}</p>
      <Link className={styles.textLink} href={`/blog/${post.slug}`}>Read the guide</Link>
      {credit ? <details className={styles.photoCredit}><summary>Photo credit</summary><PhotoCredit image={credit} /></details> : null}
    </div>
  </article>;
}

export default function GiftsPage() {
  const guides = getGiftGuidePosts(getVisibleBlogPosts()).sort((a: BlogPost, b: BlogPost) => {
    const aOrder = guideOrder.indexOf(a.slug);
    const bOrder = guideOrder.indexOf(b.slug);
    return (aOrder < 0 ? 99 : aOrder) - (bOrder < 0 ? 99 : bOrder);
  });
  return <main id="content" className={styles.page}>
    <JsonLd data={collectionPageJsonLd({ name: title, description, url: "/gifts", items: guides.map((post: BlogPost) => ({ name: post.title, url: `/blog/${post.slug}`, image: post.heroImage })) })} />
    <JsonLd data={breadcrumbJsonLd([{ name: "Satoshi Finds", url: "/" }, { name: "Christmas gift guide", url: "/gifts" }])} />
    <JsonLd data={faqPageJsonLd({ url: "/gifts", faqs })} />

    <section className={`wrap ${styles.hero}`} aria-labelledby="gift-title">
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>THE CHRISTMAS EDIT / 2026</p>
        <h1 id="gift-title">Pokémon gifts.<br /><em>Chosen with care.</em></h1>
        <p className={styles.deck}>For the player, the pack opener, and the person with one favorite Pokémon. Find a gift that fits what they love.</p>
        <div className={styles.actions}>
          <a className={styles.primary} href="#30th-celebration">Compare 30th Celebration gifts</a>
          <Link className={styles.textLink} href="/blog/last-minute-pokemon-gifts-2026">Need a last-minute gift?</Link>
          <Link className={styles.textLink} href="/shop">Browse all gifts and collector supplies</Link>
        </div>
        <p className={styles.checked}>US product facts checked <time dateTime={giftProducts.checked}>December 4, 2026</time>. Check current prices and delivery before buying.</p>
      </div>
      <figure className={styles.heroPhoto}>
        <Image src={hero.file} alt={hero.alt} width={900} height={680} unoptimized preload />
        <figcaption><span>A little help finding their next favorite thing.</span><details><summary>About this photo</summary><PhotoCredit image={hero} /></details></figcaption>
      </figure>
    </section>

    <nav className={`wrap ${styles.chooser}`} aria-label="Choose a Pokémon gift">
      <a href="#play"><span>THE PLAYER</span><strong>Give them a game.</strong><small>Ready-to-play decks and beginner options</small></a>
      <a href="#30th-celebration"><span>THE PACK OPENER</span><strong>Give them a surprise.</strong><small>Compare tins, bundles and boxes</small></a>
      <a href="#character-gifts"><span>THE CHARACTER FAN</span><strong>Know their favorite.</strong><small>Sylveon and Greninja gift boxes</small></a>
      <a href="#budgets"><span>THE GIFT GIVER</span><strong>Make the budget count.</strong><small>Plan the full cost before checkout</small></a>
    </nav>

    <section className={`wrap ${styles.section}`} id="30th-celebration" aria-labelledby="anniversary-title">
      <div className={styles.sectionHead}><div><p className={styles.eyebrow}>THE ANNIVERSARY COLLECTION</p><h2 id="anniversary-title">Six ways to give<br />30th Celebration.</h2></div><Link className={styles.textLink} href="/blog/pokemon-30th-celebration-gift-guide-2026">Read the full box comparison</Link></div>
      <p className={styles.sectionIntro}>Choose the contents that matter to them. These products contain random booster packs and extras; a complete deck is a separate gift.</p>
      <div className={styles.productGrid}>
        {anniversaryIds.map((id) => <div key={id} id={id === "30th-sylveon-box" ? "character-gifts" : `gift-${id}`}><GiftProductCard id={id} placement="gifts-christmas-2026" /></div>)}
      </div>
    </section>

    <section className={`wrap ${styles.section}`} id="play" aria-labelledby="play-title">
      <div className={styles.sectionHead}><div><p className={styles.eyebrow}>FOR PEOPLE WHO WANT TO PLAY</p><h2 id="play-title">A first game.<br />Or their next deck.</h2></div><Link className={styles.textLink} href="/blog/pokemon-gifts-for-kids-2026">Read the parent’s guide</Link></div>
      <p className={styles.sectionIntro}>Experience matters more than the size of the box. Start with guided play for a beginner; choose a more advanced deck for someone who already knows the rules.</p>
      <div className={styles.playerGrid}>{playerIds.map((id) => <GiftProductCard key={id} id={id} placement="gifts-christmas-2026" />)}</div>
      <EbayListings
        kind="starter-games"
        placement="gift-hub"
        title="See what a first game looks like."
        description="Explore Battle Academy boxes on eBay. Editions and contents vary, so check the listing and delivery estimate before choosing a gift."
      />
    </section>

    <div className={`wrap ${styles.section}`}>
      <ShoppingPicks
        ids={["battle-academy", "anniversary-binder", "eclipse-binder"]}
        placement="gift-hub"
        title="More ways to find the right gift."
        description="A starter game, a binder with packs, or a complete album. Match the exact edition and compare the full checkout total and arrival estimate across stores."
      />
    </div>

    <section className={`wrap ${styles.section}`} id="ages" aria-labelledby="recipient-title">
      <div className={styles.sectionHead}><div><p className={styles.eyebrow}>A GIFT THAT FITS THE PERSON</p><h2 id="recipient-title">Ask one good question.</h2></div></div>
      <div className={styles.adviceGrid}>
        <article id="young-kids"><h3>“Do they want to learn?”</h3><p>For a child learning with an adult, compare a guided starter product. Check the age guidance on the exact package and consider their reading level.</p><a className={styles.textLink} href="#play">Compare playable gifts</a></article>
        <article id="tweens"><h3>“Do they love opening packs?”</h3><p>Compare pack counts and the complete checkout cost. Choose the packaging and extras they will use without promising a particular pull.</p><a className={styles.textLink} href="#30th-celebration">Compare pack-opening gifts</a></article>
        <article id="teens"><h3>“Is there a card they really want?”</h3><p>A specific single can be a more personal present. Ask for the card name, set, number, language and condition before choosing a listing.</p><Link className={styles.textLink} href="/blog/how-to-value-pokemon-cards-ebay-sold-listings">Learn to compare exact cards</Link></article>
        <article id="adults"><h3>“What do they already own?”</h3><p>For an established collector, a wishlist helps avoid duplicate accessories or the wrong edition. Check their storage needs before buying a binder.</p><Link className={styles.textLink} href="/blog/best-binders-for-vintage-pokemon-cards">Compare binder options</Link></article>
      </div>
      <p className={styles.note} id="all-ages">These are shopping prompts, not product safety age ratings. Follow the manufacturer’s guidance for the specific item.</p>
    </section>

    <section className={`wrap ${styles.budgetSection}`} id="budgets" aria-labelledby="budget-title">
      <div><p className={styles.eyebrow}>SPEND WITH INTENTION</p><h2 id="budget-title">Your budget is<br />the checkout total.</h2><p>Include the item, shipping and tax. The ideas below are places to start comparing, not promises that a particular product is available at that price.</p><Link className={styles.textLink} href="/tools/buying-cost">Calculate the full buying cost</Link></div>
      <div className={styles.budgetList}>
        <article id="under-25"><strong>Under $25</strong><p>Start with card protection or an affordable favorite-character single. Leave room for shipping.</p><Link className={styles.textLink} href="/shop">Browse protection and storage</Link></article>
        <article id="under-50"><strong>Under $50</strong><p>Compare a complete starter product, a small sealed gift or one carefully chosen card against your limit.</p><a className={styles.textLink} href="#play">Compare starter games</a></article>
        <article id="under-100"><strong>Under $100</strong><p>Compare a larger box with a smaller gift plus useful storage. Pay for extras the recipient actually wants.</p><a className={styles.textLink} href="#30th-celebration">Compare boxes and bundles</a></article>
        <article id="100-plus"><strong>$100 and up</strong><p>Get the exact wishlist first. Compare editions and seller evidence before committing more money.</p><Link className={styles.textLink} href="/blog/how-to-value-pokemon-cards-ebay-sold-listings">Check a wishlist card</Link></article>
      </div>
    </section>

    <section className={`wrap ${styles.section}`} id="guides" aria-labelledby="guides-title">
      <div className={styles.sectionHead}><div><p className={styles.eyebrow}>THE READING LIST</p><h2 id="guides-title">A little research.<br />A better present.</h2></div></div>
      <div className={styles.guideGrid}>{guides.map((post: BlogPost) => <GuideCard key={post.slug} post={post} />)}</div>
    </section>

    <aside className={`wrap ${styles.delivery}`} aria-labelledby="delivery-title">
      <div><p className={styles.eyebrow}>WHEN THE DATE MATTERS</p><h2 id="delivery-title">Check the arrival.<br />Then wrap the plan.</h2><p>Confirm dispatch time and the delivery estimate for your address. For local pickup, wait for the ready-to-collect confirmation. If shipping is uncertain, compare an electronic gift card or give a thoughtful gift note.</p></div>
      <Link className={styles.primary} href="/blog/last-minute-pokemon-gifts-2026">See last-minute gift options</Link>
    </aside>

    <section className={`wrap ${styles.section} ${styles.faqs}`} aria-labelledby="faq-title">
      <p className={styles.eyebrow}>QUESTIONS BEFORE CHECKOUT</p><h2 id="faq-title">Good things to know.</h2>
      {faqs.map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}
      <p className={styles.note}>Independent recommendations based on published product information. Pokémon and related names belong to their respective owners. Satoshi Finds is not affiliated with or endorsed by The Pokémon Company.</p>
    </section>
  </main>;
}
