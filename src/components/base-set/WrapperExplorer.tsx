import anatomy from "../../../data/base-set/product-anatomy.json";
import { ebayLink, ebaySoldLink, withEbayPlacement } from "../../lib/affiliates";
import ProductPhoto from "../ProductPhoto";
import styles from "./WrapperExplorer.module.css";

const PSA_GUIDE = "https://www.psacard.com/info/tcg-pack-guide/pokemon";
// These are external reference links from PSA's guide, not licensed image embeds.
const PSA_STAMP_ERROR = "https://images.ctfassets.net/l40e281thfxr/2JveSxaLoa71h8AoCBSC3U/83e15e4dac4a6f032895834a3dc3f0df/1999_Base_1st_Edition_Stamp_Error.jpg?fm=webp&q=80";
const PSA_UNLIMITED_THICK = "https://images.ctfassets.net/l40e281thfxr/2yCvCa7fM8vLIXDdse86NE/b1879781a9e54c471abf86195487b791/1999_Base_Thick_Font.jpg?fm=webp&q=80";
const PSA_UNLIMITED_THIN = "https://images.ctfassets.net/l40e281thfxr/3AtVZlXBWxyulR510CyuUs/e2af7fcf7e18517893b6c70dee0d23a5/1999_Base_Unlimited_Thin_Font.jpg?fm=webp&q=80";
const PSA_LONG_CRIMP = "https://images.ctfassets.net/l40e281thfxr/5VgTtGKxHpEgd4zMxp8IX5/cf61d51b6766836fc6c758004a7bf41b/1999_Base_Long_Crimp.jpg?fm=webp&q=80";
const PSA_SHORT_CRIMP = "https://images.ctfassets.net/l40e281thfxr/6nRhyoRTLKZ4r4GSPVvIr9/6fe2268da2bde50ad83831e44cdad889/1999_Base_Short_Crimp.jpg?fm=webp&q=80";
const PSA_LATER_REVERSE = "https://images.ctfassets.net/l40e281thfxr/6pprIsrpwlnEl2OqHfFw1b/d401968a37d38841ae37587d407520b2/1999_Base_Unlimited_1999-2000.jpg?fm=webp&q=80";
const HERITAGE_WRAPPER_SHEET = "https://comics.ha.com/itm/memorabilia/trading-cards/pokemon-1st-edition-stamp-error-base-set-booster-pack-wrapping-uncut-sheet-wizards-of-the-coast-1999-/a/7371-37082.s";
const BLACK_TRIANGLE_QUERY = "Pokemon Base Set Unlimited black triangle booster pack English";
const artThemes: Record<string, { element: string; name: string }> = {
  Charizard: { element: "Fire", name: "charizard" },
  Blastoise: { element: "Water", name: "blastoise" },
  Venusaur: { element: "Grass", name: "venusaur" },
};

function Source({ id, children }: { id: string; children: React.ReactNode }) {
  const source = anatomy.sources.find((item) => item.id === id);
  return source ? <a href={source.url} target="_blank" rel="noopener noreferrer">{children}</a> : null;
}

