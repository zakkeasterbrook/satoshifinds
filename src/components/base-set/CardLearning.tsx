"use client";

import learningData from "../../../data/base-set/card-learning.json";
import type { CardLearningRecord, MuseumCard } from "./types";
import styles from "./CardLearning.module.css";

const records = new Map<number, CardLearningRecord>(learningData.cards.map((record) => [record.number, record]));

function energyCost(cost: string[] = []) {
  if (!cost.length) return "No Energy required";
  const counts = new Map<string, number>();
  cost.forEach((type) => counts.set(type, (counts.get(type) || 0) + 1));
  return [...counts].map(([type, count]) => `${count} ${type}`).join(" + ");
}

function rarityDescription(card: MuseumCard) {
  if (card.rarity === "Basic Energy") return "No rarity symbol is printed on this Basic Energy. That absence is normal.";
  if (card.rarity === "Common") return "The filled circle means common.";
  if (card.rarity === "Uncommon") return "The diamond means uncommon.";
  if (card.rarity === "Rare Holo") return "The star means rare; this design also has a holographic illustration. The star alone does not identify a holo.";
  return "The star means rare. This numbered design is non-holographic; rare and holo are different descriptions.";
}

type ReadingField = { title: string; detail: string };

function printedFields(card: MuseumCard): ReadingField[] {
  const footer: ReadingField = {
    title: `${card.number}/102 · rarity · artist`,
    detail: `${card.number}/102 is this card’s position in the 102-number checklist, not a print-run total. ${rarityDescription(card)} ${card.illustrator ? `The illustration credit is ${card.illustrator}. ` : ""}Base Set has no expansion symbol; its copyright line and other print features help distinguish later printings.`,
  };
  if (card.category === "trainer") return [
    { title: "Trainer heading and card name", detail: `The Trainer label identifies ${card.name} as an effect card. Read its own instructions to find its target, cost and timing; these cards do not share a Pokémon’s attack-cost and evolution layout.` },
    { title: "Illustration", detail: "The picture identifies the card visually. Its subject is not an extra rule or a statement of monetary value." },
    { title: "Rules panel", detail: card.number === 70 ? "Clefairy Doll is unusual: its rules turn it into a temporary Pokémon with 10 HP. Those HP come from the effect, rather than the normal Pokémon header." : "This is where the card explains what you must do, what it affects and what happens afterward. A discard or other requirement is part of the effect’s cost." },
    { title: "Edition mark · lower left", detail: "On a first-edition Trainer, look near the bottom-left of the card. Trainer layouts need their own stamp and copyright checks; the Pokémon artwork-shadow comparison does not transfer directly." },
    footer,
  ];
  if (card.category === "energy") return [
    { title: "Energy heading and name", detail: `${card.name} supplies a game resource rather than a Pokémon with HP and attacks. ${card.number === 96 ? "Double Colorless is Special Energy." : "This is one of Base Set’s six Basic Energy designs."}` },
    { title: "Energy symbol and effect", detail: card.number === 96 ? "The two Colorless units come from one card. Count the units when meeting an Energy requirement and the physical card when an effect asks for an Energy card." : `The central symbol identifies ${card.name.replace(" Energy", "")} Energy. One attached card supplies one unit of that type; it can also satisfy a Colorless requirement.` },
    { title: "Edition mark · upper right", detail: "On first-edition Energy, look near the upper-right. An empty Pokémon-style stamp position below the center illustration is not evidence of a missing stamp." },
    footer,
  ];

  const weakness = card.weaknesses?.length ? card.weaknesses.map((entry) => `${entry.type} ${entry.value}`).join(", ") : "None";
  const resistance = card.resistances?.length ? card.resistances.map((entry) => `${entry.type} ${entry.value}`).join(", ") : "None";
  const weaknessMeaning = card.weaknesses?.length ? "A matching attacking Pokémon type normally doubles damage here." : "There is no printed type weakness to multiply damage.";
  const resistanceMeaning = card.resistances?.length ? "A matching attacking Pokémon type normally has its damage reduced by 30, with a minimum of zero." : "There is no printed Resistance reduction.";
  const retreat = card.convertedRetreatCost ?? card.retreatCost?.length ?? 0;
  return [
    { title: "Name and evolution", detail: card.stage === "Basic" ? `${card.name} is a Basic Pokémon, so no earlier Evolution card is required to put it into play through the normal Basic-Pokémon procedure.` : `${card.name} is ${card.stage || "an Evolution Pokémon"}${card.evolvesFrom ? ` and normally evolves from ${card.evolvesFrom}` : ""}. Its stage describes the card’s place in the Evolution line, not its rarity.` },
    { title: `${card.hp} HP · ${card.type} type`, detail: `${card.hp} HP is the damage threshold for a Knock Out. Each ordinary damage counter represents 10 damage. The ${card.type} symbol is this card’s Pokémon type; it is separate from the Energy symbols beside individual attacks.` },
    { title: "Illustration and species line", detail: "The artwork is the main visual field. The small species, length and weight line beneath it is descriptive information, not an additional attack requirement. See the actual specimen for its complete printed wording." },
    { title: "Edition mark · below the artwork", detail: `On a Pokémon card, the edition mark sits below the artwork at the left. ${card.number === 8 ? "Machamp requires an extra check: later shadowed copies also carry the stamp, so the mark alone does not identify the early shadowless printing." : "Compare the complete printing, including the artwork frame and copyright line; a stamp by itself cannot authenticate the specimen."}` },
    { title: "Attacks and Pokémon Powers", detail: "Symbols on the left are Energy requirements. A Colorless requirement accepts any Energy type. Meeting an attack cost does not normally discard those Energy cards; a separate effect may require a discard. A + or × damage label asks you to read the calculation. A blank damage field can accompany an effect-only attack." },
    { title: "Weakness, Resistance and retreat", detail: `Weakness: ${weakness}. ${weaknessMeaning} Resistance: ${resistance}. ${resistanceMeaning} Specific effects can change these calculations. ${retreat === 0 ? "No Energy is required by the printed retreat cost." : `Retreat requires discarding Energy that supplies ${retreat} ${retreat === 1 ? "Colorless unit" : "Colorless units"}.`} This cost does not override conditions or other effects that prevent retreat.` },
    { title: "Flavor text, LV. and Pokédex number", detail: `${card.level ? `LV. ${card.level} is descriptive; the number does not add damage or HP. ` : ""}${card.nationalPokedexNumbers?.length ? `Pokédex ${card.nationalPokedexNumbers.map((n) => `#${n}`).join(", ")} identifies the species, while ${card.number}/102 identifies this card in the set. ` : ""}The flavor sentence gives character background rather than an extra rule.` },
    footer,
  ];
}

