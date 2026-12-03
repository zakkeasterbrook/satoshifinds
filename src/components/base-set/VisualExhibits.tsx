import visualManifest from "../../../data/base-set/visual-exhibits.json";
import type { CSSProperties } from "react";
import Link from "next/link";
import { getProductPhoto } from "../../lib/product-photos";
import ProductPhoto from "../ProductPhoto";
import ArrowUpRight from "./ArrowUpRight";
import styles from "./VisualExhibits.module.css";

export type VisualExhibitAnchor = {
  /** Paragraph matches use the unchanged Markdown paragraph's opening text. */
  kind: "after-paragraph" | "before-heading" | "after-heading";
  match: string;
};

export type VisualSpecimen = {
  photoId: string;
  title: string;
  label?: string;
  observation: string;
  scopeNote?: string;
};

export type VisualExhibit = {
  id: string;
  chapterId: string;
  anchor: VisualExhibitAnchor;
  eyebrow: string;
  title: string;
  intro?: string;
  photos: readonly VisualSpecimen[];
  layout?: "single" | "pair" | "trio" | "four" | "six";
  tone?: "paper" | "green" | "light";
  note?: string;
  references?: readonly { label: string; href: string }[];
};

export type HoloProfileRow = {
  number: number;
  name: string;
  sourceUrl: string;
  /** The complete, unchanged prose from the source table's second column. */
  description: string;
};

export type TrainerProfileRow = {
  number: number;
  name: string;
  sourceUrl: string;
  rule: string;
  why: string;
};

const PLACEMENT = "base-set-museum-visual";

const card = (number: number, title: string, observation: string, label?: string, scopeNote?: string): VisualSpecimen => ({
  photoId: `base1-first-${String(number).padStart(3, "0")}`,
  title,
  label: label || `${String(number).padStart(3, "0")} / 102`,
  observation,
  ...(scopeNote ? { scopeNote } : {}),
});

/**
 * Editorial insertions, in reading order. The article remains the source of its
 * prose; these anchors put an actual object beside the passage it explains.
 * ProductPhoto retains the registry's photograph, credit and exact destination.
 */
export const VISUAL_EXHIBITS: readonly VisualExhibit[] = visualManifest as readonly VisualExhibit[];

export function getVisualExhibits(chapterId: string): VisualExhibit[] {
  return VISUAL_EXHIBITS.filter((exhibit) => exhibit.chapterId === chapterId);
}

function nativeDimensions(photoId: string): CSSProperties | undefined {
  const photo = getProductPhoto(photoId);
  if (!photo) return undefined;
  return {
    "--source-width": `${photo.width}px`,
    "--source-height": `${photo.height}px`,
  } as CSSProperties;
}

function PhotoDisclosure({ dark = false }: { dark?: boolean }) {
  return <p className={`${styles.disclosure}${dark ? ` ${styles.darkDisclosure}` : ""}`}>
    Photographs link to their matching eBay sources. We may earn a commission from qualifying purchases.{" "}
    <Link href="/affiliate-disclosure">Affiliate details</Link>.
  </p>;
}

function Specimen({ specimen, placement, hero = false, priority = false }: { specimen: VisualSpecimen; placement: string; hero?: boolean; priority?: boolean }) {
  if (!getProductPhoto(specimen.photoId)) return null;
  return <div className={`${styles.specimen}${hero ? ` ${styles.heroSpecimen}` : ""}`} style={nativeDimensions(specimen.photoId)}>
    <div className={styles.specimenHeading}>
      {specimen.label ? <p className={styles.specimenLabel}>{specimen.label}</p> : null}
      <h4>{specimen.title}</h4>
    </div>
    <ProductPhoto id={specimen.photoId} name={specimen.title} placement={placement} showDisclosure={false} priority={priority} className={styles.photo} />
    {!hero ? <p className={styles.observation}><span>Look closer</span>{specimen.observation}</p> : null}
    {specimen.scopeNote ? <p className={styles.scopeNote}>{specimen.scopeNote}</p> : null}
  </div>;
}

export function InlinePhotoExhibit({ exhibit }: { exhibit: VisualExhibit }) {
  const photos = exhibit.photos.filter((specimen) => getProductPhoto(specimen.photoId));
  if (!photos.length) return null;
  const layout = exhibit.layout || (photos.length === 1 ? "single" : photos.length === 2 ? "pair" : photos.length === 3 ? "trio" : "four");
  const tone = exhibit.tone || "paper";
  return <aside
    id={`visual-${exhibit.id}`}
    className={styles.exhibit}
    data-layout={layout}
    data-tone={tone}
    data-visual-exhibit={exhibit.id}
    aria-labelledby={`visual-title-${exhibit.id}`}
  >
    <header className={styles.exhibitHeading}>
      <div><p className={styles.eyebrow}>{exhibit.eyebrow}</p><h3 id={`visual-title-${exhibit.id}`}>{exhibit.title}</h3></div>
      {exhibit.intro ? <p className={styles.exhibitIntro}>{exhibit.intro}</p> : null}
    </header>
    <PhotoDisclosure dark={tone === "green"} />
    <div className={styles.photoGrid}>{photos.map((specimen) => <Specimen
      key={specimen.photoId}
      specimen={specimen}
      placement={`${PLACEMENT}-${exhibit.id}-${specimen.photoId}`}
    />)}</div>
    {exhibit.note ? <p className={styles.exhibitNote}>{exhibit.note}</p> : null}
    {exhibit.references?.length ? <nav className={styles.expertComparisons} aria-label={`${exhibit.title} photographic sources`}>
      <p>Inspect the expert photographs</p>
      {exhibit.references.map((reference) => <a key={reference.href} href={reference.href} target="_blank" rel="noopener noreferrer">{reference.label}</a>)}
    </nav> : null}
  </aside>;
}

