import fs from "node:fs";
import path from "node:path";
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
  rarity: string;
  type: string;
  href?: string;
  image?: string;
  marks: ChecklistMark[];
  group: string;
  secret?: boolean;
  tcgplayerProductId?: string;
  tcgplayerPrinting?: string;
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

const ROSTER_DIR = path.join(process.cwd(), "data/checklists/sets");

const GROUP_LABELS: Record<string, string> = {
  subjects: "Cards",
  main: "Cards",
  specials: "Specials",
  insert: "Inserts",
  "participation-prize": "Participation prizes",
  trophy: "Trophies",
};

export function groupLabel(group: string) {
  return GROUP_LABELS[group] || group.replace(/-/g, " ");
}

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
      rarity: "",
      type: "",
      href: `/carddass/${encodeURIComponent(card.id)}`,
      marks: greenRed,
      group: "subjects",
    }));

  const partSpecials = specials
    .filter((card) => card.part === part)
    .map((card) => ({
      id: card.id,
      number: "—",
      name: card.title,
      variant: "Single-version special",
      rarity: "",
      type: "",
      href: `/carddass/${encodeURIComponent(card.id)}`,
      marks: have,
      group: "specials",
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
    rarity: "",
    type: "",
    href: `/research/${encodeURIComponent(project.slug)}/cards/${encodeURIComponent(card.id)}`,
    image: card.front || undefined,
    marks: have,
    group: "subjects",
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

type RosterSource = { id?: string; title?: string; url?: string };
type RosterVariantDef = { id?: string; name?: string; description?: string };
type RosterCard = {
  id?: string;
  number?: string;
  printedNumber?: string;
  name?: string;
  rarity?: string | null;
  type?: string | null;
  variants?: string[];
  image?: string | null;
  section?: string;
  secret?: boolean;
  notes?: string | null;
  tcgplayerProductId?: string;
  tcgplayerPrinting?: string;
};
type RosterFile = {
  schemaVersion?: number;
  set?: {
    id?: string;
    name?: string;
    language?: string;
    publisher?: string;
    releaseDate?: string;
    totalCards?: number | null;
    secretCards?: number;
    printVariants?: RosterVariantDef[];
    notes?: string | null;
  };
  sources?: RosterSource[];
  cards?: RosterCard[];
};

function normalize(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

type SiteCardLink = { href: string; name: string; text: string };

function siteCardLinks(): SiteCardLink[] {
  const links: SiteCardLink[] = [];

  for (const card of [...catalog, ...specials]) {
    const href = `/carddass/${encodeURIComponent(card.id)}`;
    const title = "title" in card ? card.title : "";
    links.push({
      href,
      name: title,
      text: normalize(`${title} ${card.id} carddass part ${card.part}`),
    });
  }

  for (const card of [marketing, ...pikachuCards]) {
    links.push({
      href: `/pikachu/${encodeURIComponent(card.id)}`,
      name: card.title,
      text: normalize(`${card.id} ${card.title} ${card.family ?? ""} ${card.note} ${card.variants.join(" ")}`),
    });
  }

  for (const project of getProjects()) {
    for (const card of project.cards) {
      links.push({
        href: `/research/${encodeURIComponent(project.slug)}/cards/${encodeURIComponent(card.id)}`,
        name: card.title,
        text: normalize(`${project.slug} ${project.title} ${card.id} ${card.title} ${card.number} ${card.note} ${(card.tags || []).join(" ")}`),
      });
    }
  }

  return links;
}

function hrefForRosterCard(setId: string, card: RosterCard, links: SiteCardLink[]): string | undefined {
  const name = normalize(card.name || "");
  const printed = normalize(card.printedNumber || "");
  const number = normalize(card.number || "");
  const setText = normalize(setId.replace(/-/g, " "));
  const matches = links.filter((link) => {
    if (name && normalize(link.name) !== name && !link.text.includes(name)) return false;
    const hasNumber =
      (printed && printed !== "unnumbered" && link.text.includes(printed)) ||
      (number && link.text.includes(number));
    if (!hasNumber) return false;
    if (setId === "base-set" && link.text.includes("base set 2")) return false;
    if (setId === "jungle" && link.text.includes("japanese")) return false;
    if (setId === "topps-tv-series-1") return link.text.includes("topps series 1") || link.text.includes("topps tv2");
    if (setId === "topps-tv-series-2") return link.text.includes("topps series 2");
    if (setId === "topps-tv-series-3") return link.text.includes("topps series 3");
    if (setId === "world-challenge-summer-2000") return link.text.includes("world challenge");
    if (setId === "base-set") return link.text.includes("base set") || /\bbase\b/.test(link.text);
    return link.text.includes(setText) || link.text.includes(normalize(setId));
  });
  const unique = [...new Map(matches.map((item) => [item.href, item])).values()];
  return unique.length === 1 ? unique[0].href : undefined;
}

function displayNumber(card: RosterCard) {
  const printed = (card.printedNumber || "").trim();
  if (printed && printed !== "unnumbered" && printed.length <= 16) return printed;
  return (card.number || card.id || "—").trim() || "—";
}

function displayField(value: string | null | undefined) {
  return (value || "").trim();
}

function optionalImage(value: string | null | undefined) {
  const image = (value || "").trim();
  return image || undefined;
}

function variantMarks(card: RosterCard, defs: RosterVariantDef[]): ChecklistMark[] {
  const names = new Map((defs || []).map((def) => [def.id, def.name || def.id || ""]));
  const marks = (card.variants || [])
    .map((id) => {
      const label = names.get(id) || id;
      return label ? { key: id, label } : null;
    })
    .filter((mark): mark is ChecklistMark => Boolean(mark));
  return marks.length ? marks : have;
}

function variantSummary(marks: ChecklistMark[]) {
  return marks.map((mark) => mark.label).join(" · ");
}

function readRosterFiles(): RosterFile[] {
  if (!fs.existsSync(ROSTER_DIR)) return [];
  let files: string[] = [];
  try {
    files = fs.readdirSync(ROSTER_DIR).filter((file) => file.endsWith(".json")).sort();
  } catch {
    return [];
  }

  const rosters: RosterFile[] = [];
  for (const file of files) {
    try {
      const data = JSON.parse(fs.readFileSync(path.join(ROSTER_DIR, file), "utf8")) as RosterFile;
      if (data.schemaVersion !== 1 || !data.set?.id || !Array.isArray(data.cards)) continue;
      rosters.push(data);
    } catch {
      // A malformed file is skipped so a missing or partial data folder cannot fail the build.
    }
  }
  return rosters;
}

function rosterSet(data: RosterFile, links: SiteCardLink[]): ChecklistSet | null {
  const set = data.set;
  if (!set?.id || !set.name) return null;
  const defs = set.printVariants || [];
  const cards = (data.cards || [])
    .filter((card) => card.id && card.name)
    .map((card) => {
      const marks = variantMarks(card, defs);
      return {
        id: card.id as string,
        number: displayNumber(card),
        name: card.name as string,
        variant: variantSummary(marks),
        rarity: displayField(card.rarity),
        type: displayField(card.type),
        href: hrefForRosterCard(set.id as string, card, links),
        image: optionalImage(card.image),
        marks,
        group: card.section || "main",
        secret: Boolean(card.secret),
        tcgplayerProductId: card.tcgplayerProductId,
        tcgplayerPrinting: card.tcgplayerPrinting,
      };
    });

  if (!cards.length) return null;

  const year = (set.releaseDate || "").slice(0, 4);
  const kicker = [set.publisher, set.language, year].filter(Boolean).join(" / ").toUpperCase();
  const official = set.totalCards == null ? `${cards.length} documented cards` : `${set.totalCards} official cards`;
  const inserts = cards.filter((card) => card.group !== "main" && card.group !== "subjects").length;
  const extras = inserts ? ` plus ${inserts} additional documented cards outside the printed total` : "";
  const imageNote = cards.every((card) => !card.image)
    ? " Images are omitted here, in line with the media-rights policy recorded in the roster data."
    : "";

  return {
    slug: set.id,
    title: set.name,
    kicker: kicker || "SOURCED SET ROSTER",
    description: `A printable checklist of ${set.name}: ${official}${extras}. Rarity, type, and print variants follow the sourced roster.`,
    note: `${(set.notes || "Sourced set roster.").trim()} Only cards and variants listed in the roster are shown.${imageNote}`,
    sourceHref: "/checklists",
    sourceLabel: "All set checklists",
    ebayQuery: `${set.name} Pokemon card`,
    cards,
  };
}

export function getChecklistSets(): ChecklistSet[] {
  const sets = [carddassPart(1), carddassPart(2)];
  for (const project of getProjects()) {
    if (project.cards.length > 0) sets.push(projectSet(project));
  }
  const links = siteCardLinks();
  for (const data of readRosterFiles()) {
    const set = rosterSet(data, links);
    if (set && !sets.some((existing) => existing.slug === set.slug)) sets.push(set);
  }
  return sets;
}

export function getChecklist(slug: string) {
  return getChecklistSets().find((set) => set.slug === slug);
}

function coveredByPublishedSet(family: string, title: string, sets: ChecklistSet[]) {
  const text = normalize(`${family} ${title}`);
  if (/\bcarddass\b|\bkfc\b/.test(text)) return true;

  for (const set of sets) {
    const slug = set.slug;
    if (slug.startsWith("carddass") || slug === "1998-kfc-pokemon") continue;
    if (slug === "base-set") {
      if (text.includes("base set 2")) continue;
      if (text.includes("english base set") || text.includes("base set") || /(^| )base( |$)/.test(text)) return true;
      continue;
    }
    if (slug === "jungle") {
      if (text.includes("japanese")) continue;
      if (text.includes("jungle")) return true;
      continue;
    }
    if (slug === "fossil" && text.includes("fossil")) return true;
    if (slug === "team-rocket" && text.includes("team rocket")) return true;
    if (slug === "topps-tv-series-1" && (text.includes("topps series 1") || text.includes("topps tv2"))) return true;
    if (slug === "topps-tv-series-2" && text.includes("topps series 2")) return true;
    if (slug === "topps-tv-series-3" && text.includes("topps series 3")) return true;
    if (slug === "world-challenge-summer-2000" && text.includes("world challenge")) return true;
    const tokens = normalize(slug.replace(/-/g, " "));
    if (tokens && text.includes(tokens)) return true;
  }
  return false;
}

export function getChecklistGaps(): ChecklistGap[] {
  const sets = getChecklistSets();
  const archive = [marketing, ...pikachuCards];
  const families = new Map<string, number>();

  for (const card of archive) {
    const family = (card.family || card.title.split("·")[0] || card.title).trim();
    if (coveredByPublishedSet(family, card.title, sets)) continue;
    families.set(family, (families.get(family) || 0) + 1);
  }

  const examples = [...families.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => (count > 1 ? `${name} (${count})` : name));

  if (!examples.length) return [];

  const published = sets.map((set) => set.title).join(", ");
  return [
    {
      title: "Sets that still lack a sourced roster",
      detail: `Checklists are published only when a complete card list exists in the catalog or in data/checklists/sets. Current lists: ${published}. The Pikachu archive also documents ${archive.length} cards (${coverageLabel}) from other releases that do not yet have a full set roster in the repo.`,
      examples,
    },
  ];
}
