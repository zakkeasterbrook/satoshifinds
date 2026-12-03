import Link from "next/link";
import type { CSSProperties } from "react";
import anatomy from "../../../data/base-set/product-anatomy.json";
import cardData from "../../../data/base-set/cards.json";
import { ebayLink, ebaySoldLink, withEbayPlacement } from "../../lib/affiliates";
import { getProductPhoto, productPhotoLink } from "../../lib/product-photos";
import ProductPhoto from "../ProductPhoto";
import styles from "./ProductAnatomy.module.css";

// Representative designs illustrate the documented categories, never a predicted pack.
const exampleNumbers: Record<string, number[]> = {
  common: [44, 46, 63, 58, 43],
  uncommon: [24, 30, 42],
  energy: [98, 102],
  rare: [17],
};
const holoExampleNumber = 4;
const cardByNumber = new Map(cardData.map((card) => [card.number, card]));

function CardExample({ number }: { number: number }) {
  const card = cardByNumber.get(number);
  if (!card) return null;
  const photo = getProductPhoto(card.photoId);
  if (!photo) return null;
  const placement = `base-set-anatomy-example-${number}`;
  const source = productPhotoLink(photo, placement);
  return <div className={styles.cardExample} data-example-card={number}>
    <a className={styles.examplePhoto} href={source.href} target="_blank" rel={source.rel} style={{ "--example-native-width": `${photo.width}px`, "--example-native-height": `${photo.height}px` } as CSSProperties} aria-label={`View the pictured ${card.name}, ${number}/102, on eBay (opens in a new tab)`} data-product-photo={photo.id} data-product-id={photo.id} data-growth="product_photo" data-placement={placement}>
      <span className={styles.exampleFrame}>
        {/* Full approved source photograph, contained and never enlarged past its registered dimensions. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
      </span>
      <span className={styles.photoSource}>eBay source ↗</span>
    </a>
    <strong className={styles.exampleName}>{card.name}</strong>
    <span className={styles.exampleNumber}>{number}/102</span>
    <a className={styles.readCard} href={`#card-${String(number).padStart(3, "0")}`} aria-label={`Read the full ${card.name} card explanation`}>Read this card</a>
  </div>;
}

function PackCountPhotos({ count }: { count: number }) {
  const photo = getProductPhoto("base1-package-pack-blastoise");
  if (!photo) return null;
  const placement = "base-set-anatomy-counted-wrapper";
  const source = productPhotoLink(photo, placement);
  return <figure className={styles.packCountFigure}>
    <a className={styles.packCountLink} href={source.href} target="_blank" rel={source.rel} style={{ "--pack-native-width": `${photo.width}px`, "--pack-native-height": `${photo.height}px` } as CSSProperties} aria-label={`View the photographed Blastoise wrapper on eBay. Its image is repeated ${count} times to illustrate the pack count; the linked offer is not for this illustrated group.`} data-product-photo={photo.id} data-product-id={photo.id} data-growth="product_photo" data-placement={placement}>
      <ol className={styles.packGrid} aria-label={`${count} packs, counted with one repeated reference photograph`}>
        {Array.from({ length: count }, (_, index) => <li className={styles.packCell} key={index}>
          {/* These are repetitions of one source photograph, not 36 separate offers. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.src} alt="" width={photo.width} height={photo.height} loading="lazy" decoding="async" />
          <span>{String(index + 1).padStart(2, "0")}</span>
        </li>)}
      </ol>
      <span className={styles.packSource}>View the photographed wrapper on eBay ↗</span>
    </a>
    <figcaption className={styles.diagramCaption}>One real wrapper photograph repeated {count} times to make the count visible. This is an illustration of quantity, not the contents, artwork mix or arrangement of a particular box. The link opens the single photographed wrapper’s source.</figcaption>
  </figure>;
}

function Source({ id, children }: { id: string; children?: React.ReactNode }) {
  const source = anatomy.sources.find((item) => item.id === id);
  if (!source) return null;
  return <a href={source.url} target="_blank" rel="noopener noreferrer">{children || source.label}</a>;
}

function ShoppingLinks({ object }: { object: "box" | "pack" }) {
  const query = anatomy.shoppingQueries[object];
  const buy = withEbayPlacement(ebayLink(query), `base-set-anatomy-${object}-active`);
  const sold = withEbayPlacement(ebaySoldLink(query), `base-set-anatomy-${object}-sold`);
  return <nav className={styles.shopping} aria-label={`Compare booster ${object} listings`}>
    <a href={buy.href} target="_blank" rel={buy.rel}>Browse {object === "box" ? "boxes" : "packs"} on eBay</a>
    <a href={sold.href} target="_blank" rel={sold.rel}>Compare sold {object === "box" ? "boxes" : "packs"}</a>
  </nav>;
}

/** Server-rendered objects and native controls; no simulated inventory or pack opening. */
export default function ProductAnatomy() {
  const figures = anatomy.figures;
  const boxPhoto = getProductPhoto(anatomy.photos.box);
  const slots = anatomy.packGroups.flatMap((group) => Array.from({ length: group.count }, (_, index) => ({ ...group, cardNumber: exampleNumbers[group.id][index], key: `${group.id}-${index}` })));

  return <section className={styles.anatomy} id="product-anatomy" aria-labelledby="product-anatomy-title" data-product-anatomy>
    <header className={styles.heading}>
      <div><p className={styles.eyebrow}>The physical collection · English · 1999</p><h2 id="product-anatomy-title">One box.<br /><em>Thirty-six possibilities.</em></h2></div>
      <p>Before the auctions, the grades and the glass cases, there was a box on a shop counter. Here is what it held—and what the packaging can actually tell us.</p>
    </header>

    <div className={styles.boxStage}>
      <div className={styles.objectPanel}>
        <p className={styles.objectLabel}>THE BOOSTER DISPLAY</p>
        <h3>The real retail object</h3>
        {boxPhoto && <ProductPhoto id={boxPhoto.id} name="English first-edition Base Set booster box, offered as factory sealed" placement="base-set-anatomy-box" showDisclosure={false} className={styles.boxPhoto} />}
        <p className={styles.objectNote}>A pictured marketplace specimen. Its source describes it as factory sealed; the photograph alone does not establish its seal history or contents.</p>
        <ShoppingLinks object="box" />
      </div>
      <div className={styles.countPanel}>
        <div className={styles.countHeading}><p className={styles.eyebrow}>Count the packs</p><p><strong>{figures.packsPerBox.value}</strong><span>packs in a retail display</span></p></div>
        <PackCountPhotos count={figures.packsPerBox.value} />
        <p className={styles.equation}><strong>36</strong><span>packs</span><b aria-hidden="true">×</b><strong>11</strong><span>cards</span><b aria-hidden="true">=</b><strong>396</strong><span>cards</span></p>
        <p className={styles.sourceLine}>Documented in <Source id="heritage-box">Heritage’s first-edition box catalogue</Source>. Repeated cards mean a box is not a complete-set guarantee.</p>
      </div>
    </div>

    <details className={styles.boxDetails}>
      <summary>Study the printed panels and wrapping</summary>
      <p>These are separate marketplace specimens, each linked to its own source. They are not additional views of one authenticated box.</p>
      <div className={styles.detailPhotos}>{anatomy.photos.boxDetails.map((id) => <ProductPhoto key={id} id={id} placement={`base-set-anatomy-${id}`} showDisclosure={false} className={styles.detailPhoto} />)}</div>
      <p>Look at the edition printing, all box faces, seams, corners and the wrapping together. Heritage describes its documented example in original shrink-wrap; a similar-looking photograph does not transfer that provenance to another box. <Source id="heritage-box">Examine the documented auction object</Source>.</p>
    </details>

    <section className={styles.packSection} aria-labelledby="pack-anatomy-title">
      <header className={styles.sectionHeading}><p className={styles.eyebrow}>THE ELEVEN-CARD PACK</p><h3 id="pack-anatomy-title">The rare card was only one part of the story.</h3><p>Five commons. Three uncommons. Two Basic Energy. One rare slot. A holographic rare replaces the non-holo rare in that last category. <Source id="psa-composition">PSA’s composition reference</Source>.</p></header>
      <div className={styles.packModel}>
        <label className={styles.holoSwitch}><input type="checkbox" aria-describedby="rare-slot-example-note" /><span>Show a pack with a holo rare</span><small>Swap the Beedrill example for Charizard. The total stays eleven.</small></label>
        <p className={styles.photoModelIntro}>Real card photographs make the categories visible. These eleven designs are illustrative choices, not a pack we opened or a prediction of what you will pull.</p>
        <ol className={styles.slots} aria-label="Eleven card slots grouped by category">
          {slots.map((slot) => <li key={slot.key} className={styles.slot} data-category={slot.id}>
            {slot.id === "rare" ? <>
              <div className={styles.nonHoloLabel}><span className={styles.categoryLabel}>★ Non-holo rare</span><CardExample number={slot.cardNumber} /></div>
              <div className={styles.holoLabel}><span className={styles.categoryLabel}>★ Holo rare</span><CardExample number={holoExampleNumber} /></div>
            </> : <><span className={styles.categoryLabel}>{slot.id !== "energy" ? <span aria-hidden="true">{slot.symbol} </span> : null}{slot.name}</span><CardExample number={slot.cardNumber} /></>}
          </li>)}
        </ol>
        <p className={styles.exampleOutcome} id="rare-slot-example-note"><span className={styles.nonHoloLabel}>This example: eleven cards, one non-holo rare, zero holos.</span><span className={styles.holoLabel}>This example: eleven cards, one holo rare, zero additional rare cards.</span></p>
        <p className={styles.diagramCaption}>Grouped by category, not physical card order. Basic Energy has no rarity symbol. The holo, when present, replaces the non-holo rare. Each photograph opens its matching eBay source; “Read this card” opens the museum’s full inspector. We may earn a commission from qualifying purchases.</p>
        <div className={styles.compositionKey}>{anatomy.packGroups.map((group) => <p key={group.id}><strong>{group.count}</strong><span>{group.plural}</span></p>)}</div>
      </div>
      <div className={styles.holoFacts}>
        <div><p className={styles.largeFigure}>0 or 1</p><h4>Holo in a normal pack</h4><p>The holo occupies the rare slot. It is not an extra twelfth card. There is no reverse-holo slot in this release. <Source id="psa-composition">Pack structure</Source> · <Source id="heritage-reverse">Later reverse-holo format</Source>.</p></div>
        <div><p className={styles.largeFigure}>≈ 1 in 3</p><h4>The historical holo rate</h4><p>Wizards gave approximate odds of one holo per 33 cards. With eleven cards in a pack, that corresponds to roughly one pack in three. It does not promise a holo in every third pack or establish the odds for a pack selected, weighed or resold today. <Source id="wizards-booster">Original publisher specification</Source>.</p></div>
        <div><p className={styles.largeFigure}>≈ 12</p><h4>Expected holos per box</h4><p>36 packs × approximately ⅓ gives an expectation of about twelve. The rate is approximate and does not guarantee a box’s count, a named holo or a complete set. <Source id="wizards-booster">Basis for the calculation</Source>.</p></div>
      </div>
      <aside className={styles.machamp}><span className={styles.machampCount}>16 <span>→</span> 15</span><div><h4>Sixteen set holos. Fifteen normal booster holo designs.</h4><p>Machamp is the exception: its retail holo came through starter products, not ordinary boosters. Subtract it from the sixteen set holos to understand the booster pool. These counts do not establish equal odds for each design. <Source id="wizards-checklist">Original checklist</Source> · <Source id="cgc-machamp">CGC’s distribution explanation</Source>.</p></div></aside>
    </section>

    <section className={styles.wrapperSection} aria-labelledby="wrapper-art-title">
      <header className={styles.sectionHeading}><p className={styles.eyebrow}>THE THREE WRAPPER ARTWORKS</p><h3 id="wrapper-art-title">The picture is a promise of adventure.</h3><p>Charizard, Blastoise and Venusaur form the <Source id="heritage-wrapper-art">three-artwork wrapper set</Source>. The character outside does not guarantee that character inside. <Source id="wizards-faq">Wizards answered that question in 1999</Source>.</p></header>
      <div className={styles.wrapperGrid}>{anatomy.photos.packs.map((pack) => <div key={pack.photoId} className={styles.wrapper}><h4>{pack.name}</h4><ProductPhoto id={pack.photoId} placement={`base-set-anatomy-${pack.name.toLowerCase()}`} showDisclosure={false} className={styles.packPhoto} /><p>{pack.note}</p></div>)}</div>
      <p className={styles.wrapperRule}><strong>Read the whole wrapper.</strong> PSA places the genuine first-edition Base Set mark at the lower right and its red Trading Card Game banner near the bottom. A stamped wrapper with the banner near the top belongs to the Unlimited stamp-error category. <Source id="psa-wrapper">Compare PSA’s photographed wrapper guide</Source>.</p>
      <ShoppingLinks object="pack" />
    </section>

    <section className={styles.measurements} aria-labelledby="product-measurements-title">
      <header className={styles.sectionHeading}><p className={styles.eyebrow}>SIZE, FIT & THE LIMITS OF THE RECORD</p><h3 id="product-measurements-title">Measure the object, not its display case.</h3></header>
      <div className={styles.measurementTable}><table><caption>Measurements and scope · reviewed December 3, 2026</caption><thead><tr><th scope="col">Object</th><th scope="col">Measurement</th><th scope="col">What the evidence supports</th></tr></thead><tbody>
        <tr><th scope="row">1999 English first-edition booster box</th><td>Not verified</td><td>{anatomy.dimensions.box.note}</td></tr>
        <tr><th scope="row">Original sealed booster pack</th><td>Not verified</td><td>{anatomy.dimensions.pack.note}</td></tr>
        <tr><th scope="row">Pokémon card reference size</th><td>63 × 88 mm</td><td><Source id="tcgplayer-size">TCGplayer’s conditioning standard</Source>, page 9. A reference for card size, not a factory-tolerance statement or measurement of a particular 1999 specimen.</td></tr>
        <tr><th scope="row">Example acrylic display case</th><td>78.25 × 125.75 × 140 mm<br /><small>INNER SPACE ONLY</small></td><td><Source id="ultrapro-case">Ultra PRO’s published interior dimensions</Source>. This is a modern accessory specification, not the size of a first-edition box or a verified fit recommendation.</td></tr>
        <tr><th scope="row">Original shipping carton</th><td>Not verified</td><td>{anatomy.dimensions.shippingCase.note}</td></tr>
      </tbody></table></div>
      <p className={styles.measurementNote}>A direct measurement of a documented original box—width, depth and height at its widest points, with photographs and the wrap condition recorded—would improve this reference. We have not substituted an acrylic case, a modern box or an Unlimited listing for that missing measurement.</p>
    </section>

    <footer className={styles.footer}><p>Product research reviewed <time dateTime={anatomy.reviewedAt}>December 3, 2026</time>. Counts are sourced; holo expectations are calculated from approximate historical odds; unverified measurements remain unfilled.</p><p>Photographs open their matching eBay sources. Shopping links are marketplace searches, not authenticated offers. We may earn a commission from qualifying purchases. <Link href="/affiliate-disclosure">Affiliate disclosure</Link>.</p></footer>
  </section>;
}
