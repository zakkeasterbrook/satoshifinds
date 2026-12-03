# Independent Base Set card mechanics audit

Reviewed December 3, 2026 by a second agent, independently of the learning-data author. Scope: 17 high-risk records in `data/base-set/card-learning.json`, their matching checklist metadata, and confirmation that Mysterious Fossil is absent from Base Set. This was a read-only content audit; no shared card data was edited by the reviewer.

## Result

All 17 explanations agree with the inspected historical printed mechanics. No incorrect target, attack requirement, discard, coin result, rounding direction, status limitation or modern-rule substitution was found within this scope.

| Record | Edge cases checked |
| --- | --- |
| 1 — Alakazam | Damage Swap repeatedly moves counters between the owner's Pokémon before attacking; cannot Knock Out the recipient; original status restrictions. |
| 2 — Blastoise | Rain Dance attaches Water Energy from hand to Water Pokémon beyond the normal attachment; Hydro Pump counts additional Water and caps the bonus at two units. |
| 4 — Charizard | Energy Burn affects attached Energy on Charizard; Fire Spin discards two physical Energy cards, separately from the attack's four-Fire requirement. |
| 5 — Clefairy | Sing's heads result; original Metronome copying excludes Energy costs and requirements for using the copied attack; Clefairy remains Colorless. |
| 8 — Machamp | Strikes Back responds to opposing attack damage, including a Knock Out; 10 returned damage ignores Weakness/Resistance; original status timing. |
| 10 — Mewtwo | Psychic counts Energy cards rather than units; Barrier discards a Psychic Energy card and protects during the next opposing turn. |
| 15 — Venusaur | Energy Trans moves an already attached Grass Energy card between the owner's Pokémon before attacking; original status restrictions. |
| 21 — Electrode | Buzzap involves a real Knock Out and supplies two units of a chosen type as an Energy card; Electric Shock causes 10 recoil on tails. |
| 39 — Porygon | Conversion 1 cannot create a missing Weakness; Conversion 2 changes Porygon's Resistance; neither chooses Colorless. |
| 40 — Raticate | Super Fang halves remaining HP and rounds upward to the nearest 10. |
| 70 — Clefairy Doll | 10 HP, no attacks or retreat, original four status immunities and Knock Out exception. |
| 72 — Devolution Spray | Targets the owner's Pokémon; discards Evolution cards at the selected stage and higher; existing damage must be checked against resulting HP. |
| 76 — Pokémon Breeder | Matching Stage 2 from hand onto its Basic; original evolution-timing restriction retained. |
| 78 — Scoop Up | Returns the underlying Basic card and discards attached cards, including Evolution cards. |
| 79 — Super Energy Removal | Discards one attached Energy card from the owner's side; removes up to two Energy cards from one opposing Pokémon. |
| 89 — Revive | Requires Bench space and rounds the placed damage downward: a 50-HP Basic returns with 20 damage. |
| 96 — Double Colorless Energy | One non-Basic Energy card supplies two Colorless units; card count is distinct from Energy units. |

Mysterious Fossil is absent from both the 102-card source and the authored learning records, as expected.

## Evidence and method

- Retrieved the live [PokémonTCG historical Base Set JSON](https://github.com/PokemonTCG/pokemon-tcg-data/blob/master/cards/en/base1.json) through the GitHub connector. All 17 selected complete source records exactly matched the previously downloaded snapshot used by the learning-data author.
- Snapshot SHA-256: `21393852c89598b7eaae58bcee3f4de2989d52ef148951e993f1bbcf34e2dccd`.
- Compared the authored explanations with the historical source and existing `data/base-set/cards.json` metadata. The source dataset is a transcription, not a publisher ruling or first-edition image license.
- Visually read all 17 existing internal first-edition reference scans for the numbered cards above. These supplied direct checks of printed wording, including Clefairy Doll's 10 HP, Revive's downward rounding, Metronome's original wording, and Mewtwo's inline Psychic discard symbol.
- No reference scans were copied, modified, added to public assets or represented as publication-licensed photographs. This audit did not fetch or publish new scans.
- Per-card TCGdex links already present in the authored data were not independently re-fetched in this audit; the independent remote check was the live PokémonTCG repository source.

## Minor clarity recommendation

The initial Clefairy Doll and Devolution Spray explanations referred to the listed status conditions without naming them. Recommended naming the original four conditions: Asleep, Confused, Paralyzed and Poisoned. The author incorporated that clarification; a final read of the two records confirmed the change. No Burned condition or later wording was introduced.

## Boundary

This audit confirms the selected printed mechanics and original explanations. It does not claim exhaustive adjudication of every later tournament ruling, combination of cards, or current competitive format. Printed-effect boundaries for copying attacks remain explicit in the learning data.
