import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import GiftProductCard from "../../components/GiftProductCard";
import JsonLd from "../../components/JsonLd";
import PackPriceComparison from "../../components/PackPriceComparison";
import VintageGiftShelf from "../../components/VintageGiftShelf";
import styles from "../../components/GiftGuide.module.css";
import { getVisibleBlogPosts, type BlogPost } from "../../lib/blog";
import { getGiftGuidePosts } from "../../lib/gifts.mjs";
import { pageMetadata } from "../../lib/page-metadata";
import { displayDate } from "../../lib/reports";
import { breadcrumbJsonLd, collectionPageJsonLd, faqPageJsonLd } from "../../lib/structured-data";
import imageRights from "../../../data/image-rights.json";
import giftProducts from "../../../data/gift-products.json";

export const revalidate = 3600;

const title = "Pokémon Christmas Gifts for Kids & Adults";
const description = "Find Pokémon Christmas gifts for kids and adult collectors: vintage cards, PSA 7–10 comparisons, sealed packs, beginner games and practical buying guides.";
export const metadata: Metadata = pageMetadata({ title, description, path: "/gifts" });

const anniversaryIds = ["30th-mini-tin", "30th-booster-bundle", "30th-sylveon-box", "30th-greninja-box", "30th-elite-trainer-box", "30th-binder-collection"];
const playerIds = ["battle-academy-2024", "mega-greninja-league-deck"];
const hero = imageRights.images.find((image) => image.file === "/images/blog/pokemon-gifts-for-kids-2026/pokemon-cards-and-sets.jpg")!;
const adultGuide = "/blog/pokemon-gifts-for-adult-collectors";
const packOptions = giftProducts.products.filter((item) => anniversaryIds.includes(item.id) && item.packCount > 0)
  .map((item) => ({ id: item.id, name: item.shortName.replace(/^30th Celebration /, ""), packs: item.packCount }));
