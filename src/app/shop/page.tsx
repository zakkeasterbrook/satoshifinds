import type { Metadata } from "next";
import Link from "next/link";
import { preconnect } from "react-dom";
import JsonLd from "../../components/JsonLd";
import { CategoryBlock, CategoryNav, PaidLinkNote, ShopNotes, ShopRow, StorefrontCard } from "../../components/ShopBlocks";
import ShopFilters from "../../components/ShopFilters";
import ShopSearch from "../../components/ShopSearch";
import styles from "../../components/Shop.module.css";
import { getVisibleBlogPostMeta } from "../../lib/blog";
import { pageMetadata } from "../../lib/page-metadata";
import { getSectionListings, guideForSection, isShopLive, otherCategories, pokemonCategory, sectionAnchor, shopCategories, shopCategoryPath, shopDefaults, shopStorefront, SEARCHABLE } from "../../lib/shop";
import { breadcrumbJsonLd, collectionPageJsonLd } from "../../lib/structured-data";

// ISR: one cached Browse request per row (src/lib/shop.ts). Auctions near their end are
// dropped on the server and hidden again in the browser at their end time.
export const revalidate = 600;

const PATH = "/shop";
const TITLE = "Shop rare cards and sealed product on eBay";
const DESCRIPTION = "Live eBay listings for collectors: graded WOTC holos, sealed Pokémon boxes, modern chase cards, plus One Piece, sports, Magic, Yu-Gi-Oh and Lorcana.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

export default async function ShopPage() {
  const live = isShopLive();
  const [pokemonRows, previews] = await Promise.all([
    Promise.all(pokemonCategory.sections.map((section) => getSectionListings(pokemonCategory, section, shopDefaults.landingLimit))),
    Promise.all(otherCategories.map((category) => getSectionListings(category, category.sections[0], shopDefaults.previewLimit))),
  ]);
  const anyListings = pokemonRows.some((rows) => rows.length > 0) || previews.some((rows) => rows.length > 0);
  if (anyListings) preconnect("https://i.ebayimg.com");
  const visible = new Set(getVisibleBlogPostMeta().map((post) => post.slug));
  const guides = pokemonCategory.sections.map((section) => guideForSection(section, visible)).filter((guide): guide is NonNullable<typeof guide> => Boolean(guide));

  return (
    <main id="content" className="wrap">
      <JsonLd
        data={collectionPageJsonLd({
          name: TITLE,
          description: DESCRIPTION,
          url: PATH,
          items: [
            ...pokemonCategory.sections.map((section) => ({ name: `Pokémon: ${section.title}`, url: `${PATH}#${sectionAnchor(pokemonCategory, section)}` })),
            ...otherCategories.map((category) => ({ name: category.label, url: shopCategoryPath(category) })),
          ],
        })}
      />
      <JsonLd data={breadcrumbJsonLd([{ name: "Satoshi Finds", url: "/" }, { name: "Shop", url: PATH }])} />

      <header className={styles.hero}>
        <div>
          <p className="kicker">THE SATOSHI FINDS SHOP</p>
          <h1>Rare cards, <em>live on eBay.</em></h1>
          <p className={styles.deck}>
            Graded vintage, sealed boxes and modern chase cards, Pok&eacute;mon first, mostly $30 to $500. Cards and sealed product only: no sleeves, binders or cases.
          </p>
          <PaidLinkNote />
        </div>
        <div className={styles.heroAside}>
          <h2>Search eBay for a card, set or grade</h2>
          <ShopSearch options={SEARCHABLE.map(({ slug, label }) => ({ slug, label }))} live={live} />
        </div>
      </header>

      <CategoryNav categories={shopCategories} current="all" />

      <ShopFilters enabled={anyListings}>
        <div className={styles.categoryHead}>
          <p className={styles.eyebrow}>{pokemonCategory.eyebrow}</p>
          <h2>Pok&eacute;mon</h2>
          <p className={styles.rowIntro}>{pokemonCategory.intro} <Link className={styles.guideLink} href={shopCategoryPath(pokemonCategory)}>See every Pok&eacute;mon row →</Link></p>
        </div>
        {pokemonCategory.sections.map((section, index) => (
          <ShopRow key={section.id} category={pokemonCategory} section={section} listings={pokemonRows[index]} guide={guideForSection(section, visible)} priority={index === 0} />
        ))}

        <section className={styles.beyond} aria-labelledby="beyond-title">
          <p className={styles.eyebrow}>BEYOND POK&Eacute;MON</p>
          <h2 id="beyond-title">More categories</h2>
          <p className={styles.beyondIntro}>Each category has its own page with auctions ending soon, singles and sealed product.</p>
          <CategoryNav categories={otherCategories} label="More shop categories" />
          <div className={styles.blocks}>
            {otherCategories.map((category, index) => <CategoryBlock key={category.slug} category={category} listings={previews[index]} />)}
          </div>
        </section>
      </ShopFilters>

      {guides.length > 0 && (
        <section className={styles.guides} aria-labelledby="shop-guides-title">
          <h2 id="shop-guides-title">Check prices before you buy</h2>
          <ul>
            {guides.map((guide) => <li key={guide.href}><Link href={guide.href}><span>Price guide</span>{guide.title}</Link></li>)}
          </ul>
        </section>
      )}

      <StorefrontCard {...shopStorefront} />
      <ShopNotes />
      <p className={styles.notes}>Looking for sleeves, binders or card holders? See our <Link href="/collector-supplies">collector supplies</Link> and <Link href="/buying-guides">buying guides</Link>.</p>
    </main>
  );
}