/** Whole source photographs lead; native anchors and disclosures work without JavaScript. */
export default function WrapperExplorer() {
  const buy = withEbayPlacement(ebayLink(anatomy.shoppingQueries.pack), "base-set-wrapper-explorer-active");
  const sold = withEbayPlacement(ebaySoldLink(anatomy.shoppingQueries.pack), "base-set-wrapper-explorer-sold");
  const blackTriangleBuy = withEbayPlacement(ebayLink(BLACK_TRIANGLE_QUERY), "base-set-black-triangle-active");
  const blackTriangleSold = withEbayPlacement(ebaySoldLink(BLACK_TRIANGLE_QUERY), "base-set-black-triangle-sold");

  return <section className={styles.explorer} id="pack-art" aria-labelledby="wrapper-art-title" data-wrapper-explorer>
    <div className={styles.artRoom}>
      <header className={styles.heading}>
        <div><p className={styles.eyebrow}>THE THREE WRAPPER ARTWORKS</p><h3 id="wrapper-art-title">Three artworks.<br /><em>One Base Set.</em></h3></div>
        <p>Charizard. Blastoise. Venusaur. The <Source id="heritage-wrapper-art">complete three-artwork wrapper set</Source> made the promise of a new adventure before a single card was revealed.</p>
      </header>

      <p className={styles.disclosure}>Photographs link to their eBay source offers. We may earn a commission. <a href="/affiliate-disclosure">Details</a>.</p>
      <div className={styles.artGrid}>
        {anatomy.photos.packs.map((pack, index) => <article className={styles.artCard} key={pack.photoId} data-art={artThemes[pack.name]?.name}>
          <div className={styles.artTopline}><span aria-hidden="true">{String(index + 1).padStart(2, "0")} / 03</span><span>{artThemes[pack.name]?.element}</span></div>
          <h4>{pack.name}</h4>
          <ProductPhoto id={pack.photoId} placement={`base-set-wrapper-art-${pack.name.toLowerCase()}`} className={styles.partnerPhoto} captionMode="details" linkLabel="eBay source" showDisclosure={false} />
        </article>)}
      </div>
      <details className={styles.specimenNotes}>
        <summary>About the three photographed specimens</summary>
        <ul>{anatomy.photos.packs.map((pack) => <li key={pack.photoId}><strong>{pack.name}.</strong> {pack.note}</li>)}</ul>
        <p>These are separate marketplace specimens. Open a photograph for its exact offer, or its photo details for the full caption and credit.</p>
      </details>

      <aside className={styles.artworkRule}>
        <span className={styles.ruleNumber} aria-hidden="true">11</span>
        <div><strong>The artwork is the invitation. The cards are the surprise.</strong><p>The character on the wrapper does not guarantee that character inside. <Source id="wizards-faq">Wizards answered this in its 1999 FAQ</Source>.</p></div>
      </aside>
    </div>

    <section className={styles.printingRoom} id="wrapper-printings" aria-labelledby="wrapper-printings-title">
      <header className={styles.printingHeading}>
        <p className={styles.eyebrow}>THE WRAPPER DETECTIVE</p>
        <h4 id="wrapper-printings-title">Read the layout.<br /><em>Then the mark.</em></h4>
        <p>Look at the layout before trusting the stamp. <a href={PSA_GUIDE} target="_blank" rel="noopener noreferrer">PSA’s photographed guide</a> separates these four identities.</p>
      </header>
      <nav className={styles.printingNav} aria-label="Jump to a wrapper printing">
        <a href="#wrapper-first-edition">1st Edition</a><a href="#wrapper-unlimited">Unlimited</a><a href="#wrapper-stamp-error">Uncovered stamp error</a><a href="#wrapper-black-triangle">Black triangle</a>
      </nav>
      <p className={styles.disclosure}>The pictured specimens link to eBay; we may earn a commission. PSA’s reference buttons open its full photographs in a new tab. <a href="/affiliate-disclosure">Affiliate details</a>.</p>

      <div className={styles.printingGrid}>
        <article className={`${styles.printingCard} ${styles.firstEdition}`} id="wrapper-first-edition">
          <div className={styles.caseTopline}><span>01</span><span>FIRST EDITION</span></div>
          <h5>The original layout</h5>
          <div className={styles.comparisonBody}>
            <ProductPhoto id="base1-package-pack-blastoise" placement="base-set-wrapper-compare-first" className={styles.partnerPhoto} captionMode="details" linkLabel="eBay source" showDisclosure={false} />
            <dl className={styles.cues}><div><dt>Banner</dt><dd>Near the bottom</dd></div><div><dt>Edition mark</dt><dd>Circle at the lower right</dd></div></dl>
          </div>
          <p className={styles.caseMeaning}>Read the red Trading Card Game banner and edition circle together.</p>
        </article>

        <article className={`${styles.printingCard} ${styles.externalCase}`} id="wrapper-unlimited">
          <div className={styles.caseTopline}><span>02</span><span>UNLIMITED</span></div>
          <h5>The ordinary unmarked wrapper</h5>
          <dl className={styles.cues}><div><dt>Edition mark</dt><dd>No first-edition circle</dd></div><div><dt>Other distinctions</dt><dd>Thick- and thin-font varieties</dd></div></dl>
          <p className={styles.caseMeaning}>PSA distinguishes the lettering in the eleven-card line. The absence of a stamp is part of the identification.</p>
          <div className={styles.referenceWindow}>
            <p className={styles.referenceEyebrow}>SEE THE ACTUAL WRAPPERS</p>
            <a href={PSA_UNLIMITED_THICK} target="_blank" rel="noopener noreferrer">PSA photo: thick-font wrapper <span aria-hidden="true">↗</span></a>
            <a href={PSA_UNLIMITED_THIN} target="_blank" rel="noopener noreferrer">PSA photo: thin-font wrapper <span aria-hidden="true">↗</span></a>
          </div>
        </article>

        <article className={`${styles.printingCard} ${styles.externalCase}`} id="wrapper-stamp-error">
          <div className={styles.caseTopline}><span>03</span><span>UNLIMITED STAMP ERROR</span></div>
          <h5>The stamp that tells the wrong story</h5>
          <dl className={styles.cues}><div><dt>Banner</dt><dd>High, beneath the Pokémon logo</dd></div><div><dt>Edition mark</dt><dd>First-edition symbol left uncovered</dd></div></dl>
          <p className={styles.caseMeaning}>PSA classifies this as an Unlimited wrapper with an erroneous first-edition symbol.</p>
          <div className={styles.referenceWindow}>
            <p className={styles.referenceEyebrow}>SEE THE ACTUAL WRAPPER</p>
            <a href={PSA_STAMP_ERROR} target="_blank" rel="noopener noreferrer">PSA photo: uncovered stamp error <span aria-hidden="true">↗</span></a>
          </div>
        </article>

        <article className={`${styles.printingCard} ${styles.blackTriangle}`} id="wrapper-black-triangle">
          <div className={styles.caseTopline}><span>04</span><span>UNLIMITED BLACK TRIANGLE</span></div>
          <h5>The correction you can see</h5>
          <div className={styles.comparisonBody}>
            <ProductPhoto id="base1-package-black-triangle" placement="base-set-wrapper-compare-black-triangle" className={styles.partnerPhoto} captionMode="details" linkLabel="eBay source" showDisclosure={false} />
            <dl className={styles.cues}><div><dt>Banner</dt><dd>Near the top</dd></div><div><dt>Edition area</dt><dd>Black triangular overprint</dd></div></dl>
          </div>
          <p className={styles.caseMeaning}>PSA explains that the triangle covered accidentally printed first-edition symbols on Unlimited wrappers.</p>
          <details className={styles.shoppingDrawer}>
            <summary>Compare black-triangle packs</summary>
            <nav className={styles.shopping} aria-label="Compare Unlimited black-triangle booster packs">
              <div><p>The photograph opens its exact source listing. These searches find other candidates if that listing ends.</p></div>
              <a href={blackTriangleBuy.href} target="_blank" rel={blackTriangleBuy.rel}>Current black-triangle packs</a>
              <a href={blackTriangleSold.href} target="_blank" rel={blackTriangleSold.rel}>Sold black-triangle packs</a>
            </nav>
            <p className={styles.shoppingDisclosure}>Affiliate searches; we may earn a commission. Check each listing’s printing, contents claims and availability.</p>
          </details>
        </article>
      </div>

      <details className={styles.fieldNotes}>
        <summary>Go deeper: what these clues can—and cannot—tell you</summary>
        <div>
          <p><strong>Identify the wrapper first.</strong> These layout cues distinguish printing categories. They do not establish that a particular pack is unopened, correctly described or authentic, and cannot expose the hidden cards.</p>
          <p><strong>Keep the specimen evidence together.</strong> Examine the full front, back, both crimps and seams. A cropped stamp, a scale reading or a holder label is not the complete object. The photographs above are separate marketplace examples.</p>
          <p><strong>Let unknowns stay unknown.</strong> This comparison supplies no verified production count, exact correction date or universal pack-weight threshold.</p>
          <div className={styles.detailLinks}><a href="#sealed-inspection">Continue to the sealed-product inspection guide</a><a href={PSA_GUIDE} target="_blank" rel="noopener noreferrer">Read PSA’s complete pack-variation guide</a></div>
        </div>
      </details>

      <details className={styles.fieldNotes}>
        <summary>Shadowless wrappers: long crimps and short crimps</summary>
        <div>
          <p><strong>Read both sealed ends.</strong> PSA distinguishes long crimps with more tightly spaced lines from short crimps with fewer, wider-spaced lines. Neither wrapper category carries a first-edition symbol.</p>
          <p>PSA considers long-crimp packs more likely to contain Shadowless cards than short-crimp packs. Its guide gives no percentage, and the wrapper does not guarantee the cards inside.</p>
          <div className={styles.detailLinks}>
            <a href="#sealed-inspection">Compare the sealed ends in the inspection guide</a>
            <a href={PSA_LONG_CRIMP} target="_blank" rel="noopener noreferrer">Open PSA’s long-crimp photograph</a>
            <a href={PSA_SHORT_CRIMP} target="_blank" rel="noopener noreferrer">Open PSA’s short-crimp photograph</a>
            <a href={PSA_GUIDE} target="_blank" rel="noopener noreferrer">Read PSA’s crimp classifications</a>
          </div>
        </div>
      </details>

      <details className={styles.fieldNotes}>
        <summary>Turn it over: the later 1999–2000 legal line</summary>
        <div>
          <p><strong>The reverse carries its own evidence.</strong> PSA identifies a later Unlimited wrapper with a curved Wizards logo and a 1999–2000 legal line beneath the back flap, replacing the earlier rectangular logo and 1999 date.</p>
          <p>Ask for a complete, readable reverse photograph. A front artwork alone does not show these distinctions or establish a first-edition printing.</p>
          <div className={styles.detailLinks}>
            <a href={PSA_LATER_REVERSE} target="_blank" rel="noopener noreferrer">Open PSA’s 1999–2000 wrapper photograph</a>
            <a href={PSA_GUIDE} target="_blank" rel="noopener noreferrer">Read PSA’s reverse identification notes</a>
          </div>
        </div>
      </details>

      <details className={styles.fieldNotes}>
        <summary>Before it became a pack: an uncut three-artwork error sheet</summary>
        <div>
          <p><strong>See the printing mistake on the foil itself.</strong> Heritage’s May 18, 2024 lot 7371-37082 documents an uncut wrapper sheet with Charizard, Blastoise and Venusaur designs carrying the misplaced edition marks.</p>
          <p>The auction records approximately 13.75 × 6.75 inches for this particular sheet. That is a sheet measurement, not a finished pack or display-box dimension. The object does not establish an exact correction date or the number of erroneous wrappers printed.</p>
          <div className={styles.detailLinks}>
            <a href={HERITAGE_WRAPPER_SHEET} target="_blank" rel="noopener noreferrer">View Heritage’s uncut sheet and original photographs</a>
          </div>
        </div>
      </details>

      <nav className={styles.shopping} aria-label="Compare English first-edition booster packs">
        <div><strong>Ready to compare actual packs?</strong><p>These searches can include mismatched printings. Check each complete listing.</p></div>
        <a href={buy.href} target="_blank" rel={buy.rel}>Browse first-edition packs on eBay</a>
        <a href={sold.href} target="_blank" rel={sold.rel}>Compare sold first-edition packs</a>
      </nav>
      <p className={styles.shoppingDisclosure}>Affiliate search links. We may earn a commission from qualifying purchases. Availability, seal integrity and contents require their own evidence.</p>
    </section>
  </section>;
}
