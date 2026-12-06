import Link from "next/link";
import { buildAffiliateLink } from "../lib/affiliates";
import { getProductPhoto, productPhotoLink } from "../lib/product-photos";
import { getShoppingPicks } from "../lib/shopping-picks";
import { shopProducts } from "../lib/shop-products";
import ProductPhoto from "./ProductPhoto";
import styles from "./HomeShoppingPicks.module.css";

const featured = [
  { id: "battle-academy", label: "LEARN TO PLAY", title: "A first game together.", note: "Guided play with three decks. Match the 2024 edition with Armarouge, Pikachu and Darkrai." },
  { id: "eclipse-binder", label: "ORGANIZE THE COLLECTION", title: "A place for their favorites.", note: "A complete album for standard cards. Check the sleeve fit, capacity and colour before choosing." },
  { id: "ultra-pro-penny", label: "PROTECT STANDARD CARDS", title: "Start with a soft sleeve.", note: "100 soft sleeves for standard cards. This sleeve format does not fit 9-pocket binder pages." },
] as const;

export default function HomeShoppingPicks() {
  const placement = "home-shortlist";
  const entries = featured.flatMap((item) => {
    const [pick] = getShoppingPicks([item.id]);
    const photo = getProductPhoto(item.id);
    if (!photo) return [];
    return [{ item, pick, photo, amazon: buildAffiliateLink("amazon", pick.amazonUrl), ebay: productPhotoLink(photo, placement) }];
  });
  const hasAmazon = entries.some(({ amazon }) => amazon.affiliate);
  const hasEbay = entries.some(({ ebay }) => ebay.affiliate);

  return (
    <section className={`wrap ${styles.section}`} id="shop-the-finds" aria-labelledby="home-shopping-title">
      <header className={styles.header}>
        <div><p className={styles.eyebrow}>SHOP THE FINDS</p><h2 id="home-shopping-title">Start with a useful find.</h2><p className={styles.intro}>A first game, a card album, or everyday protection. Compare the product, then use the guide to check the fit.</p></div>
        <Link className={styles.browse} href="/collector-supplies">Browse all {shopProducts.length} collector picks</Link>
      </header>
      {(hasAmazon || hasEbay) && <p className={styles.disclosure}>{hasAmazon ? "As an Amazon Associate I earn from qualifying purchases. " : ""}{hasEbay ? `We may ${hasAmazon ? "also " : ""}earn a commission through eBay links. ` : ""}<Link href="/affiliate-disclosure">How our links work</Link>.</p>}
      <p className={styles.swipe}>Swipe to explore the three picks, or browse the full selection.</p>
      <div className={styles.grid} tabIndex={0} role="region" aria-label="Three useful collector picks">
        {entries.map(({ item, pick, photo, amazon }) => (
          <article className={styles.card} key={photo.id}>
            <p className={styles.eyebrow}>{item.label}</p>
            <h3>{item.title}</h3>
            <p className={styles.productName}>{pick.name}</p>
            <ProductPhoto id={photo.id} placement={placement} className={styles.photo} showDisclosure={false} />
            <p className={styles.note}>{item.note}</p>
            <div className={styles.actions}>
              <a href={amazon.href} rel={amazon.rel} target="_blank" data-growth={pick.amazonLinkType === "product" ? "product_view" : "product_search"} data-product-id={photo.id} data-placement={placement} aria-label={`${pick.amazonLinkType === "product" ? "View on" : "Search"} Amazon: ${pick.name} (opens in a new tab)`}>{pick.amazonLinkType === "product" ? "View on Amazon" : "Search Amazon"}</a>
              <Link href={pick.guideHref}>Read the buying guide</Link>
            </div>
          </article>
        ))}
      </div>
      <p className={styles.footer}>Looking for a gift? <Link href="/gifts">Compare Pokémon gift ideas</Link>. Check the retailer for the current price, contents and delivery estimate.</p>
    </section>
  );
}
