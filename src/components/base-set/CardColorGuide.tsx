import type { CSSProperties } from "react";
import cards from "../../../data/base-set/cards.json";
import visualGuide from "../../../data/base-set/card-visual-guide.json";
import ProductPhoto from "../ProductPhoto";
import styles from "./CardColorGuide.module.css";

const position = (number: number) => `card-${String(number).padStart(3, "0")}`;

/** A source-backed type key; the color chips are our UI colors, not printing specifications. */
export default function CardColorGuide() {
  return <section id="card-colors" className={styles.guide} aria-labelledby="card-colors-title">
    <header className={styles.heading}>
      <div><p className={styles.eyebrow}>LEARN THE LANGUAGE OF THE CARDS</p><h2 id="card-colors-title">Seven types.<br /><em>A whole spectrum.</em></h2></div>
      <p>Green, red, blue, yellow, purple, orange-brown, pale neutral. Base Set’s colors help you read its Pokémon types. They do not tell you a card’s edition, rarity or value.</p>
    </header>
    <div className={styles.spectrum} aria-hidden="true">{visualGuide.types.map((entry) => <span key={entry.type} style={{ background: entry.displayHex }} />)}</div>
    <p className={styles.instruction}>Open a type to compare a real card with its Energy. Every example links to its own pictured eBay offer; qualifying purchases may earn us a commission.</p>
    <div className={styles.types}>
      {visualGuide.types.map((entry) => {
        const count = cards.filter((card) => card.category === "pokemon" && card.type === entry.type).length;
        const example = cards.find((card) => card.number === entry.exampleNumber)!;
        const energy = cards.find((card) => card.number === entry.energyNumber)!;
        return <details key={entry.type} name="base-set-type-family" open={entry.type === "Grass"} className={styles.type} style={{ "--type-color": entry.displayHex } as CSSProperties}>
          <summary><span className={styles.swatch} aria-hidden="true" /><span><strong>{entry.type}</strong><small>{entry.colorName} · {count} Pokémon cards</small></span><span className={styles.expand} aria-hidden="true">+</span></summary>
          <div className={styles.typeBody}>
            <div className={styles.photoPair}>
              <div><h3>{example.name} <span>{example.number}/102</span></h3><ProductPhoto id={example.photoId} placement={`base-set-colors-${entry.type.toLowerCase()}-pokemon`} showDisclosure={false} className={styles.photo} /></div>
              <div><h3>{energy.name} <span>{energy.number}/102</span></h3><ProductPhoto id={energy.photoId} placement={`base-set-colors-${entry.type.toLowerCase()}-energy`} showDisclosure={false} className={styles.photo} /></div>
            </div>
            <p>{entry.note}</p>
            <div className={styles.cardLinks}><a href={`#${position(example.number)}`}>Read {example.name}</a><a href={`#${position(energy.number)}`}>Read {energy.name}</a></div>
            <p className={styles.hex}>Guide color <code>{entry.displayHex}</code><span>Illustrative display value</span></p>
          </div>
        </details>;
      })}
    </div>
    <div className={styles.facts}>
      <div><strong>69</strong><span>Pokémon cards</span><p>Seven types across Basic, Stage 1 and Stage 2 Pokémon. The type totals count numbered positions.</p></div>
      <div><strong>6 + 1</strong><span>Energy designs</span><p>Six Basic Energy cards, plus the uncommon Double Colorless Energy at number 96.</p></div>
      <div><strong>26</strong><span>Trainer cards</span><p>Trainers are a separate card category. Their neutral design does not make them Colorless Pokémon.</p></div>
    </div>
    <aside className={styles.colorMethod}><h3>About the color codes</h3><p>{visualGuide.colorMethod}</p><p>The blue reverse and yellow front border are also poor shortcuts for identifying a release. Use the <a href="#how-to-identify-an-english-first-edition">printing comparison</a>, then inspect the exact specimen.</p></aside>
    <p className={styles.sources}>Type and checklist counts: our <a href="/data/base-set/english-first-edition.json">complete reference data</a>, cross-referenced with the <a href={visualGuide.sourceUrls[0]} target="_blank" rel="noopener noreferrer">Base Set card-data transcription</a> and the pictured cards. Effects are historical printed rules; color samples are our design choices.</p>
  </section>;
}
