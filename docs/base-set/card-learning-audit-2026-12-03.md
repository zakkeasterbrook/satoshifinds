# Card inspector learning audit

Reviewed December 3, 2026. Scope: the 102 numbered English Base Set positions, with original explanations of the historical game mechanics and a guide to reading their printed fields.

## Delivered

`data/base-set/card-learning.json` supplies 102 individually written learning records. `CardLearning.tsx` renders them in the existing inspector, retaining the original photo-to-offer link, collector note, checklist control, hash/deep link, source reference and active/sold eBay searches in `CardCatalog.tsx`.

| Coverage | Verified total |
| --- | ---: |
| Contiguous numbered records, 1–102 | 102 |
| Pokémon | 69 |
| Trainers with effect explanations | 26 |
| Energy cards with resource/effect explanations | 7 |
| Named attacks with explanations | 114 |
| Attacks whose source includes an additional effect | 83 |
| Pokémon Powers with explanations | 6 |
| Unique card introductions | 102 |
| Individual TCGdex records successfully retrieved for comparison | 96 |
| Per-card source discrepancy notes | 11 |

The inspector presents the card’s role, each attack’s requirement and printed damage, a plain-English effect explanation, each Power, and a specific detail worth noticing. It explains coin outcomes, recoil, healing, discard requirements, timing windows, switching choice, bonus caps, card-versus-Energy-unit counting, and unusual cases such as Clefairy Doll, Buzzap, Metronome and Mirror Move.

The expandable front guide uses three original schematic layouts: Pokémon, Trainer and Energy. The numbered legend explains identity, evolution, HP, type, artwork/species line, edition-mark position, attacks/Powers, Weakness/Resistance/retreat, flavor/LV./Pokédex and number/rarity/artist/copyright fields where relevant. It does not reproduce card artwork or an edition stamp. Actual printed length/weight and complete flavor prose have not been transcribed; the guide explains their meaning and points to the specimen.

## Sources and provenance

