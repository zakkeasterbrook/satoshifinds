import ProductPhoto from "../ProductPhoto";
import styles from "./CardBackExhibit.module.css";

const PRINT_STUDY = "https://www.cgccards.uk/news/article/14311/";
const GENUINE_BACK_PHOTO = "https://s3.amazonaws.com/ccg-corporate-production/news-images/Charizard%20Back_tb20250801133232901.jpg";

/** Real source photographs stay separate from the original explanatory diagram. */
export default function CardBackExhibit() {
  return <section id="card-back" className={styles.exhibit} aria-labelledby="card-back-title">
    <header className={styles.heading}>
      <div><p className={styles.eyebrow}>READ BOTH SIDES</p><h2 id="card-back-title">There is a story<br /><em>on the back, too.</em></h2></div>
      <p>The front identifies the card. The back helps you examine its condition and printing. Always ask to see both sides of the exact copy you are considering.</p>
    </header>
    <div className={styles.layout}>
      <div className={styles.photographs}>
        <div><h3>The front</h3><ProductPhoto id="base1-first-004" name="English first-edition Charizard front reference" placement="base-set-front-and-back-front" className={styles.photo} /></div>
        <div><h3>The familiar blue back</h3><a className={styles.expertPhoto} href={GENUINE_BACK_PHOTO} target="_blank" rel="noopener noreferrer">Open CGC’s genuine card-back photograph</a><p className={styles.expertCaption}>A clear, single-card reference hosted by CGC. <a href={PRINT_STUDY} target="_blank" rel="noopener noreferrer">Read the investigation and comparison</a>.</p><ProductPhoto id="base1-english-back-reference" name="English Pokémon card-back reference photograph" placement="base-set-front-and-back-back" className={styles.photo} /></div>
        <p className={styles.photoNote}>These are separate source listings, not a matched front-and-back scan. The back photograph shows six cards; it illustrates the design, not a verified first-edition specimen or an authenticated error. Select a photograph to inspect its source.</p>
      </div>
      <div className={styles.reading}>
        <div className={styles.diagramRow}>
          <svg className={styles.diagram} viewBox="0 0 190 255" role="img" aria-labelledby="back-diagram-title back-diagram-desc">
            <title id="back-diagram-title">Four areas to examine on a card back</title>
            <desc id="back-diagram-desc">An original outline diagram identifies the border, corners, surface, and printed details. It is not a reproduction of Pokémon artwork.</desc>
            <rect x="22" y="12" width="146" height="225" rx="12" className={styles.outline} />
            <rect x="33" y="23" width="124" height="203" rx="7" className={styles.innerLine} />
            <path d="M51 96h88M51 107h72M51 175h88M51 186h64" className={styles.printLines} />
            <circle cx="95" cy="142" r="20" className={styles.innerLine} />
            <path d="m152 44 20-17M27 130H9M113 150l24 15M48 188l-22 21" className={styles.leader} />
            <g className={styles.marker}><circle cx="173" cy="22" r="12"/><circle cx="13" cy="130" r="12"/><circle cx="145" cy="171" r="12"/><circle cx="21" cy="215" r="12"/></g>
            <g className={styles.markerText}><text x="173" y="26">1</text><text x="13" y="134">2</text><text x="145" y="175">3</text><text x="21" y="219">4</text></g>
          </svg>
          <div><p className={styles.diagramLabel}>A READING MAP</p><p>Start with the whole card, then inspect the small details.</p><p className={styles.small}>Original schematic. No card artwork or authentication verdict.</p></div>
        </div>
        <div className={styles.checks}>
          <details open><summary><span>1</span> Corners and edges</summary><p>Look for whitening, chips, compression and inconsistent cuts. Ask for sharp, evenly lit photographs of all four corners, including the back.</p></details>
          <details><summary><span>2</span> Borders and centering</summary><p>Compare the spacing around the printed design. A visibly off-center back is a condition observation; it does not identify the edition or establish a grade.</p></details>
          <details><summary><span>3</span> Surface and light</summary><p>Use several lighting angles to reveal dents, creases and surface wear. One straight-on photograph can hide damage. Screen brightness, lighting and compression also change how blue ink appears.</p></details>
          <details><summary><span>4</span> Printed details</summary><p>Compare with a known genuine example from the relevant period. In its published counterfeit investigation, CGC examined logo details, border printing and the final black layer. A small marketplace thumbnail cannot support that level of inspection.</p><a href={PRINT_STUDY} target="_blank" rel="noopener noreferrer">See CGC’s photographed comparison</a></details>
        </div>
      </div>
    </div>
    <div className={styles.takeaway}><strong>The blue back does not mean “1st Edition.”</strong><p>The standard English back carries no first-edition stamp or numbered checklist position. Return to the front to establish the printing, and examine both sides to assess the individual card. An inverted-back claim needs evidence of how the two sides align.</p><div><a href="#how-to-identify-an-english-first-edition">Learn the front-side identifiers</a><a href="https://www.psacard.com/info/tcg/pokemon-error-guide" target="_blank" rel="noopener noreferrer">PSA’s inverted-back explanation</a></div></div>
  </section>;
}
