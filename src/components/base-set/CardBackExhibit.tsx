import Image from "next/image";
import visualGuide from "../../../data/base-set/card-visual-guide.json";
import ProductPhoto from "../ProductPhoto";
import styles from "./CardBackExhibit.module.css";

const PRINT_STUDY = "https://www.cgccards.uk/news/article/14311/";
const GENUINE_BACK_PHOTO = "https://s3.amazonaws.com/ccg-corporate-production/news-images/Charizard%20Back_tb20250801133232901.jpg";
const RESEARCH_DOI = "https://doi.org/10.1016/j.compind.2024.104187";
const RESEARCH_PDF = "https://researchonline.ljmu.ac.uk/id/eprint/25294/1/Automated%20corner%20grading%20of%20trading%20cards%20Defect%20identification%20and%20confidence%20calibration%20through%20deep%20learning.pdf";
const BACK_IMAGE = "/images/blog/english-1st-edition-base-set/english-card-back-research.png";
const releaseSources = [
  { url: "https://www.pokemon-card.com/20th/chronicle/", label: "Official card-game chronicle" },
  { url: "https://corporate.pokemon.co.jp/en/aboutus/history/", label: "Pokémon corporate chronology" },
  { url: "https://web.archive.org/web/19991127163932/http://www.wizards.com:80/news/pressrelease.asp?19990204c", label: "Wizards’ February 3 sales report" },
  { url: "https://www.cgccards.com/news/article/10262/pokemon-first-editions/", label: "CGC’s first-edition identification guide" },
];
const printings = [
  { name: "1st Edition", photo: "base1-first-024", note: "Stamp present; no artwork-frame shadow on this Charmeleon." },
  { name: "Shadowless", photo: "base1-printing-charmeleon-shadowless", note: "No edition stamp; no artwork-frame shadow on this example." },
  { name: "Unlimited", photo: "base1-printing-charmeleon-unlimited", note: "No edition stamp; a dark shadow borders the artwork frame." },
];

