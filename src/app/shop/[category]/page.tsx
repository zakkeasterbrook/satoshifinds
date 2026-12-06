import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { preconnect } from "react-dom";
import JsonLd from "../../../components/JsonLd";
import { CategoryNav, PaidLinkNote, ShopNotes, ShopRow, StorefrontCard } from "../../../components/ShopBlocks";
import ShopFilters from "../../../components/ShopFilters";
import ShopSearch from "../../../components/ShopSearch";
import styles from "../../../components/Shop.module.css";
import { getVisibleBlogPostMeta } from "../../../lib/blog";
import { pageMetadata } from "../../../lib/page-metadata";
import { getSectionListings, getShopCategory, guideForSection, isShopLive, sectionAnchor, shopCategories, shopCategoryPath, shopDefaults, shopStorefront, SEARCHABLE } from "../../../lib/shop";
import { breadcrumbJsonLd, collectionPageJsonLd } from "../../../lib/structured-data";

export const revalidate = 600;
export const dynamicParams = false;

export function generateStaticParams() {
  return shopCategories.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const category = getShopCategory((await params).category);
  if (!category) return {};
  return pageMetadata({ title: category.title, description: category.description, path: shopCategoryPath(category) });
}

export default async function ShopCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const category = getShopCategory((await params).category);
  if (!category) notFound();
  const path = shopCategoryPath(category);
  const rows = await Promise.all(category.sections.map((section) => getSectionListings(category, section, shopDefaults.categoryLimit)));
  const anyListings = rows.some((items) => items.length > 0);
  if (anyListings) preconnect("https://i.ebayimg.com");
  const visible = new Set(getVisibleBlogPostMeta().map((post) => post.slug));

  return (
    <main id="content" className="wrap">
      <JsonLd
        data={collectionPageJsonLd({
          name: category.title,
          description: category.description,
          url: path,
          items: category.sections.map((section) => ({ name: section.title, url: `${path}#${sectionAnchor(category, section)}` })),
        })}
      />
      <JsonLd data={breadcrumbJsonLd([{ name: "Satoshi Finds", url: "/" }, { name: "Shop", url: "/shop" }, { name: category.label, url: path }])} />

      <header className={styles.hero}>
        <div>
          <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/shop">Shop</Link> / <span aria-current="page">{category.label}</span></nav>
          <p className="kicker">{category.eyebrow}</p>
          <h1>{category.label}, <em>live on eBay.</em></h1>
          <p className={styles.deck}>{category.intro} Cards and sealed product only: no sleeves, binders or cases.</p>
          <PaidLinkNote />
        </div>
        <div className={styles.heroAside}>
          <h2>Search {category.label} on eBay</h2>
          <ShopSearch options={SEARCHABLE.map(({ slug, label }) => ({ slug, label }))} live={isShopLive()} defaultCategory={category.slug} />
          {category.hub && <p className={styles.searchNote}>Our research: <Link className={styles.guideLink} href={category.hub}>{category.label} archive →</Link></p>}
        </div>
      </header>

      <CategoryNav categories={shopCategories} current={category.slug} />

      <ShopFilters enabled={anyListings}>
        {category.sections.map((section, index) => (
          <ShopRow key={section.id} category={category} section={section} listings={rows[index]} guide={guideForSection(section, visible)} priority={index === 0} />
        ))}
      </ShopFilters>

      <StorefrontCard {...shopStorefront} />
      <ShopNotes />
    </main>
  );
}
