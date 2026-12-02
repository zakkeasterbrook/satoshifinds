import catalog from "../data/carddass/catalog.json";
import specials from "../data/carddass/specials.json";
import { cards as pikachuCards, coverageLabel, marketing } from "./pikachu";
import { getProjects, type ResearchProject } from "./projects";

export type ChecklistMark = {
  key: string;
  label: string;
};

export type ChecklistCard = {
  id: string;
  number: string;
  name: string;
  variant: string;
  href: string;
  marks: ChecklistMark[];
  group: "subjects" | "specials";
};

export type ChecklistSet = {
  slug: string;
  title: string;
  kicker: string;
  description: string;
  note: string;
  sourceHref: string;
  sourceLabel: string;
  ebayQuery: string;
  cards: ChecklistCard[];
};

export type ChecklistGap = {
  title: string;
  detail: string;
  examples: string[];
};

const greenRed: ChecklistMark[] = [
  { key: "green", label: "Green" },
  { key: "red", label: "Red" },
];

const have: ChecklistMark[] = [{ key: "have", label: "Have" }];

function numberedVariant(card: (typeof catalog)[number]) {
  const parts = [card.prism ? "Prism sticker" : "Regular card"];
  if (card.itoh) parts.push("Itoh reverse");
  return parts.join(" · ");
}

function carddassPart(part: 1 | 2): ChecklistSet {
  const subjects = catalog
    .filter((card) => card.part === part)
    .slice()
    .sort((a, b) => Number.parseInt(a.id, 10) - Number.parseInt(b.id, 10))
    .map((card) => ({
      id: card.id,
      number: card.id,
      name: card.title,
      variant: numberedVariant(card),
      href: `/carddass/${encodeURIComponent(card.id)}`,
      marks: greenRed,
      group: "subjects" as const,
    }));

  const partSpecials = specials
    .filter((card) => card.part === part)
    .map((card) => ({
      id: card.id,
      number: "—",
      name: card.title,
      variant: "Single-version special",
      href: `/carddass/${encodeURIComponent(card.id)}`,
      marks: have,
      group: "specials" as const,
    }));

  const fronts = subjects.length * 2 + partSpecials.length;

  return {
    slug: `carddass-part-${part}`,
    title: `1996 Carddass Part ${part}`,
    kicker: `POCKET MONSTERS / BANDAI / JAPAN / 1996`,
    description: `A printable checklist of the ${subjects.length} numbered subjects and ${partSpecials.length} specials documented for 1996 Bandai Pocket Monsters Carddass Part ${part}. Numbered subjects have green and red fronts (${fronts} fronts in this part).`,
    note: "This list follows the site catalog's corrected roster: Paras is Part 1; Vileplume is Part 2. It does not invent subjects or colors beyond those records. Specials are single-version title, map, and list cards.",
    sourceHref: "/carddass/catalog",
    sourceLabel: "Open the Carddass catalog",
    ebayQuery: `1996 Bandai Carddass Part ${part} Pokemon`,
    cards: [...subjects, ...partSpecials],
  };
}

function projectEbayQuery(project: ResearchProject) {
  return `${project.slug.replace(/-/g, " ")} card`;
}

function projectSet(project: ResearchProject): ChecklistSet {
  const cards = project.cards.map((card) => ({
    id: card.id,
    number: card.number || card.id,
    name: card.title,
    variant: card.tags.length ? card.tags.join(" · ") : "Documented card",
    href: `/research/${encodeURIComponent(project.slug)}/cards/${encodeURIComponent(card.id)}`,
    marks: have,
    group: "subjects" as const,
  }));

  return {
    slug: project.slug,
    title: project.title,
    kicker: `${project.category} / ${project.kind}`.toUpperCase(),
    description: `A printable checklist of the ${cards.length} cards documented in this research collection.`,
    note: "Only cards listed in this project's catalog are included. No additional numbers, names, or variants are inferred.",
    sourceHref: `/research/${encodeURIComponent(project.slug)}`,
    sourceLabel: "Open the research collection",
    ebayQuery: projectEbayQuery(project),
    cards,
  };
}

export function getChecklistSets(): ChecklistSet[] {
  const sets = [carddassPart(1), carddassPart(2)];
  for (const project of getProjects()) {
    if (project.cards.length > 0) sets.push(projectSet(project));
  }
  return sets;
}

export function getChecklist(slug: string) {
  return getChecklistSets().find((set) => set.slug === slug);
}

export function getChecklistGaps(): ChecklistGap[] {
  const archive = [marketing, ...pikachuCards];
  const covered = /carddass|kfc/i;
  const families = new Map<string, number>();

  for (const card of archive) {
    const family = (card.family || card.title.split("·")[0] || card.title).trim();
    if (covered.test(family) || covered.test(card.title)) continue;
    families.set(family, (families.get(family) || 0) + 1);
  }

  const examples = [...families.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => (count > 1 ? `${name} (${count})` : name));

  return [
    {
      title: "Pikachu archive releases",
      detail: `The Pikachu archive documents ${archive.length} cards (${coverageLabel}), including specimens from the releases below. Those releases do not have complete set rosters in the repo, so they are not published as checklists. Carddass and KFC Pikachu cards from the archive are already covered by the set lists above.`,
      examples,
    },
  ];
}
