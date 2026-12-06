import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "../../components/JsonLd";
import ProductPhoto from "../../components/ProductPhoto";
import ShopExplorer from "../../components/ShopExplorer";
import { buildAffiliateLink, ebayLink, withEbayPlacement } from "../../lib/affiliates";
import { pageMetadata } from "../../lib/page-metadata";
import { getProductPhoto, productPhotoLink, type ProductPhotoRecord } from "../../lib/product-photos";
import { shopCategories, shopProducts, type ShopProduct } from "../../lib/shop-products";
import { getShoppingPicks } from "../../lib/shopping-picks";
import { breadcrumbJsonLd, collectionPageJsonLd } from "../../lib/structured-data";
import styles from "./shop.module.css";

export const revalidate = 3600;
const title = "Collector Supplies & Pokémon Gift Picks";
const description = "Browse Pokémon gifts, binders, sleeves, card holders, grading supplies and One Piece picks. Compare product photos, related guides and current retailer offers.";

export const metadata: Metadata = pageMetadata({ title, description, path: "/collector-supplies" });

function ShopProductCard({ product, photo }: { product: ShopProduct; photo?: ProductPhotoRecord }) {
  const category = shopCategories.find((item) => item.id === product.category);
  const comparison = withEbayPlacement(ebayLink(product.ebayQuery), `shop-search-${product.id}`);
  const pick = product.shoppingPickId ? getShoppingPicks([product.shoppingPickId])[0] : undefined;
  const amazon = pick ? buildAffiliateLink("amazon", pick.amazonUrl) : undefined;

  return (
    <article className={styles.card} aria-labelledby={`shop-title-${product.id}`}>
      <header className={styles.cardHeader}>
        <p className={styles.category}>{category?.label}</p>
        <h3 id={`shop-title-${product.id}`}>{product.name}</h3>
        <p className={styles.purpose}>{product.summary}</p>
      </header>
      {photo ? <ProductPhoto id={product.id} name={product.name} placement="shop" className={styles.photo} compact showDisclosure={false} /> : null}
      <div className={styles.cardActions}>
        {!photo && product.officialPhotoUrl ? (
          <a href={product.officialPhotoUrl} target="_blank" rel="noopener noreferrer" className={styles.guideLink}>
            View the manufacturer’s product photos
          </a>
        ) : null}
        <div className={styles.merchants}>
          {!photo?.catalogSearchQuery && <a
            href={comparison.href}
            rel={comparison.rel}
            target="_blank"
            className={styles.comparison}
            aria-label={`Compare eBay listings for ${product.name} (opens a new tab)`}
            data-growth="product_search"
            data-product-id={product.id}
            data-placement="shop"
          >{photo ? "Compare other eBay listings" : "Compare listings on eBay"}</a>}
          {amazon && pick ? (
            <a
              href={amazon.href}
              rel={amazon.rel}
              target="_blank"
              className={styles.amazon}
              aria-label={`${pick.amazonLinkType === "product" ? "View" : "Search for"} ${pick.name} on Amazon (opens a new tab)`}
              data-growth={pick.amazonLinkType === "product" ? "product_view" : "product_search"}
              data-product-id={product.id}
              data-placement="shop"
            >{pick.amazonLinkType === "product" ? "View on Amazon" : "Search Amazon"}</a>
          ) : null}
        </div>
        <Link href={product.guideHref} className={styles.guideLink}>{product.guideLabel}<span aria-hidden="true"> →</span></Link>
      </div>
    </article>
  );
}

export default function ShopPage() {
  const entries = shopProducts.flatMap((product) => {
    const photo = getProductPhoto(product.id);
    return photo || product.officialPhotoUrl ? [{ product, photo }] : [];
  });
  const hasEbayAffiliates = entries.some(({ product, photo }) =>
    photo ? productPhotoLink(photo, "shop").affiliate : ebayLink(product.ebayQuery).affiliate);
  const hasAmazonAffiliates = entries.some(({ product }) => {
    if (!product.shoppingPickId) return false;
    const pick = getShoppingPicks([product.shoppingPickId])[0];
    return buildAffiliateLink("amazon", pick.amazonUrl).affiliate;
  });
  const items = entries.map(({ product, photo }) => ({
    id: product.id,
    category: product.category,
    searchText: [product.name, product.summary, product.id, photo?.brand, photo?.model, photo?.variant].filter(Boolean).join(" "),
    card: <ShopProductCard key={product.id} product={product} photo={photo} />,
  }));

  return (
    <main id="content" className={styles.page}>
      <JsonLd data={breadcrumbJsonLd([{ name: "Satoshi Finds", url: "/" }, { name: "Collector supplies", url: "/collector-supplies" }])} />
      <JsonLd data={collectionPageJsonLd({
        name: title,
        description,
        url: "/collector-supplies",
        items: entries.map(({ product, photo }) => ({ name: product.name, url: `/shop#shop-${product.id}`, image: photo?.src })),
      })} />
      <div className={`wrap ${styles.inner}`}>
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Collector supplies</span></nav>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>THE COLLECTOR’S SHORTLIST</p>
          <h1>Find what fits<br /><em>your collection.</em></h1>
          <p className={styles.deck}>Games, gifts and card supplies from our guides. Choose a purpose, compare the product, and check the exact offer before you buy.</p>
          <nav className={styles.contextLinks} aria-label="Help with your choice">
            <Link href="/shop">Shop live card listings</Link>
            <Link href="/gifts">Find a Pokémon gift</Link>
            <Link href="/buying-guides">Read the buying guides</Link>
            <Link href="/tools/buying-cost">Work out the full cost</Link>
          </nav>
        </header>
        <aside className={styles.shoppingNote} aria-label="About these shopping links">
          <p>The label below each photo tells you whether it opens a product page, an individual offer or a search for the pictured model. Check the model, quantity, condition and delivery estimate on eBay.</p>
          {hasEbayAffiliates || hasAmazonAffiliates ? (
            <p className={styles.disclosure}>
              {hasAmazonAffiliates ? "As an Amazon Associate I earn from qualifying purchases. " : ""}
              {hasEbayAffiliates ? `We may ${hasAmazonAffiliates ? "also " : ""}earn a commission from purchases through eBay links. ` : ""}
              <Link href="/affiliate-disclosure">Affiliate disclosure</Link>.
            </p>
          ) : null}
          <p className={styles.photoNote}>Product photos load from eBay as you browse. <Link href="/privacy">Privacy details</Link>.</p>
        </aside>
        <ShopExplorer categories={shopCategories} items={items} />
      </div>
    </main>
  );
}