1. [Pokémon TCG data, historical Base Set JSON](https://github.com/PokemonTCG/pokemon-tcg-data/blob/master/cards/en/base1.json) supplied all 102 historical card records, including full attack/Power/Trainer effect text. Its raw JSON was retrieved on the review date. SHA-256 of the downloaded source: `21393852c89598b7eaae58bcee3f4de2989d52ef148951e993f1bbcf34e2dccd`.
2. [TCGdex Base Set](https://api.tcgdex.net/v2/en/sets/base1) and the individual `base1-{number}` records supplied a comparison. Individual endpoints are linked in each learning record only when retrieval succeeded during this check. Records 71–76 repeatedly returned HTTP 503; those six explanations were checked against the complete historical JSON instead. This is an access limitation, not a missing card explanation.
3. [Pokémon’s explanation of database fields](https://support.pokemon.com/hc/en-us/articles/360001025274-How-do-I-use-the-Trading-Card-Game-database) supports the general meaning of attack requirements, Weakness, Resistance, retreat and illustration credit.
4. [Pokémon’s Energy questions](https://asia.pokemon-card.com/sg/rules/search/?pageNo=13&tag=13) supports the distinction between Energy types, Colorless requirements and retreat payments.
5. Existing checklist metadata and internally available reference scans were used to check print-specific details. First-edition Abra, Mewtwo, Ninetales, Poliwag and Starmie reference scans were visually inspected to resolve specific API transcription discrepancies. Those internal scans were not added as public assets or represented as publication-licensed photographs.

These datasets are not an image license, a grading opinion or first-edition price evidence. Their modern prices, legality labels and generic variants were not imported. The static historical data is used as a source snapshot; the site adds no dependency on the legacy Pokémon TCG API service.

## Material source discrepancies resolved

| Card(s) | Retrieved discrepancy | Decision |
| --- | --- | --- |
| Abra, 43 | TCGdex labels Psyshock’s cost Colorless | Kept one Psychic, as shown by the first-edition card and historical JSON. |
| Mewtwo, 10; Kadabra, 32; Gastly, 50 | TCGdex effect text omits the inline Psychic symbol from the required discard | Kept the specific Psychic discard. |
| Ninetales, 12; Arcanine, 23; Charmeleon, 24; Magmar, 36; Charmander, 46 | TCGdex effect text omits the inline Fire symbol | Kept the specific Fire discard. |
| Starmie, 64 | TCGdex Recover text omits the inline Water symbol | Kept the specific Water discard. |
| Poliwag, 59 | TCGdex omits Water and mis-transcribes the extra-Energy cap | Kept extra Water Energy, capped at two additional units. |
| Holo cards / Basic Energy | TCGdex’s broad rarity labels do not directly describe the printed symbol and holo distinction | Retained the existing checklist: Rare Holo for 1–16 and no printed rarity symbol for Basic Energy 97–102. |

Minor differences in spelling or prose, such as an omitted word in Dream Eater or the shorthand Defending/Active wording, do not change the original explanation. Original copy was written from the mechanics, rather than copying the API’s prose or typos.

## Historical-rule boundaries

The display explains historical printed wording and does not claim current tournament legality. It does not silently replace original Metronome, PlusPower, Scoop Up or other old wording with a modern reprint’s effect. Metronome and Mirror Move are explicitly framed as printed effects whose full adjudication depends on the chosen play format. Modern once-per-turn retreat wording was not inserted into the 1999 guide. A complete period rulebook and every subsequent tournament ruling remain outside this per-card reading aid.

Damage numbers are labeled as printed values; the explanations distinguish base damage from modifiers. An Energy requirement is different from a discard requirement. A physical Energy card is different from the number of Energy units it supplies. The data preserves all 102 numbered positions rather than adding a new number for the Pikachu cheek variant. Existing collector notes, including the Machamp printing exception and Ninetales no-damage scope, remain in the inspector.

No population figures, current values, sales claims, unverified physical measurements or complete flavor-text passages were invented or imported.

## Integration

Each learning record contains `number`, `name`, `category`, `summary`, `attacks[]`, `powers[]`, `watchFor` and `sourceUrls[]`. Trainer/Energy records also contain `effect`; 11 records have `sourceNotes[]`. An attack/Power entry contains `name` and `explanation`. The top-level object includes the review date, scope, method, global sources and coverage totals.

The machine-readable article reference should join this data by the numeric `number`, preserving the source URLs and source notes. The UI already performs an indexed lookup. The learning module performs no remote fetch and introduces no persistent state. The existing inspector remains the single destination for card selection from either the grid or the optional wheel.

The card-back exhibit can remain outside this component or sit beside the existing inspector photo; the field guide addresses the front and does not pretend that a common back design proves a front’s edition or authenticity.

## Verification performed

- Asserted exactly 102 unique records in numeric order, matching every checklist name and category.
- Matched every attack and Power name against both the existing checklist and the full historical source. Asserted a nonempty explanation for every one.
- Asserted a Trainer/Energy effect for all 33 applicable records, nonempty introductions and details to notice, and HTTPS source URLs.
- Compared source and authored effects for all 102 positions, including 83 attacks with additional rules text.
- Confirmed all 102 introductions are distinct and no full source flavor-text passage appears in a learning record.
- Compared available TCGdex numerical fields, costs, attacks, Powers and effects; recorded the material discrepancies above rather than silently adopting them.
- `npm run typecheck`: passed.
- `git diff --check`: passed.
- Applied the Vercel React Best Practices review to component structure, data lookup, absence of new fetch waterfalls, semantic headings/details, focus indicators, stable keys and conditional inspector rendering.

`CardLearning.module.css` uses the shared museum theme tokens, 16px main copy, flexible widths, wrapping, 44px-or-larger source controls and an at-least-48px field-guide disclosure. There are no animated source photos, fixed-width content panes or new global styles. The existing photo anchor receives native-dimension custom properties for the separate mobile-layout fix. Final browser visual checks and full release/build checks are owned by the root integration task.

SHA-256 of the delivered learning JSON at this audit: `6c77f4b98c96cc7b206e8935bad6f6c5e58a427b4bb7fb47b346306218aad3d8`.

## Independent mechanics review

A second agent checked 17 high-risk records against the live historical JSON and visually read the first-edition reference scans for numbers 1, 2, 4, 5, 8, 10, 15, 21, 39, 40, 70, 72, 76, 78, 79, 89 and 96. No factual corrections were required. Clefairy Doll and Devolution Spray were clarified to name the original four conditions explicitly, so the learning summary does not depend on reading the source scan. No reference scans were altered or published.
