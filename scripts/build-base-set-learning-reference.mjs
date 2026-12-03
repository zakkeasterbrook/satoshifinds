import fs from "node:fs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const checklist = read("data/base-set/cards.json");
const learning = read("data/base-set/card-learning.json");
const target = "public/data/base-set/english-first-edition.json";
const reference = read(target);
const notesByNumber = new Map(learning.cards.map((card) => [card.number, card]));
if (checklist.length !== 102 || reference.cards.length !== 102 || notesByNumber.size !== 102) throw new Error("The complete 102-card scope must be preserved.");

const fieldNames = ["hp", "stage", "level", "nationalPokedexNumbers", "evolvesFrom", "attacks", "powers", "weaknesses", "resistances", "retreatCost", "convertedRetreatCost", "mechanicsSourceUrl", "mechanicsNote"];
reference.schemaVersion = "1.2.0";
reference.cardLearning = Object.fromEntries(Object.entries(learning).filter(([key]) => key !== "cards"));
reference.cardBack = {
  recordUrl: `${reference.canonicalUrl}#card-back`,
  scope: "The standard English back does not carry a first-edition stamp or numbered checklist position. The front establishes the printing; both sides matter when examining an individual specimen.",
  photographScope: "The displayed partner photograph shows six English-design card backs. It is not a matched reverse scan of the front reference and does not establish a first-edition printing, authenticity or an inverted-back error.",
  expertBackPhotoUrl: "https://s3.amazonaws.com/ccg-corporate-production/news-images/Charizard%20Back_tb20250801133232901.jpg",
  sourceUrls: ["https://www.cgccards.uk/news/article/14311/", "https://www.psacard.com/info/tcg/pokemon-error-guide"],
};
reference.sourceUrls = [...new Set([...reference.sourceUrls, ...learning.sources.map((source) => source.url), ...learning.cards.flatMap((card) => card.sourceUrls), ...reference.cardBack.sourceUrls])];
for (const card of reference.cards) {
  const metadata = checklist.find((item) => item.number === card.number);
  const note = notesByNumber.get(card.number);
  if (!metadata || !note || metadata.name !== note.name || metadata.category !== note.category) throw new Error(`Identity mismatch at ${card.number}.`);
  for (const field of ["attacks", "powers"]) {
    const expected = (metadata[field] || []).map((entry) => entry.name).join("|");
    const actual = note[field].map((entry) => entry.name).join("|");
    if (expected !== actual) throw new Error(`Missing or misordered ${field} at ${card.number}.`);
  }
  card.inspectorUrl = `${reference.canonicalUrl}#card-${String(card.number).padStart(3, "0")}`;
  card.mechanics = Object.fromEntries(fieldNames.map((field) => [field, metadata[field] ?? null]));
  card.learning = note;
  card.sourceUrls = [...new Set([...card.sourceUrls, ...note.sourceUrls])];
}
fs.writeFileSync(target, JSON.stringify(reference, null, 2) + "\n");

const markdownFile = "public/data/base-set/english-first-edition.md";
const heading = "## Read every card — historical mechanics and learning notes";
const original = fs.readFileSync(markdownFile, "utf8").split(heading)[0].trimEnd();
const lines = ["", "", heading, "", learning.scope, "", "These are original explanations of the historical printed effects. Per-card source notes flag differences in reference transcriptions. They are not live prices, authentication conclusions or current tournament rulings.", "", "### Reading the back", "", reference.cardBack.scope, "", reference.cardBack.photographScope, "", `[Open the back exhibit](${reference.cardBack.recordUrl}). [CGC's photographed print comparison](${reference.cardBack.sourceUrls[0]}). [PSA's error guide](${reference.cardBack.sourceUrls[1]}).`, ""];
for (const card of reference.cards) {
  const note = card.learning;
  const mechanics = card.mechanics;
  lines.push(`### ${card.number}/102 — ${card.name}`, "", note.summary, "");
  if (card.category === "pokemon") {
    const evolution = mechanics.evolvesFrom ? `; evolves from ${mechanics.evolvesFrom}` : "";
    lines.push(`${mechanics.stage}; ${mechanics.hp} HP; ${card.type} type${evolution}.`, "");
    if (mechanics.level) lines.push(`Printed level: ${mechanics.level}. Pokédex: ${(mechanics.nationalPokedexNumbers || []).join(", ")}. These descriptive numbers are separate from ${card.number}/102.`, "");
  }
  for (const power of note.powers) lines.push(`**Pokémon Power — ${power.name}.** ${power.explanation}`, "");
  for (const attack of note.attacks) {
    const printed = mechanics.attacks.find((item) => item.name === attack.name);
    const cost = printed.cost?.length ? printed.cost.join(" + ") : "No Energy requirement";
    const damage = printed.damage === "" || printed.damage == null ? "effect-only damage field" : `printed damage ${printed.damage}`;
    lines.push(`**${attack.name}** — ${cost}; ${damage}. ${attack.explanation}`, "");
  }
  if (note.effect) lines.push(`**Effect.** ${note.effect}`, "");
  if (card.category === "pokemon") {
    const describe = (items) => items?.length ? items.map((item) => `${item.type} ${item.value}`).join(", ") : "None";
    lines.push(`Weakness: ${describe(mechanics.weaknesses)}. Resistance: ${describe(mechanics.resistances)}. Printed retreat requirement: ${mechanics.convertedRetreatCost ?? 0} Colorless Energy units.`, "");
  }
  lines.push(`**Reading note.** ${note.watchFor}`, "");
  for (const sourceNote of note.sourceNotes || []) lines.push(`**Source comparison.** ${sourceNote}`, "");
  lines.push(`Illustrator: ${card.illustrator || "See the source card"}. Rarity: ${card.rarity}.`, "", `Collector note: ${card.note}`, "", `[Open the detailed inspector](${card.inspectorUrl}). Sources: ${note.sourceUrls.map((url, index) => `[${index + 1}](${url})`).join(" · ")}.`, "");
}
fs.writeFileSync(markdownFile, (original + lines.join("\n")).trimEnd() + "\n");
console.log(`Exported ${reference.cards.length} learning records, ${learning.cards.reduce((n, card) => n + card.attacks.length, 0)} attacks and all source notes.`);
