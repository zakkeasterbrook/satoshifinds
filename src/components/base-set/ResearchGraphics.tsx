import manifest from "../../../docs/base-set/thread-graphics-manifest.json";
import placements from "../../../data/base-set/graphic-placements.json";
import styles from "./ResearchGraphics.module.css";

export type ResearchGraphicPlacement = {
  id: string;
  chapterId: string;
  assetName: string;
  anchor: {
    kind: "after-paragraph" | "before-heading" | "after-heading";
    match: string;
  };
};

type GraphicAsset = {
  name: string;
  title: string;
  width: number;
  height: number;
  png: string;
  svg: string;
  alt: string;
  caption: string;
  sources: readonly string[];
  dataNotes?: readonly string[];
};

export const RESEARCH_GRAPHICS: readonly ResearchGraphicPlacement[] = placements as readonly ResearchGraphicPlacement[];
const assets = new Map<string, GraphicAsset>(manifest.assets.map((asset) => [asset.name, asset]));

/** The article owns the surrounding prose; placement anchors add an explanatory figure. */
export function getResearchGraphics(chapterId: string): ResearchGraphicPlacement[] {
  return RESEARCH_GRAPHICS.filter((graphic) => graphic.chapterId === chapterId);
}

function sourceLabel(href: string): string {
  const url = new URL(href);
  if (url.hostname === "web.archive.org") {
    if (href.includes("19990310a")) return "Wizards launch announcement · 5 January 1999";
    if (href.includes("19990204c")) return "Wizards sales announcement · 3 February 1999";
    if (/faq\.asp/i.test(href)) return "Wizards FAQ · updated 30 September 1999";
    if (/booster\.asp/i.test(href)) return "Wizards’ original booster description";
    return "Archived Wizards of the Coast source";
  }
  if (url.hostname === "corporate.pokemon.co.jp") return "Pokémon corporate chronology";
  if (url.hostname === "www.pokemon-card.com") return "Official Pokémon card-game chronicle";
  if (url.hostname === "www.fanaticscollect.com") return "Fanatics Collect auction record";
  if (url.hostname === "comics.ha.com") return "Heritage Auctions lot record";
  if (url.hostname === "www.psacard.com") {
    if (url.pathname.includes("cardfacts")) {
      const entry = url.pathname.split("/").filter(Boolean).at(-2) || "card";
      const name = entry.split("-holo-")[0].replace(/(^|[- ])\w/g, (value) => value.replace("-", " ").toUpperCase());
      return `PSA CardFacts · ${name}`;
    }
    if (url.pathname.includes("/cert/")) return "PSA public population reading · shadowless Machamp";
    if (url.pathname.includes("pack-guide")) return "PSA Pokémon Pack Variation Guide";
    if (url.pathname.includes("pokemon-error-guide")) return "PSA Pokémon Error Guide";
    if (url.pathname.includes("psasetregistry")) return "PSA Machamp master checklist";
    return "PSA official population report";
  }
  if (url.hostname === "www.cgccards.com") return "CGC English first-edition Base Set catalog";
  if (url.hostname === "www.cgcgrading.com") {
    if (url.pathname.includes("ghost-stamp")) return "CGC Ghost Stamp investigation · 7 June 2022";
    if (url.pathname.includes("first-editions")) return "CGC first-edition identification guide";
    return "CGC Base Set variant study";
  }
  return url.hostname.replace(/^www\./, "");
}

/** Server-rendered. The dated charts do not request live market or population data. */
export function ResearchGraphic({ graphic }: { graphic: ResearchGraphicPlacement }) {
  const asset = assets.get(graphic.assetName);
  if (!asset) throw new Error(`Missing research graphic: ${graphic.assetName}`);
  const titleId = `research-graphic-title-${graphic.id}`;
  const captionId = `research-graphic-caption-${graphic.id}`;
  const sources = [...new Set(asset.sources)];
  const dataNotes = asset.dataNotes?.map((note) => note.replace("Source data: data/base-set/market.json", "Published market snapshot"));

  return <figure
    id={`research-graphic-${graphic.id}`}
    className={styles.figure}
    data-research-graphic={graphic.id}
    aria-labelledby={titleId}
    aria-describedby={captionId}
  >
    <header className={styles.heading}>
      <p className={styles.eyebrow}>The illustrated reference</p>
      <h3 id={titleId}>{asset.title}</h3>
    </header>
    <a className={styles.imageLink} href={asset.png} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size graphic: ${asset.title}`}>
      {/* The native export stays available for close reading and sharing. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset.png} alt={asset.alt} width={asset.width} height={asset.height} loading="lazy" decoding="async" />
    </a>
    <figcaption className={styles.caption}>
      <p id={captionId}>{asset.caption}</p>
      <div className={styles.actions}>
        <a href={asset.png} target="_blank" rel="noopener noreferrer">Open full-size graphic</a>
        <a href={asset.svg} target="_blank" rel="noopener noreferrer">Open scalable SVG</a>
      </div>
      <details className={styles.details}>
        <summary>Read the graphic as text</summary>
        <div className={styles.detailBody}>
          <p>{asset.alt}</p>
          {dataNotes?.length ? <ul>{dataNotes.map((note) => <li key={note}>{note}</li>)}</ul> : null}
        </div>
      </details>
      <details className={styles.details}>
        <summary>View {sources.length === 1 ? "the source record" : `${sources.length} source records`}</summary>
        <ul className={styles.sources}>{sources.map((href, index) => <li key={href}>
          <a href={href} target="_blank" rel="noopener noreferrer">{sourceLabel(href)}{sources.filter((source) => sourceLabel(source) === sourceLabel(href)).length > 1 ? ` · ${index + 1}` : ""}</a>
        </li>)}</ul>
      </details>
      <p className={styles.credit}>Original graphic by Satoshi Finds. Evidence reviewed {new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${manifest.checked}T12:00:00Z`))}.</p>
    </figcaption>
  </figure>;
}
