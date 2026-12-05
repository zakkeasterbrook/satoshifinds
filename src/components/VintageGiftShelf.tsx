import Link from "next/link";
import { ebayLink, ebaySoldLink, withEbayPlacement } from "../lib/affiliates";
import { getProductPhoto, productPhotoLink } from "../lib/product-photos";
import { vintageGiftCards, vintageGiftGradeOptions, vintagePackGift } from "../lib/vintage-gifts";
import ProductPhoto from "./ProductPhoto";
import VintageGradeOptions from "./VintageGradeOptions";
import styles from "./VintageGiftShelf.module.css";

export default function VintageGiftShelf({ placement = "gifts-vintage-2026" }: { placement?: string }) {
  const cards = vintageGiftCards.map((card) => ({ card, options: vintageGiftGradeOptions(card, placement) }));
  const packs = withEbayPlacement(ebayLink(vintagePackGift.query), `${placement}-sealed-pack-active`);
  const soldPacks = withEbayPlacement(ebaySoldLink(vintagePackGift.query), `${placement}-sealed-pack-sold`);
  const photoHasAffiliate = [...vintageGiftCards, vintagePackGift].some(({ id }) => {
    const photo = getProductPhoto(id);
    return photo ? productPhotoLink(photo, placement).affiliate : false;
  });
  const hasAffiliate = photoHasAffiliate || packs.affiliate || soldPacks.affiliate
    || cards.some(({ options }) => options.some(({ listings, sold }) => listings.affiliate || sold.affiliate));

  return <section className={`wrap ${styles.section}`} id="vintage-gifts" aria-labelledby="vintage-gifts-title">
    <header className={styles.header}>
      <div>
        <p className={styles.eyebrow}>FOR THE VINTAGE COLLECTOR</p>
        <h2 id="vintage-gifts-title">A favorite Pokémon.<br />A card with history.</h2>
        <p className={styles.intro}>Choose the exact printing, then compare PSA 7, 8, 9 or 10. These four starting points range from original-era Pikachu to a Charizard splurge.</p>
      </div>
      <div className={styles.guideLinks}>
        <Link href="/blog/vintage-pokemon-christmas-gifts">Read all eight vintage gift picks</Link>
        <Link href="/blog/psa-7-vs-8-vs-9-vs-10-pokemon-gifts">Understand grades and premium labels</Link>
      </div>
    </header>

    <nav className={styles.quickLinks} aria-label="Jump to a vintage gift">
      <p>Jump to a favorite</p>
      <ul>
        {cards.map(({ card }) => <li key={card.id}>
          <a href={`#${card.id}`} aria-label={`Jump to ${card.name}: ${card.identity}`}>{card.name}</a>
        </li>)}
        <li><a href="#vintage-sealed-packs">Sealed vintage packs</a></li>
      </ul>
    </nav>

    {hasAffiliate && <p className={styles.disclosure}>We may earn a commission from purchases through our eBay links. <Link href="/affiliate-disclosure">How our links work</Link>.</p>}
    <p className={styles.photoNote}><strong>Photo guide:</strong> the four card photos are ungraded catalog references to identify the artwork and printing. They do not show the graded copies for sale. Use each grade selector for graded listings.</p>

    <div className={styles.grid}>
      {cards.map(({ card, options }) => <article key={card.id} id={card.id} className={styles.card} aria-label={`${card.name}: ${card.identity}`} tabIndex={-1}>
        <header className={styles.cardHeader}>
          <h3>{card.name}</h3>
          <p className={styles.identity}>{card.identity}</p>
        </header>
        <ProductPhoto id={card.id} placement={placement} className={styles.photo} captionMode="details" showDisclosure={false} linkLabel="View ungraded catalog reference on eBay" />
        <div className={styles.cardBody}>
          <p className={styles.reason}>{card.reason}</p>
          <div className={styles.priceReference}>
            <p className={styles.referenceLabel}>Selected reported sales · PSA {card.referenceGrade}</p>
            <p className={styles.referencePrice}>{card.referencePrices} <span>USD</span></p>
            <p className={styles.referenceDetails}>{card.referenceDates}. Historical examples; shipping and tax may be extra. <a href={card.referenceSource} target="_blank" rel="noopener noreferrer">PSA sales reference</a>.</p>
          </div>
          <VintageGradeOptions productId={card.id} productName={card.name} placement={placement} referenceGrade={card.referenceGrade} options={options} />
        </div>
      </article>)}
    </div>

    <p className={styles.searchNote}>These searches can include mismatched editions, grades or misleading titles. Match the actual card and holder, check its certification, and inspect the seller’s photographs. Sold filters can hide an accepted Best Offer amount. <Link href="/blog/how-to-verify-psa-graded-pokemon-cards-before-buying">Use the buying checklist</Link>.</p>

    <article className={styles.packPath} id="vintage-sealed-packs" aria-labelledby="sealed-gift-title" tabIndex={-1}>
      <div className={styles.packPhoto}>
        <ProductPhoto id={vintagePackGift.id} placement={`${placement}-sealed`} className={styles.photo} captionMode="details" showDisclosure={false} />
      </div>
      <div className={styles.packCopy}>
        <p className={styles.eyebrow}>A SEALED COLLECTOR GIFT</p>
        <h3 id="sealed-gift-title">Would they keep a vintage pack sealed?</h3>
        <p>Start with that question. Compare Jungle, Fossil, Team Rocket and Base Set by edition, artwork, condition and provenance. Our guide also covers Legendary Collection and what a $1,200–$1,500 budget can mean.</p>
        <p className={styles.packNote}>The photo identifies an English Base Set Unlimited pack with Charizard artwork. It does not establish any seller’s pack condition, authenticity, contents or price. A pack’s grade does not promise graded cards inside.</p>
        <Link className={styles.packGuide} href={vintagePackGift.guideHref}>Read the vintage pack buying guide</Link>
        <div className={styles.packActions}>
          <a href={packs.href} rel={packs.rel} target="_blank" data-growth="product_search" data-product-id={vintagePackGift.id} data-placement={`${placement}-sealed-active`}>Compare this Base Set pack</a>
          <a href={soldPacks.href} rel={soldPacks.rel} target="_blank" data-growth="product_sold_search" data-product-id={vintagePackGift.id} data-placement={`${placement}-sealed-sold`}>Review sold packs</a>
        </div>
      </div>
    </article>
  </section>;
}