const guideOrder = ["vintage-pokemon-christmas-gifts", "psa-7-vs-8-vs-9-vs-10-pokemon-gifts", "vintage-pokemon-booster-pack-buying-guide", "pokemon-gifts-for-kids-2026", "pokemon-gifts-for-adult-collectors", "pokemon-30th-celebration-gift-guide-2026", "last-minute-pokemon-gifts-2026"];
const faqs = [
  { question: "Is a PSA 7, 8 or 9 Pokémon card a good Christmas gift?", answer: "It can be, especially for a vintage card the recipient wants. PSA 7 is Near Mint, PSA 8 is Near Mint–Mint and PSA 9 is Mint. PSA 10 is Gem Mint, but the highest grade is not essential for a thoughtful gift. Match the exact printing, inspect the offered card and compare sales for the same grade. Our vintage gift picks show dated examples and explain the editions." },
  { question: "Should I choose a graded card or a vintage sealed pack for a collector?", answer: "Choose an identified graded card when they want a particular Pokémon or printing. A vintage pack suits someone who values the sealed packaging or knowingly wants an opening experience with unknown contents. Ask whether they intend to keep it sealed. Compare edition, artwork, condition and provenance; a pack's grade or weight does not guarantee a particular card inside. Our vintage pack guide includes dated sales and a discussion of a $1,200–$1,500 budget." },
  { question: "What is a good Pokémon gift for a beginner?", answer: "For someone who wants to learn to play, start by comparing Battle Academy. The 2024 edition includes three complete decks, a board and tutorials. Booster packs and Elite Trainer Boxes do not provide a complete ready-to-play deck." },
  { question: "Which 30th Celebration gift should I compare first?", answer: "For a small pack-opening gift, compare the two-pack Mini Tin. For packs alone, compare the six-pack Booster Bundle. For a Sylveon or Greninja fan, consider the matching ex Box. The standard Elite Trainer Box adds sleeves and storage to nine packs." },
  { question: "What can I give a Pokémon collector who already has a lot of cards?", answer: "Ask for a photo of one empty binder pocket and a reference picture of the card that belongs there. Match the language, number, artwork and finish before comparing offers. If they prefer to pick their own copy, give them a trip to a local card shop together." },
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
      <Image src={post.heroImage} alt={post.heroAlt || post.title} width={720} height={480} sizes="(max-width: 560px) 100vw, (max-width: 800px) 38vw, (max-width: 1200px) 46vw, 550px" loading="lazy" />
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
        <h1 id="gift-title">Pokémon gifts for<br /><em>Christmas 2026.</em></h1>
        <p className={styles.deck}>A vintage favorite in a graded holder, a sealed pack with history, or a first game together. Start with what they enjoy, then compare the exact card, edition and grade.</p>
        <div className={styles.actions}>
          <a className={styles.primary} href="#vintage-gifts">Compare vintage and graded gifts</a>
          <Link className={styles.textLink} href="/blog/pokemon-gifts-for-kids-2026">Choose a gift for a child</Link>
          <Link className={styles.textLink} href={adultGuide}>Choose for an adult collector</Link>
          <Link className={styles.textLink} href="/blog/last-minute-pokemon-gifts-2026">Need a last-minute gift?</Link>
        </div>
        <p className={styles.checked}>US product facts checked <time dateTime={giftProducts.checked}>December 4, 2026</time>. Check current prices and delivery before buying.</p>
      </div>
      <figure className={styles.heroPhoto}>
        <Image src={hero.file} alt={hero.alt} width={hero.width} height={hero.height} sizes="(max-width: 800px) 100vw, 40vw" preload />
        <figcaption><span>Which box would they actually open?</span><details><summary>About this photo</summary><PhotoCredit image={hero} /></details></figcaption>
      </figure>
    </section>

    <nav className={`wrap ${styles.chooser}`} aria-label="Choose a Pokémon gift">
      <a href="#vintage-gifts"><span>THE VINTAGE FAN</span><strong>Choose a vintage favorite.</strong><small>Real card photos, exact editions and PSA grades</small></a>
      <a href="#play"><span>THE PLAYER</span><strong>Give them a game.</strong><small>Ready-to-play decks and beginner options</small></a>
      <a href="#30th-celebration"><span>THE PACK OPENER</span><strong>Give them a surprise.</strong><small>Compare tins, bundles and boxes</small></a>
      <Link href={adultGuide}><span>THE COLLECTOR</span><strong>Fill a binder gap.</strong><small>Match the exact card, printing and condition</small></Link>
      <a href="#price-per-pack"><span>THE GIFT GIVER</span><strong>Compare two offers.</strong><small>Work out what each pack costs</small></a>
    </nav>

    <VintageGiftShelf />

    <section className={`wrap ${styles.section}`} id="ages" aria-labelledby="recipient-title">
      <div className={styles.sectionHead}><div><p className={styles.eyebrow}>A GIFT THAT FITS THE PERSON</p><h2 id="recipient-title">Ask one good question.</h2></div></div>
      <div className={styles.adviceGrid}>
        <article id="young-kids"><h3>“Do they want to learn?”</h3><p>My First Battle gives two beginners 17-card mini decks and a short first game. For a family ready to learn the full game, the 2024 Battle Academy includes three 60-card decks and guided lessons.</p><a className={styles.textLink} href="#play">Compare playable gifts</a></article>
        <article id="tweens"><h3>“Do they love opening packs?”</h3><p>The 30th Celebration Mini Tin has two packs. The Booster Bundle has six. A child who loves opening packs can enjoy either, so count how many openings your budget buys.</p><a className={styles.textLink} href="#30th-celebration">Compare pack-opening gifts</a></article>
        <article id="teens"><h3>“Is there a card they really want?”</h3><p>A specific single can be a more personal present. Ask for the card name, set, number, language and condition before choosing a listing.</p><Link className={styles.textLink} href="/blog/how-to-value-pokemon-cards-ebay-sold-listings">Learn to compare exact cards</Link></article>
        <article id="adults"><h3>“What do they already own?”</h3><p>Ask for a photo of the binder page or a screenshot of the exact card. Two cards can share a name and number while the artwork, edition or foil changes which one belongs in the gap.</p><Link className={styles.textLink} href={adultGuide}>Use the collector’s wishlist</Link></article>
      </div>
      <p className={styles.sectionIntro}><strong>They love Pokémon and have never asked for cards?</strong> Find out which character they would put on their shelf or carry with them. A plush of their favorite can mean more than a sealed box. For an adult who builds models, the <Link href={adultGuide}>collector guide</Link> includes a 587-piece Eevee build and its finished size.</p>
      <p className={styles.note} id="all-ages">If they want to try Pokémon together first, use the free <a href="https://play.pokemon.com/en-us/play-lab/">Pokémon Play Lab</a> or choose a <a href="https://parents.pokemon.com/en-us/">printable activity from Pokémon Parents</a>. Follow the age guidance on the exact product when choosing a physical gift.</p>
    </section>

    <section className={`wrap ${styles.section}`} id="price-per-pack" aria-labelledby="pack-price-title">
      <div className={styles.sectionHead}><div><p className={styles.eyebrow}>PACKS FOR YOUR BUDGET</p><h2 id="pack-price-title">What does each pack actually cost?</h2></div></div>
      <p className={styles.sectionIntro}>Enter the full price for one sealed box or tin from each seller, including shipping and tax. The calculator spreads that total across the packs. Give the binder, promo or tin extra weight only if the recipient wants it.</p>
      <PackPriceComparison options={packOptions} />
      <p className={styles.note}>For example, at a hypothetical $30 delivered, the five-pack Binder Collection costs $6 per pack. A six-pack Booster Bundle at the same total costs $5 per pack. The binder may still be the better gift for someone with a stack of loose cards.</p>
      <p className={styles.note}>Checking a Binder Collection listing? The US retail package contains a nine-pocket binder and five packs. Best Buy identifies it as SKU 6685568. Check who sells the offer and the pickup or delivery terms for your location. <a href="https://www.bestbuy.com/product/pokemon-trading-card-game-30th-celebration-binder-collection/JJG2TL8245/sku/6685568">Check the retailer’s product details</a>.</p>
      <p className={styles.note}>Pokémon says putting a booster in a box or tin does not increase its odds of containing a particular card. <a href="https://support.pokemon.com/hc/en-us/articles/360001024394-What-types-of-Trading-Card-Game-products-are-available">Read Pokémon’s explanation of booster contents</a>.</p>
    </section>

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
    </section>

    <section className={`wrap ${styles.budgetSection}`} id="budgets" aria-labelledby="budget-title">
      <div><p className={styles.eyebrow}>SPEND WITH INTENTION</p><h2 id="budget-title">Your budget is<br />the checkout total.</h2><p>Include the item, shipping and tax. The ideas below are places to start comparing, not promises that a particular product is available at that price.</p><Link className={styles.textLink} href="/tools/buying-cost">Calculate the full buying cost</Link></div>
      <div className={styles.budgetList}>
        <article id="free"><strong>Free</strong><p>Print a Pokémon activity for Christmas morning, or spend an hour helping someone identify cards they already have.</p><a className={styles.textLink} href="https://parents.pokemon.com/en-us/">Get Pokémon’s free activities</a></article>
        <article id="under-25"><strong>Under $25</strong><p>Start with card protection or an affordable favorite-character single. Leave room for shipping.</p><Link className={styles.textLink} href="/collector-supplies">Browse protection and storage</Link></article>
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
