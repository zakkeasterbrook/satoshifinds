"use client";

import { useId, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import ArrowUpRight from "./ArrowUpRight";
import styles from "./Museum.module.css";
import photoStyles from "./EditionLabPhotos.module.css";

const printings = [
  {
    id: "first",
    label: "1st Edition",
    card: "Charmeleon · 24/102",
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
    card: "Charmeleon · 24/102",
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
    card: "Charmeleon · 24/102",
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
    card: "Machamp · 8/102",
    title: "One stamp. More than one printing.",
    subtitle: "Later retail Machamp: stamped + shadowed",
    stamp: true,
    shadow: true,
    description: "Later retail Machamp kept the first-edition stamp on shadowed cards. For the original shadowless collection, identify the shadowless Machamp explicitly. A stamped Machamp alone does not establish that printing.",
    stampNote: "The stamp remains on later shadowed retail Machamp cards.",
    shadowNote: "A visible frame shadow distinguishes this later example from shadowless Machamp.",
  },
] as const;

type PrintingId = (typeof printings)[number]["id"];

type EditionLabProps = {
  photos: Record<PrintingId, ReactNode>;
};

export default function EditionLab({ photos }: EditionLabProps) {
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
        <p>Compare three photographs of Charmeleon, then see why Machamp needs its own check.</p>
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

      <div className={`${styles.editionPanel} ${photoStyles.panel}`} role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${printing.id}`} tabIndex={0}>
        <div className={photoStyles.photograph}>
          <div className={photoStyles.photoHeading}>
            <span>PHOTOGRAPH {String(selected + 1).padStart(2, "0")}</span>
            <strong>{printing.card}</strong>
          </div>
          <div className={photoStyles.photoDock}>
            {photos[printing.id]}
          </div>
          <div className={photoStyles.observations} aria-label="Printing clues in this photograph">
            <div><span><b>1</b> Edition stamp</span><strong>{printing.stamp ? "Present" : "Absent"}</strong></div>
            <div><span><b>2</b> Frame shadow</span><strong>{printing.shadow ? "Present" : "Absent"}</strong></div>
          </div>
          <p className={photoStyles.comparisonNote}>
            {printing.id === "machamp"
              ? "A different card, and the important exception: the stamp survives on this shadowed Machamp printing."
              : "The first three tabs show the same Charmeleon illustration. Compare the stamp area and the artwork frame."}
          </p>
        </div>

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

      <p className={styles.editionScope}><strong>Use the right test for the right card.</strong> This frame comparison applies to Pokémon cards. Trainers and Energy have different layouts and stamp positions. The whole-card photographs illustrate printing clues; inspect complete, detailed seller photographs when checking a specific copy. These clues cannot, on their own, authenticate a card.</p>
      <div className={styles.exhibitSources}>
        <span>Follow the evidence</span>
        <a href="https://www.cgcgrading.com/news/articles/pokemon-first-editions-3RuIuDcH5mM8koeRHgmzrx/" target="_blank" rel="noopener noreferrer">CGC: first-edition identification <ArrowUpRight /></a>
        <a href="https://www.psacard.com/psasetregistry/tcg/famous-figures/pokemon-machamp-master-set/composition/22158" target="_blank" rel="noopener noreferrer">PSA: separate Machamp printings <ArrowUpRight /></a>
      </div>
    </div>
  );
}