/** A licensed single-card research image; edition identity remains a front-side question. */
export default function CardBackExhibit() {
  return <section id="card-back" className={styles.exhibit} aria-labelledby="card-back-title">
    <header className={styles.heading}>
      <div><p className={styles.eyebrow}>THE REVERSE, EXPLAINED</p><h2 id="card-back-title">The other side<br /><em>of every story.</em></h2></div>
      <p>The blue border. The yellow lettering. The Poké Ball in the center. This is the familiar English card-back design—and there is more to read here than you might think.</p>
    </header>

    <div className={styles.layout}>
      <figure className={styles.backFigure}>
        <div className={styles.imageTopline}><span>ENGLISH DESIGN</span><span>REVERSE</span></div>
        <a className={styles.backImageLink} href={BACK_IMAGE} target="_blank" rel="noopener noreferrer" aria-label="Open the full English card-back research image in a new tab">
          <Image src={BACK_IMAGE} width={297} height={411} alt="One complete English Pokémon card back with a dark blue border, upright yellow Pokémon logo at the top, inverted logo at the bottom, and a red-and-white Poké Ball within a blue-and-white swirl." unoptimized />
          <span>Open the full card-back image</span>
        </a>
        <figcaption>
          <strong>A real research scan, shown for comparison.</strong> Panel 4(d) from <a href={RESEARCH_DOI} target="_blank" rel="noopener noreferrer">Automated corner grading of trading cards: Defect identification and confidence calibration through deep learning</a>, by Lutfun Nahar, Md. Saiful Islam, Mohammad Awrangjeb and Rob Verhoeve. © 2024 The Authors; <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Extracted from Figure 4; no retouching or resampling. <a href={RESEARCH_PDF} target="_blank" rel="noopener noreferrer">Read the paper</a>.
        </figcaption>
        <p className={styles.specimenScope}>This source does not establish the card’s set, release year, edition or authenticity. It illustrates the back design, not a verified 1999 specimen. The photograph’s license does not transfer ownership of Pokémon artwork or imply endorsement.</p>
      </figure>

      <div className={styles.reading}>
        <p className={styles.diagramLabel}>FIVE THINGS TO LOOK AT</p>
        <div className={styles.checks}>
          <details open><summary><span>1</span> The design and orientation</summary><p>The upper Pokémon wordmark faces one way; the lower wordmark is inverted. The center contains a red-and-white Poké Ball within the blue-and-white swirl. This layout is shared across the English card types; a Fire card has a blue back, too.</p></details>
          <details><summary><span>2</span> The border and centering</summary><p>Compare the dark outer border around the design. Uneven spacing can reveal off-centering, but the back alone does not identify the printing or establish a grade. Check the front independently.</p></details>
          <details><summary><span>3</span> All four corners and edges</summary><p>Look for whitening, fraying, chips and compressed corners. A small bright mark can be wear or lighting; ask for sharp, evenly lit views. The source study examines corner defects, which are only one part of a whole-card assessment.</p><a href={RESEARCH_DOI} target="_blank" rel="noopener noreferrer">Read the corner-grading research</a></details>
          <details><summary><span>4</span> The surface under changing light</summary><p>Several lighting angles can reveal dents, creases and surface damage hidden in a straight-on photograph. A scan can help you compare a design, but it cannot reveal every physical defect or prove a card’s authenticity.</p></details>
          <details><summary><span>5</span> The print, not just “how blue”</summary><p>Camera white balance, lighting, compression, screens, wear and printing differences affect apparent color. Compare fine lettering, printed layers and borders with an appropriate known-genuine specimen. CGC’s photographed investigation illustrates why one color test is insufficient.</p><a href={PRINT_STUDY} target="_blank" rel="noopener noreferrer">Read CGC’s print comparison</a><a href={GENUINE_BACK_PHOTO} target="_blank" rel="noopener noreferrer">Open CGC’s genuine-back photograph</a></details>
        </div>
        <aside className={styles.takeaway}><strong>There is no first-edition stamp on this back.</strong><p>The numbered position, rarity symbol and first-edition stamp belong on the front. An inverted-back claim needs evidence showing how the two sides of the same card align.</p><a href="https://www.psacard.com/info/tcg/pokemon-error-guide" target="_blank" rel="noopener noreferrer">PSA’s illustrated error guide</a></aside>
      </div>
    </div>

    <section className={styles.release} aria-labelledby="back-release-title">
      <div className={styles.releaseHeading}><p className={styles.eyebrow}>DESIGN IS NOT A RELEASE CODE</p><h3 id="back-release-title">Put the back in its proper era.</h3><p>A blue reverse does not date a card. Start with the release history, then identify the actual printing on the front.</p></div>
      <div className={styles.releaseGrid}>{visualGuide.releaseReading.map((item, index) => <div key={item.label}><span className={styles.releaseNumber}>{String(index + 1).padStart(2, "0")}</span><h4>{item.label}</h4><p>{item.meaning}</p><a href={releaseSources[index].url} target="_blank" rel="noopener noreferrer">{releaseSources[index].label}</a></div>)}</div>
      <p className={styles.archiveNote}>The Wizards archive filename <code>19990310a</code> is not the press release’s dateline; the <a href="https://web.archive.org/web/20001004062951/http://www.wizards.com/news/pressrelease.asp?19990310a" target="_blank" rel="noopener noreferrer">announcement is dated January 5, 1999</a>. Its launch date does not prove the arrival of every product at every store.</p>
    </section>

    <details className={styles.frontComparison}>
      <summary>Turn to the front: three Charmeleon printings, compared</summary>
      <p>These are three separate source specimens, not front-and-back pairs. Their front-side features explain why the shared reverse is not an edition identifier. Machamp has a separate <a href="#how-to-identify-an-english-first-edition">stamped, shadowed exception</a>.</p>
      <div className={styles.frontGrid}>{printings.map((printing) => <div key={printing.photo}><h4>{printing.name}</h4><ProductPhoto id={printing.photo} placement={`base-set-back-printing-${printing.photo}`} className={styles.photo} /><p>{printing.note}</p></div>)}</div>
    </details>
    <nav className={styles.nextSteps} aria-label="Continue learning about card design"><a href="#card-colors">Explore the seven card-type colors</a><a href="#how-to-identify-an-english-first-edition">Study stamps, shadows and copyright lines</a></nav>
  </section>;
}