function FrontMap({ card }: { card: MuseumCard }) {
  const pokemon = card.category === "pokemon";
  const trainer = card.category === "trainer";
  const fields = printedFields(card);
  return <details className={styles.fieldGuide}>
    <summary>Read the whole card, field by field<span aria-hidden="true">＋</span></summary>
    <div className={styles.fieldBody}>
      <figure className={styles.frontFigure}>
        <svg className={styles.frontMap} viewBox="0 0 300 390" role="img" aria-labelledby={`front-map-${card.number}`}>
          <title id={`front-map-${card.number}`}>{pokemon ? "Pokémon" : trainer ? "Trainer" : "Energy"} front layout: numbered fields explained below. This is a schematic, not a card reproduction.</title>
          <rect className={styles.outline} x="12" y="10" width="276" height="370" rx="16" />
          <rect className={styles.mapArea} x="28" y="30" width="244" height="38" rx="5" />
          <text className={styles.mapText} x="45" y="55">{pokemon ? "NAME / STAGE" : trainer ? "TRAINER / NAME" : "ENERGY / NAME"}</text>
          {pokemon && <><circle className={styles.pin} cx="40" cy="31" r="14" /><text className={styles.pinText} x="40" y="36">1</text><circle className={styles.pin} cx="258" cy="31" r="14" /><text className={styles.pinText} x="258" y="36">2</text></>}
          {!pokemon && <><circle className={styles.pin} cx="40" cy="31" r="14" /><text className={styles.pinText} x="40" y="36">1</text></>}
          <rect className={styles.mapArea} x="32" y="82" width="236" height={pokemon || trainer ? "112" : "212" } rx="5" />
          <text className={styles.mapText} x="150" y={pokemon || trainer ? "141" : "187"} textAnchor="middle">{pokemon || trainer ? "ILLUSTRATION" : "ENERGY SYMBOL"}</text>
          <circle className={styles.pin} cx="42" cy="94" r="14" /><text className={styles.pinText} x="42" y="99">{pokemon ? "3" : "2"}</text>
          {pokemon ? <>
            <circle className={styles.pin} cx="42" cy="211" r="14" /><text className={styles.pinText} x="42" y="216">4</text>
            <rect className={styles.mapArea} x="32" y="235" width="236" height="56" rx="5" /><text className={styles.mapText} x="150" y="268" textAnchor="middle">ATTACKS / POWERS</text>
            <circle className={styles.pin} cx="42" cy="239" r="14" /><text className={styles.pinText} x="42" y="244">5</text>
            <path className={styles.mapLine} d="M34 306 H266" /><text className={styles.smallMapText} x="62" y="320">WEAK · RESIST · RETREAT</text><circle className={styles.pin} cx="42" cy="312" r="14" /><text className={styles.pinText} x="42" y="317">6</text>
            <text className={styles.smallMapText} x="62" y="344">FLAVOR · LV. · POKÉDEX</text><circle className={styles.pin} cx="42" cy="338" r="14" /><text className={styles.pinText} x="42" y="343">7</text>
          </> : trainer ? <>
            <rect className={styles.mapArea} x="32" y="213" width="236" height="108" rx="5" /><text className={styles.mapText} x="150" y="272" textAnchor="middle">RULES / EFFECT</text>
            <circle className={styles.pin} cx="42" cy="220" r="14" /><text className={styles.pinText} x="42" y="225">3</text>
            <circle className={styles.pin} cx="42" cy="329" r="14" /><text className={styles.pinText} x="42" y="334">4</text>
          </> : <><circle className={styles.pin} cx="258" cy="81" r="14" /><text className={styles.pinText} x="258" y="86">3</text><text className={styles.smallMapText} x="150" y="325" textAnchor="middle">EFFECT TEXT WHERE PRINTED</text></>}
          <text className={styles.smallMapText} x="141" y="367" textAnchor="middle">ARTIST / NUMBER</text>
          <circle className={styles.pin} cx="258" cy="355" r="14" /><text className={styles.pinText} x="258" y="360">{fields.length}</text>
        </svg>
        <figcaption>Original layout guide. Numbered markers explain positions; they do not reproduce an edition stamp or authenticate a card.</figcaption>
      </figure>
      <ol className={styles.fields}>
        {fields.map((field, index) => <li key={field.title}><span className={styles.fieldNumber} aria-hidden="true">{index + 1}</span><div><h5>{field.title}</h5><p>{field.detail}</p></div></li>)}
      </ol>
      <p className={styles.fieldSource}><a href="https://support.pokemon.com/hc/en-us/articles/360001025274-How-do-I-use-the-Trading-Card-Game-database" target="_blank" rel="noopener noreferrer">Pokémon’s guide to card fields ↗</a></p>
    </div>
  </details>;
}

