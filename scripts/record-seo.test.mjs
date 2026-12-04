import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  CHECKLIST_SEO_TITLES,
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  INDEXABLE_ITEM_MINIMUM,
  INDEXABLE_ITEM_MINIMUM_BY_ROUTE,
  TITLE_MAX,
  indexableItemMinimum,
  carddassRecordDescription,
  carddassRecordHeading,
  checklistDescription,
  checklistHeading,
  fitSiteTitle,
  isIndexableCount,
  pikachuRecordDescription,
  pikachuRecordHeading,
  pikachuRecordSources,
  researchCardDescription,
  researchCardHeading,
  researchProjectHeading,
} from "../src/lib/record-seo.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

test("Pikachu record citations retain reverse-specific evidence and remove duplicate references", () => {
  const family = "https://example.org/family";
  const reverse = "https://example.org/comparison";
  assert.deepEqual(pikachuRecordSources({ sources: [family], back: { sources: [family, reverse] } }), [family, reverse]);
  assert.deepEqual(pikachuRecordSources({ sources: [family], back: null }), [family]);
  assert.deepEqual(pikachuRecordSources({}), []);
});

function allPikachuCards() {
  const cards = JSON.parse(fs.readFileSync(path.join(root, "src/data/pikachu/cards.json"), "utf8"));
  const details = JSON.parse(fs.readFileSync(path.join(root, "src/data/pikachu/details.json"), "utf8"));
  const merged = cards.map((card) => ({ ...card, ...(details[card.id] || {}) }));
  const marketing = {
    ...(details.P004 || {}),
    id: "P004",
    year: 1996,
    title: "Ivy Pikachu · marketing sample",
    date: "1996 marketing appearance · printing date unknown",
    language: "JP",
    kind: "Marketing sample",
    note: "A documented physical variant with shifted artwork, exposed leaves below the foot, and the correct Kinebuchi credit. No documented public release. The advertising appearance does not establish an earliest printing or a distribution date.",
    variants: ["Shifted illustration; visible leaves below the foot; correct Kinebuchi credit."],
  };
  return [marketing, ...merged];
}

function assertUniqueSeo(records, label) {
  const titles = new Map();
  const descriptions = new Map();
  for (const record of records) {
    const title = fitSiteTitle(record.heading);
    const description = record.description;
    assert.ok(title.length <= TITLE_MAX, `${label} ${record.id}: title is ${title.length} chars: ${title}`);
    assert.ok(
      description.length >= DESCRIPTION_MIN && description.length <= DESCRIPTION_MAX,
      `${label} ${record.id}: description is ${description.length} chars: ${description}`,
    );
    const titleOwner = titles.get(title);
    assert.equal(titleOwner, undefined, `${label} duplicate title "${title}" on ${record.id} and ${titleOwner}`);
    titles.set(title, record.id);
    const descriptionOwner = descriptions.get(description);
    assert.equal(
      descriptionOwner,
      undefined,
      `${label} duplicate description on ${record.id} and ${descriptionOwner}: ${description}`,
    );
    descriptions.set(description, record.id);
  }
}

test("INDEXABLE_ITEM_MINIMUM is 3 and lifts at that count", () => {
  assert.equal(INDEXABLE_ITEM_MINIMUM, 3);
  assert.equal(isIndexableCount(0), false);
  assert.equal(isIndexableCount(2), false);
  assert.equal(isIndexableCount(3), true);
  assert.equal(isIndexableCount(12), true);
});

test("indexable minimum is per-route, with /gifts at 2 and others at 3", () => {
  assert.equal(INDEXABLE_ITEM_MINIMUM_BY_ROUTE["/gifts"], 2);
  assert.equal(indexableItemMinimum(), 3);
  assert.equal(indexableItemMinimum("/blog"), 3);
  assert.equal(indexableItemMinimum("/gifts"), 2);
  assert.equal(isIndexableCount(1, "/gifts"), false);
  assert.equal(isIndexableCount(2, "/gifts"), true);
  assert.equal(isIndexableCount(2, "/blog"), false);
  assert.equal(isIndexableCount(3, "/blog"), true);
});

