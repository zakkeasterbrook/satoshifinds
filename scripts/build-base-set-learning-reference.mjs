import fs from "node:fs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const checklist = read("data/base-set/cards.json");
const learning = read("data/base-set/card-learning.json");
const visualGuide = read("data/base-set/card-visual-guide.json");
const wrapperGuide = read("data/base-set/wrapper-guide.json");
const releaseStory = read("data/base-set/release-story.json");
const sealedGuide = read("data/base-set/sealed-guide.json");
const target = "public/data/base-set/english-first-edition.json";
const reference = read(target);
const notesByNumber = new Map(learning.cards.map((card) => [card.number, card]));
if (checklist.length !== 102 || reference.cards.length !== 102 || notesByNumber.size !== 102) throw new Error("The complete 102-card scope must be preserved.");

const fieldNames = ["hp", "stage", "level", "nationalPokedexNumbers", "evolvesFrom", "attacks", "powers", "weaknesses", "resistances", "retreatCost", "convertedRetreatCost", "mechanicsSourceUrl", "mechanicsNote"];
reference.schemaVersion = "1.4.0";
reference.releaseStory = { ...releaseStory, recordUrl: `${reference.canonicalUrl}#release-story` };
reference.sealedProductGuide = { ...sealedGuide, recordUrl: `${reference.canonicalUrl}#sealed-inspection`, weightRecordUrl: `${reference.canonicalUrl}#pack-weights` };
reference.cardLearning = Object.fromEntries(Object.entries(learning).filter(([key]) => key !== "cards"));
reference.cardVisualGuide = {
  ...visualGuide,
  recordUrl: `${reference.canonicalUrl}#card-colors`,
  types: visualGuide.types.map((type) => ({ ...type, pokemonCardCount: checklist.filter((card) => card.category === "pokemon" && card.type === type.type).length })),
};
reference.wrapperGuide = { ...wrapperGuide, recordUrl: `${reference.canonicalUrl}#pack-art` };
reference.cardBack = {
  recordUrl: `${reference.canonicalUrl}#card-back`,
  scope: "The standard English back does not carry a first-edition stamp or numbered checklist position. The front establishes the printing; both sides matter when examining an individual specimen.",
  photographScope: "The displayed single-card research scan illustrates the English back design. The source does not establish its set, release year, edition or authenticity. It is not a matched reverse of the front comparison specimens or a verified 1999 first-edition scan.",
  photograph: {
    imageUrl: "https://www.satoshifinds.org/images/blog/english-1st-edition-base-set/english-card-back-research.png",
    width: 297,
    height: 411,
    source: "Nahar, Islam, Awrangjeb and Verhoeve, Automated corner grading of trading cards, Figure 4(d), page 5",
    sourceUrl: "https://doi.org/10.1016/j.compind.2024.104187",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    changes: "Complete Figure 4(d) panel extracted; no retouching or resampling.",
    useScope: "Small editorial comparison. Research-image license does not transfer ownership of Pokémon artwork or marks, establish card authenticity or imply endorsement.",
  },
  expertBackPhotoUrl: "https://s3.amazonaws.com/ccg-corporate-production/news-images/Charizard%20Back_tb20250801133232901.jpg",
  sourceUrls: ["https://www.cgccards.uk/news/article/14311/", "https://www.psacard.com/info/tcg/pokemon-error-guide", "https://doi.org/10.1016/j.compind.2024.104187"],
};
reference.sourceUrls = [...new Set([...reference.sourceUrls, ...learning.sources.map((source) => source.url), ...learning.cards.flatMap((card) => card.sourceUrls), ...reference.cardBack.sourceUrls, ...visualGuide.sourceUrls, ...wrapperGuide.sourceUrls, ...releaseStory.sources.map((source) => source.url), ...sealedGuide.sources.map((source) => source.url)])];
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
lines.push(`Research image: ${reference.cardBack.photograph.source}. [Paper](${reference.cardBack.photograph.sourceUrl}), [CC BY 4.0](${reference.cardBack.photograph.licenseUrl}). ${reference.cardBack.photograph.changes} ${reference.cardBack.photograph.useScope}`, "", "### Card types, colors and release context", "", visualGuide.scope, "", visualGuide.colorMethod, "", "| Type | Display color | Illustrative HEX | Numbered Pokémon cards | Example | Energy |", "| --- | --- | --- | ---: | --- | --- |");
for (const type of reference.cardVisualGuide.types) lines.push(`| ${type.type} | ${type.colorName} | ${type.displayHex} | ${type.pokemonCardCount} | ${type.exampleName} ${type.exampleNumber}/102 | ${type.energyName} ${type.energyNumber}/102 |`);
lines.push("");
for (const type of reference.cardVisualGuide.types) lines.push(`**${type.type}.** ${type.note}`, "");
for (const release of visualGuide.releaseReading) lines.push(`**${release.label}.** ${release.meaning} [Source](${release.sourceUrl}).`, "");
lines.push("### Wrapper artworks and printings", "", `${wrapperGuide.artworks.join(", ")}. ${wrapperGuide.artworkScope}`, "");
for (const printing of wrapperGuide.printings) lines.push(`**${printing.name}.** ${printing.identification} [PSA guide](${printing.sourceUrl}). [External reference photograph](${printing.externalReferenceImageUrl}).`, "");
lines.push(wrapperGuide.uncutSheetScope, "", `[Heritage's photographed wrapper sheet](${wrapperGuide.sourceUrls[1]}). ${wrapperGuide.imageRights}`, "", `Unverified: ${wrapperGuide.unknowns.join("; ")}.`, "");
const releaseSource = (id) => releaseStory.sources.find((source) => source.id === id);
lines.push("### The 1999 retail family", "", releaseStory.scope, "", releaseStory.introduction, "", releaseStory.starter.description, "", `[Original starter specification](${releaseSource(releaseStory.starter.sourceId).url}).`, "", "| Theme deck | Types | Featured holo | Cards | Original source |", "| --- | --- | --- | ---: | --- |");
for (const deck of releaseStory.themes) lines.push(`| ${deck.name} | ${deck.types} | ${deck.featuredHolo} ${deck.featuredCardNumber}/102 | ${deck.cardCount} | [Deck list](${releaseSource(deck.sourceId).url}) |`);
lines.push("", releaseStory.themesNote, "", releaseStory.boosters.artworkNote, "");
for (const event of releaseStory.timeline) lines.push(`**${event.label} — ${event.title}.** ${event.text} ${event.sourceIds.map((id) => `[${releaseSource(id).label}](${releaseSource(id).url})`).join(" · ")}.`, "");
lines.push(releaseStory.retailNote, "", releaseStory.unknownRegionalShipping, "", `The archive filenames ${releaseStory.archiveFiles.map((file) => `\`${file.filename}\` (${file.printedDate})`).join(" and ")} are identifiers; the dates in parentheses are the printed release dates.`, "", `[Open the retail-family exhibit](${reference.releaseStory.recordUrl}).`, "");
const sealedSource = (id) => sealedGuide.sources.find((source) => source.id === id);
lines.push("### Box wrapping, pack seals and crimps", "", sealedGuide.scope, "", sealedGuide.boxInspection.specimenScope, "", `A box survey should cover: ${sealedGuide.boxInspection.faces.join(", ")}. Inspection details: ${sealedGuide.boxInspection.focus.join(", ")}.`, "", `Not established by the reviewed evidence: ${sealedGuide.boxInspection.unknowns.join("; ")}.`, "");
for (const term of sealedGuide.terms) lines.push(`**${term.term}.** ${term.meaning}`, "");
lines.push(sealedGuide.packInspection.gradeScope, "", sealedGuide.packInspection.holeNuance, "");
for (const photo of sealedGuide.referencePhotos) lines.push(`[${photo.name} — original PSA photograph](${photo.url}). ${photo.cue}. External reference; embedding permission is not established.`, "");
lines.push("### Dated pack-weight observations", "", `${sealedGuide.measurementScope.sampleKind}. ${sealedGuide.measurementScope.measuredBy}.`, "", "| Artwork | Format | Reported weight | Record date | Original record |", "| --- | --- | ---: | --- | --- |");
for (const observation of sealedGuide.weightObservations) lines.push(`| ${observation.artwork} | ${observation.format} | ${observation.reportedWeight} | ${observation.recordDate} | [${observation.lot}](${sealedSource(observation.sourceId).url}) |`);
const blister = sealedGuide.blisterObservation;
lines.push("", `**Separate format: ${blister.artwork} blister, ${blister.reportedWeight}.** ${blister.scope} [${blister.dateLabel}, lot ${blister.lot}](${sealedSource(blister.sourceId).url}).`, "");
for (const limitation of sealedGuide.measurementScope.limitations) lines.push(`- ${limitation}.`);
lines.push("", "For a useful measurement record:", "");
for (const recommendation of sealedGuide.measurementScope.recommendedRecord) lines.push(`- ${recommendation}`);
lines.push("", `[Open the sealed-product guide](${reference.sealedProductGuide.recordUrl}) · [Inspect the dated weight records](${reference.sealedProductGuide.weightRecordUrl}).`, "", "Sources:", "");
for (const source of sealedGuide.sources) lines.push(`- [${source.label}](${source.url}) — ${source.scope}`);
lines.push("");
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
