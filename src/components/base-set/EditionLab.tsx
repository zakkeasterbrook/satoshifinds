"use client";

import { useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import ArrowUpRight from "./ArrowUpRight";
import styles from "./Museum.module.css";

const printings = [
  {
    id: "first",
    label: "1st Edition",
    title: "The original combination.",
    subtitle: "Stamped + shadowless",
    stamp: true,
    shadow: false,
    description: "For ordinary English Base Set Pokémon, look for the first-edition stamp and the absence of the dark drop shadow along the artwork frame. Check the complete card, including its language and copyright line.",
    stampNote: "The first-edition stamp sits below the artwork, to the left.",
    shadowNote: "The artwork frame has no dark drop shadow at its lower and right edges.",
  },
  {
    id: "shadowless",
    label: "Shadowless",
    title: "A familiar frame. No stamp.",
    subtitle: "Unstamped + shadowless",
    stamp: false,
    shadow: false,
    description: "Unstamped Shadowless cards retain the early frame treatment. They are a distinct English printing, even when a listing loosely groups them with first edition.",
    stampNote: "There is no first-edition stamp below the artwork.",
    shadowNote: "The artwork frame still lacks the dark drop shadow.",
  },
  {
    id: "unlimited",
    label: "Unlimited",
    title: "The shadow changes the picture.",
    subtitle: "Unstamped + shadowed",
    stamp: false,
    shadow: true,
    description: "Ordinary Unlimited Pokémon cards have a dark shadow at the artwork frame and no first-edition stamp. Familiar artwork does not make two printings the same collectible.",
    stampNote: "No first-edition stamp is present on ordinary Unlimited Pokémon.",
    shadowNote: "A dark drop shadow appears at the artwork frame’s right and lower edges.",
  },
  {
    id: "machamp",
    label: "The Machamp exception",
    title: "One stamp. More than one printing.",
    subtitle: "Later retail Machamp: stamped + shadowed",
    stamp: true,
    shadow: true,
    description: "Later retail Machamp kept the first-edition stamp on shadowed cards. For the original shadowless collection, identify the shadowless Machamp explicitly. A stamped Machamp alone does not establish that printing.",
    stampNote: "The stamp remains on later shadowed retail Machamp cards.",
    shadowNote: "A visible frame shadow distinguishes this later example from shadowless Machamp.",
  },
] as const;

export default function EditionLab() {
  const [selected, setSelected] = useState(0);
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const printing = printings[selected];

  const handleTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % printings.length;
    else if (event.key === "ArrowLeft") next = (index + printings.length - 1) % printings.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = printings.length - 1;
    else return;
    event.preventDefault();
    setSelected(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className={styles.editionLab}>
      <div className={styles.exhibitHeading}>
        <div>
          <p className={styles.eyebrow}>THE IDENTIFICATION LAB</p>
          <h3>Small details.<br /><em>Different histories.</em></h3>
        </div>
        <p>Change the printing to see which two clues change with it.</p>
      </div>

      <div className={styles.editionTabs} role="tablist" aria-label="Compare English Base Set Pokémon printings">
        {printings.map((item, index) => (
          <button
            key={item.id}
            ref={(element) => { tabs.current[index] = element; }}
            type="button"
            role="tab"
            id={`${id}-tab-${item.id}`}
            aria-controls={`${id}-panel`}
            aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => handleTabKey(event, index)}
          >
            <span>{String(index + 1).padStart(2, "0")}</span>{item.label}
          </button>
        ))}
      </div>

      <div className={styles.editionPanel} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${printing.id}`} tabIndex={0}>
        <figure className={styles.editionFigure}>
          <div className={styles.editionDrawing} aria-hidden="true" data-shadow={printing.shadow} data-stamp={printing.stamp}>
            <div className={styles.diagramRuler}><span>FRAME STUDY</span><span>ENGLISH · BASE SET</span></div>
            <div className={styles.diagramSpecimen}>
              <div className={styles.diagramName}><span /><span /></div>
              <div className={styles.diagramArtwork}>
                <span className={styles.diagramOrbit} />
                <span className={styles.diagramCross}>+</span>
                <span>ARTWORK AREA</span>
                <b className={styles.shadowPin}>2</b>
              </div>
              <div className={styles.diagramLower}>
                <div className={styles.diagramStamp}>{printing.stamp ? <><strong>1</strong><span>EDITION</span></> : <span>—</span>}</div>
                <span className={styles.stampPin}>1</span>
                <div className={styles.diagramLines}><span /><span /><span /></div>
              </div>
            </div>
            <div className={styles.diagramStatus}><span>STAMP {printing.stamp ? "PRESENT" : "ABSENT"}</span><span>SHADOW {printing.shadow ? "PRESENT" : "ABSENT"}</span></div>
          </div>
          <figcaption>Original identification diagram by Satoshi Finds. A simplified Pokémon frame, with no card artwork.</figcaption>
        </figure>

        <div className={styles.editionFindings}>
          <p className={styles.eyebrow}>{printing.subtitle}</p>
          <h4>{printing.title}</h4>
          <p>{printing.description}</p>
          <dl className={styles.editionClues}>
            <div><dt><span>1</span>The stamp</dt><dd>{printing.stampNote}</dd></div>
            <div><dt><span>2</span>The frame</dt><dd>{printing.shadowNote}</dd></div>
          </dl>
        </div>
      </div>

      <p className={styles.editionScope}><strong>Use the right test for the right card.</strong> This frame comparison applies to Pokémon cards. Trainers and Energy have different layouts and stamp positions. These visual clues identify a printing; they cannot, on their own, authenticate a card.</p>
      <div className={styles.exhibitSources}>
        <span>Follow the evidence</span>
        <a href="https://www.cgcgrading.com/news/articles/pokemon-first-editions-3RuIuDcH5mM8koeRHgmzrx/" target="_blank" rel="noopener noreferrer">CGC: first-edition identification <ArrowUpRight /></a>
        <a href="https://www.psacard.com/psasetregistry/tcg/famous-figures/pokemon-machamp-master-set/composition/22158" target="_blank" rel="noopener noreferrer">PSA: separate Machamp printings <ArrowUpRight /></a>
      </div>
    </div>
  );
}