test("fitSiteTitle keeps the suffix when it fits and shortens the label first", () => {
  assert.equal(fitSiteTitle("Blog"), "Blog | Satoshi Finds");
  assert.ok(fitSiteTitle("A reasonably short title").endsWith(" | Satoshi Finds"));
  const long = fitSiteTitle("Pokémon Card Game World Challenge Summer 2000 (Japan) promo cards checklist");
  assert.ok(long.length <= TITLE_MAX, long);
  assert.ok(long.includes("Satoshi Finds") || long.includes("World Challenge"), long);
});

test("generated Pikachu, Carddass, and research record titles are unique and within limits", () => {
  const pikachu = allPikachuCards().map((card) => ({
    id: `pikachu/${card.id}`,
    heading: pikachuRecordHeading(card),
    description: pikachuRecordDescription(card),
  }));

  const catalog = JSON.parse(fs.readFileSync(path.join(root, "src/data/carddass/catalog.json"), "utf8"));
  const specials = JSON.parse(fs.readFileSync(path.join(root, "src/data/carddass/specials.json"), "utf8"));
  const carddass = [...catalog, ...specials].map((card) => ({
    id: `carddass/${card.id}`,
    heading: carddassRecordHeading(card),
    description: carddassRecordDescription(card),
  }));

  const projects = JSON.parse(fs.readFileSync(path.join(root, "src/data/projects.generated.json"), "utf8"));
  const research = [];
  for (const project of projects) {
    research.push({
      id: `research/${project.slug}`,
      heading: researchProjectHeading(project),
      description: project.excerpt || `Research collection ${project.title} from Satoshi Finds, with documented cards and sources.`,
    });
    for (const card of project.cards || []) {
      research.push({
        id: `research/${project.slug}/cards/${card.id}`,
        heading: researchCardHeading(card, project),
        description: researchCardDescription(card, project),
      });
    }
  }

  assertUniqueSeo([...pikachu, ...carddass, ...research], "record");

  const bicycle = pikachu.filter((record) => record.id.includes("/X0") || record.id.endsWith("/X12") || record.id.endsWith("/X10"));
  // The 11 shared "Bicycle playing cards" records must each include their catalog id.
  const bicycleIds = ["X01","X02","X03","X04","X05","X06","X07","X08","X09","X10","X12"];
  for (const id of bicycleIds) {
    const record = pikachu.find((item) => item.id === `pikachu/${id}`);
    assert.ok(record, `missing ${id}`);
    assert.ok(record.heading.includes(id), record.heading);
    assert.ok(record.heading.startsWith("Bicycle playing cards"), record.heading);
  }
});

test("checklist titles stay unique and at most 60 characters", () => {
  const rosters = fs.readdirSync(path.join(root, "data/checklists/sets")).filter((name) => name.endsWith(".json"));
  const sets = [
    { slug: "carddass-part-1", title: "1996 Carddass Part 1", cards: new Array(80) },
    { slug: "carddass-part-2", title: "1996 Carddass Part 2", cards: new Array(80) },
    { slug: "1998-kfc-pokemon", title: "Seven little cards: the 1998 KFC Pokémon promotion", cards: new Array(7) },
  ];
  for (const name of rosters) {
    const data = JSON.parse(fs.readFileSync(path.join(root, "data/checklists/sets", name), "utf8"));
    if (data.set?.id && data.set?.name) {
      sets.push({ slug: data.set.id, title: data.set.name, cards: data.cards || [] });
    }
  }
  assertUniqueSeo(
    sets.map((set) => ({
      id: `checklists/${set.slug}`,
      heading: checklistHeading(set),
      description: checklistDescription(set),
    })),
    "checklist",
  );
  assert.equal(checklistHeading({ slug: "topps-tv-series-1", title: "Pokémon TV Animation Edition Series 1" }), "Topps TV Series 1 checklist");
  assert.ok(CHECKLIST_SEO_TITLES["world-challenge-summer-2000"]);
});