const HERO_SPECIMENS: readonly VisualSpecimen[] = [
  card(2, "Blastoise", "Rain Dance makes Water Energy part of the card's identity.", "002 / 102"),
  card(4, "Charizard", "Read Energy Burn and Fire Spin as well as the small stamp.", "004 / 102"),
  card(10, "Mewtwo", "Psychic and Barrier give this holo its own rhythm.", "010 / 102"),
];

/** A live arrangement of individually linked originals, never a flattened collage. */
export function HeroCardStage() {
  return <div className={styles.heroStage} aria-label="Three English first-edition Base Set card photographs">
    <div className={styles.stageTopline}><span>THE OBJECTS AT THE HEART OF THE STORY</span><span>ENGLISH · 1999</span></div>
    <p className={styles.stageTitle}>Small cards.<br /><em>An extraordinary beginning.</em></p>
    <PhotoDisclosure dark />
    <div className={styles.heroPhotoGrid}>{HERO_SPECIMENS.map((specimen) => <Specimen
      key={specimen.photoId}
      specimen={specimen}
      placement={`${PLACEMENT}-hero-${specimen.photoId}`}
      hero
      priority={specimen.photoId === "base1-first-004"}
    />)}</div>
    <p className={styles.stageFootnote}>Original catalog photographs · English first-edition designs · Each image opens its matching source</p>
  </div>;
}

/** Pass the parsed source-table rows so the complete original descriptions survive. */
export function HoloProfiles({ rows }: { rows: readonly HoloProfileRow[] }) {
  return <div className={styles.holoExhibit} data-visual-exhibit="sixteen-holo-profiles">
    <div className={styles.holoHeading}><div><p className={styles.eyebrow}>THE FIRST SIXTEEN NUMBERS</p><h3>Every holo has a story.</h3></div><p>Follow the illustration, the rules and the route into the collection. Open the source record to study each card's printed rules.</p></div>
    <PhotoDisclosure />
    <nav className={styles.holoIndex} aria-label="Jump to a holo profile">{rows.map((row) => <a key={row.number} href={`#holo-profile-${row.number}`}><span>{String(row.number).padStart(2, "0")}</span>{row.name}</a>)}</nav>
    <div className={styles.holoGrid}>{rows.map((row) => {
      const photoId = `base1-first-${String(row.number).padStart(3, "0")}`;
      return <article className={styles.holoProfile} key={row.number} id={`holo-profile-${row.number}`} style={nativeDimensions(photoId)}>
        <div className={styles.holoProfileHeading}><span>{String(row.number).padStart(2, "0")}</span><h4><a href={row.sourceUrl} target="_blank" rel="noopener noreferrer">{row.name}</a></h4><p>{row.number}/102 · HOLO RARE</p></div>
        <ProductPhoto id={photoId} name={`${row.name} ${row.number}/102`} placement={`${PLACEMENT}-holo-profile-${row.number}`} showDisclosure={false} className={`${styles.photo} ${styles.holoPhoto}`} />
        <p className={styles.holoDescription}>{row.description}</p>
        {row.number === 1 ? <p className={styles.scopeNote}>The catalog photograph shows visible wear. It identifies the design, not a pristine specimen or a promised grade.</p> : null}
        {row.number === 13 ? <p className={styles.scopeNote}>The supplied listing photograph shows a gray-stamp example with its lower card edge outside the frame.</p> : null}
        <a className={styles.referenceLink} href={row.sourceUrl} target="_blank" rel="noopener noreferrer">Read the card record <span aria-hidden="true"><ArrowUpRight /></span></a>
      </article>;
    })}</div>
  </div>;
}

/** Keep both original explanatory columns beside their corresponding Trainer. */
export function TrainerProfiles({ rows }: { rows: readonly TrainerProfileRow[] }) {
  return <div className={styles.trainerExhibit} data-visual-exhibit="eight-trainer-profiles">
    <div className={styles.holoHeading}><div><p className={styles.eyebrow}>THE CARDS BETWEEN THE ATTACKS</p><h3>Eight ways to change the turn.</h3></div><p>Follow each pictured Trainer through its original rule and the reason it helps explain the set.</p></div>
    <PhotoDisclosure />
    <div className={styles.trainerGrid}>{rows.map((row) => {
      const photoId = `base1-first-${String(row.number).padStart(3, "0")}`;
      return <article className={styles.trainerProfile} key={row.number} id={`trainer-profile-${row.number}`} style={nativeDimensions(photoId)}>
        <div className={styles.trainerProfileHeading}><p>{String(row.number).padStart(3, "0")} / 102 · TRAINER</p><h4><a href={row.sourceUrl} target="_blank" rel="noopener noreferrer">{row.name}</a></h4></div>
        <ProductPhoto id={photoId} name={`${row.name} ${row.number}/102`} placement={`${PLACEMENT}-trainer-profile-${row.number}`} showDisclosure={false} className={`${styles.photo} ${styles.trainerPhoto}`} />
        <div className={styles.trainerReading}><h5>What its original rule does</h5><p>{row.rule}</p><h5>Why it helps explain the set</h5><p>{row.why}</p></div>
        <a className={styles.referenceLink} href={row.sourceUrl} target="_blank" rel="noopener noreferrer">Read the card record <span aria-hidden="true"><ArrowUpRight /></span></a>
      </article>;
    })}</div>
  </div>;
}
