import { displayDate } from "../lib/reports";
import { site, siteOrigin } from "../lib/site";
import type { ResearchProject } from "../lib/projects";
import CopyCitation from "./CopyCitation";
import styles from "./ResearchCitation.module.css";

type Note = {
  id: string;
  heading: string;
  finding: string;
  sources: { label: string; href: string }[];
};

const pokemonNotes: Note[] = [
  {
    id: "pikachu-identification",
    heading: "Identifying Pikachu 025",
    finding: "The black panel above Pikachu gives its species number, 025. Page 7 pairs a front with a reverse from another copy so you can compare the two circular charts and the BANDAI 1996 maker line.",
    sources: [
      { label: "Illustrated comparison, p. 7", href: "/carddass/pages/7" },
      { label: "Pikachu 025 catalog photographs", href: "/carddass/025" },
    ],
  },
  {
    id: "paras-vileplume-rosters",
    heading: "Which part contained Paras and Vileplume?",
    finding: "Turn over Bandai’s printed Card List 1 and find 046 Paras in Part 1. Card List 3 places 045 Vileplume in Part 2. These two checklists resolve a disagreement among later rosters.",
    sources: [
      { label: "Card List 1, front and reverse", href: "/carddass/list-1" },
      { label: "Card List 3, front and reverse", href: "/carddass/list-3" },
      { label: "Author’s evidence notes, p. 227", href: "/before-the-booster/Before_the_Booster_satoshi.pdf#page=227" },
    ],
  },
];

const onePiece = "/research/1999-bandai-one-piece";
const kfc = "/research/1998-kfc-pokemon";

const projectNotes: Record<string, Note[]> = {
  "1999-bandai-one-piece": [
    {
      id: "first-stage-vending-display",
      heading: "What did ¥100 buy?",
      finding: "Bandai’s First Stage vending display advertises four cards for ¥100 and lists 42 designs, including six prisms. The sign gives the assortment and price. It leaves the chance of drawing a prism unspecified.",
      sources: [
        { label: "Annotated vending display, p. 12", href: onePiece + "/pages/12" },
        { label: "Original Bandai display scan", href: "https://grandlinewiki.net/images/tcg/hyperbattle/1ststagelg.png" },
      ],
    },
    {
      id: "luffy-c01-c02",
      heading: "Two Luffy cards with different printed powers",
      finding: "On page 23, the lower-right number on C01 reads 500 and the number on C02 reads 250. The illustrated plate credits both fronts to Grand Line Wiki. The C01 catalog record also shows a matched front and reverse from a specimen with PSA certificate 148671360.",
      sources: [
        { label: "C01 and C02 side by side, p. 23", href: onePiece + "/pages/23" },
        { label: "C01 specimen and scan credits", href: onePiece + "/cards/c01" },
        { label: "C02 catalog record", href: onePiece + "/cards/c02" },
      ],
    },
    {
      id: "1999-release-count",
      heading: "Why the report gives both 43 and 44",
      finding: "The report documents 42 First Stage cards and the C-J1 giveaway in calendar 1999. S-T1 brings the count to 44 when cards carrying a 1999 imprint are included. Its first distribution date remains unresolved.",
      sources: [
        { label: "C-J1 giveaway evidence", href: onePiece + "/cards/c-j1" },
        { label: "S-T1 imprint and dating evidence", href: onePiece + "/cards/s-t1" },
      ],
    },
  ],
  "1998-kfc-pokemon": [
    {
      id: "dragonite-149",
      heading: "Why Dragonite says 149 in a seven-design game",
      finding: "Dragonite’s 149 is its Pokémon number. The seven illustrated fronts identify the seven subjects in the KFC game. Each catalog record uses the same reverse scan as a design reference.",
      sources: [
        { label: "Dragonite front and shared reverse", href: kfc + "/cards/149" },
        { label: "All seven front scans", href: "/_projects/1998-kfc-pokemon/assets/complete-set.png" },
      ],
    },
    {
      id: "kfc-game-rules",
      heading: "How the Kids’ Meal game worked",
      finding: "KFC’s booklet tells players to collect four matching Pokémon. It pictures the card game among six Kids’ Meal items. A separate promotional advertisement shows the four beanbag characters.",
      sources: [
        { label: "Original KFC booklet", href: "/_projects/1998-kfc-pokemon/assets/originals/1998KFCBooklet.png" },
        { label: "Period beanbag advertisement", href: "/_projects/1998-kfc-pokemon/assets/originals/KFCBeanbags.png" },
      ],
    },
  ],
};

export function hasResearchCitation(slug: string) {
  return Object.hasOwn(projectNotes, slug);
}

export default function ResearchCitation({ project }: { project?: ResearchProject }) {
  const notes = project ? projectNotes[project.slug] : pokemonNotes;
  if (!notes) return null;

  const path = project ? "/research/" + project.slug : "/carddass";
  const url = new URL(path, siteOrigin()).href;
  const title = project?.title ?? "Before the Booster: The Illustrated History of Pokémon’s 1996 Carddass Cards";
  const publication = project
    ? [project.version, displayDate(project.date), project.updated && "Web report updated " + displayDate(project.updated)].filter(Boolean).join(". ")
    : "First public edition, October 2026";
  const citation = `${site.author}. ${title}. ${publication}. ${site.name}. ${url}`;

  return (
    <section id="cite" className={styles.panel} aria-labelledby="cite-heading">
      <h2 id="cite-heading">Cite this {project ? "report" : "book"}</h2>
      <div className={styles.citation}>
        <p>{site.author}. <cite>{title}</cite>. {publication}. {site.name}. <a href={url}>{url}</a></p>
        <CopyCitation text={citation} />
      </div>
      <h3>Evidence for specific claims</h3>
      <dl className={styles.notes}>
        {notes.map((note) => (
          <div key={note.id} id={note.id}>
            <dt><a href={"#" + note.id}>{note.heading}</a></dt>
            <dd>
              <p>{note.finding}</p>
              <ul aria-label={`Sources for ${note.heading}`}>
                {note.sources.map((source) => <li key={source.href}><a href={source.href}>{source.label}</a></li>)}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