export default function CardLearning({ card }: { card: MuseumCard }) {
  const lesson = records.get(card.number);
  if (!lesson) return null;
  return <section className={styles.learning} aria-labelledby={`learn-card-${card.number}`}>
    <div className={styles.heading}><span>LEARN THIS CARD</span><h4 id={`learn-card-${card.number}`}>What {card.name} actually does</h4></div>
    <p className={styles.introduction}>{lesson.summary}</p>
    {lesson.powers.length > 0 && <div className={styles.powerGroup}>{lesson.powers.map((power) => <div className={styles.power} key={power.name}><p className={styles.kind}>POKÉMON POWER</p><h5>{power.name}</h5><p>{power.explanation}</p></div>)}</div>}
    {lesson.attacks.length > 0 && <div className={styles.attackGroup}>{lesson.attacks.map((attack) => {
      const printed = card.attacks?.find((item) => item.name === attack.name);
      return <div className={styles.attack} key={attack.name}><div className={styles.attackHeading}><h5>{attack.name}</h5>{printed?.damage !== undefined && printed.damage !== "" ? <span className={styles.damage}>{printed.damage}<small>printed damage</small></span> : <span className={styles.effectOnly}>Effect attack</span>}</div><p className={styles.cost}>Requires: <strong>{energyCost(printed?.cost)}</strong></p><p>{attack.explanation}</p></div>;
    })}</div>}
    {lesson.effect && <div className={styles.effect}><h5>{card.category === "energy" ? "What it supplies" : "How the effect works"}</h5><p>{lesson.effect}</p></div>}
    <aside className={styles.watch}><h5>The detail to notice</h5><p>{lesson.watchFor}</p></aside>
    <FrontMap card={card} />
    <div className={styles.sources}><p>Original explanation of historical card wording. Printed values, effect text and the rules for a chosen play format all matter; this is a reading guide, not a current tournament-legality claim.</p>{lesson.sourceNotes?.map((note) => <p key={note}><strong>Source note:</strong> {note}</p>)}<div>{lesson.sourceUrls.map((url) => <a key={url} href={url} target="_blank" rel="noopener noreferrer">{url.includes("tcgdex") ? "This card’s TCGdex record ↗" : "Historical card mechanics ↗"}</a>)}</div><span>Learning notes reviewed December 3, 2026.</span></div>
  </section>;
}
