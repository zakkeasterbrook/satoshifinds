import Link from "next/link";
import { ebayLink, withEbayPlacement, buildAffiliateLink } from "../lib/affiliates";
import { getProductPhoto, productPhotoLink } from "../lib/product-photos";
import { getShoppingPicks } from "../lib/shopping-picks";
import { shopProducts } from "../lib/shop-products";
import ProductPhoto from "./ProductPhoto";
import styles from "./HomeShoppingPicks.module.css";

const shortlist = [
  { id: "my-first-battle", label: "FOR A FIRST GAME", title: "A first battle together." },
  { id: "30th-binder-collection", label: "FOR THE BINDER BUILDER", title: "Packs and a place for favorites." },
  { id: "30th-elite-trainer-box", label: "FOR THE PACK OPENER", title: "Nine packs and play supplies." },
] as const;

/** Show each product alongside the reason to choose it. */
export default function DecemberGiftDesk({ placement }: { placement: string }) {
  const headingId = `december-gifts-${placement}`;
  const entries = shortlist.flatMap((item) => {
    const product = shopProducts.find((record) => record.id === item.id);
    const photo = getProductPhoto(item.id);
    if (!product || !photo) return [];
    const ebay = withEbayPlacement(ebayLink(product.ebayQuery), `gift-desk-${placement}-${product.id}`);
    const photoLink = productPhotoLink(photo, placement);
    const pick = product.shoppingPickId ? getShoppingPicks([product.shoppingPickId])[0] : undefined;
    const amazon = pick ? buildAffiliateLink("amazon", pick.amazonUrl) : null;
    return [{ item, product, photo, ebay, photoLink, amazon, pick }];
  });
  if (!entries.length) return null;
  const hasEbay = entries.some(({ ebay, photoLink }) => ebay.affiliate || photoLink.affiliate);
  const hasAmazon = entries.some(({ amazon }) => amazon?.affiliate);
  return (
    <section className={`wrap ${styles.section}`} aria-labelledby={headingId}>
      <header className={styles.header}>
        <div><p className={styles.eyebrow}>DECEMBER GIFT DESK</p><h2 id={headingId}>What kind of Pokémon gift would they enjoy?</h2>
          <p className={styles.intro}>Start with <Link href="/blog/vintage-pokemon-christmas-gifts">vintage cards and graded Christmas gifts</Link>, <Link href="/blog/pokemon-gifts-for-kids-2026">the guide for kids</Link> or <Link href="/blog/pokemon-gifts-for-adult-collectors">the guide for adult collectors</Link>. Match the card, edition and grade, or compare the contents and delivered price of a sealed box.</p></div>
        <Link href="/blog/vintage-pokemon-christmas-gifts" className={styles.browse}>Explore vintage Christmas gifts</Link>
      </header>
      {(hasEbay || hasAmazon) && <p className={styles.disclosure}>{hasAmazon ? "As an Amazon Associate I earn from qualifying purchases. " : ""}{hasEbay ? "We may earn a commission from purchases through our eBay links. " : ""}<Link href="/affiliate-disclosure">How our links work</Link>.</p>}
      <p className={styles.swipe}>Swipe to compare three gift ideas.</p>
      <div className={styles.grid} tabIndex={0} role="region" aria-label="Three Christmas gift ideas">
        {entries.map(({ item, product, photo, ebay, amazon, pick }) => (
          <article key={product.id} className={styles.card}>
            <p className={styles.eyebrow}>{item.label}</p><h3>{item.title}</h3><p className={styles.productName}>{product.name}</p>
            <ProductPhoto id={photo.id} placement={`gift-desk-${placement}`} className={styles.photo} showDisclosure={false} captionMode="details" />
            <p className={styles.note}>{product.summary}</p>
            <div className={styles.actions}>
              <Link href={product.guideHref}>Read the guide</Link>
              <a href={ebay.href} rel={ebay.rel} target="_blank" data-growth="product_search" data-product-id={product.id} data-placement={`gift-desk-${placement}`}>Compare eBay listings</a>
              {amazon && <a href={amazon.href} rel={amazon.rel} target="_blank" data-growth={pick?.amazonLinkType === "product" ? "product_view" : "product_search"} data-product-id={product.id} data-placement={`gift-desk-${placement}`}>{pick?.amazonLinkType === "product" ? "View on Amazon" : "Search Amazon"}</a>}
            </div>
          </article>
        ))}
      </div>
      <p className={styles.footer}><Link href="/gifts">See the full gift guide</Link> · <Link href="/collector-supplies">Shop all collector picks</Link>. Check the exact quantity, language, seller and delivery estimate. No purchase is required to enjoy our research.</p>
    </section>
  );
}
