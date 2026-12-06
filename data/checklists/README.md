# Set roster data (`data/checklists/`)

Sourced full-set rosters for vintage sets, meant to feed the printable `/checklists` pages.

**Status: final (`"status": "final"` in every file).** The checklist PR (#6) reads these files directly from
`data/checklists/sets/` (`src/lib/checklists.ts`). Its loader only requires `schemaVersion: 1`, `set.id`, `set.name`
and a non-empty `cards` array; it ignores `status`. **PR #6 must merge before or together with this data PR.**
The older project `cards.json` format (front image required, no rarity/type/variants) is not used for these rosters.

## Files

| File | Set | Main cards | Official total |
| --- | --- | --- | --- |
| `sets/base-set.json` | Base Set (English) | 102 | 102 |
| `sets/jungle.json` | Jungle (English) | 64 | 64 |
| `sets/fossil.json` | Fossil (English) | 62 | 62 |
| `sets/team-rocket.json` | Team Rocket (English) | 83 | 82 + secret #83 Dark Raichu |
| `sets/topps-tv-series-1.json` | Topps Pokémon TV Animation Edition Series 1 | 90 | 90 |
| `sets/topps-tv-series-2.json` | Topps Pokémon TV Animation Edition Series 2 | 72 (+27 chase inserts) | 72 |
| `sets/topps-tv-series-3.json` | Topps Pokémon TV Animation Edition Series 3 | 72 (+27 chase inserts) | 72 |
| `sets/world-challenge-summer-2000.json` | Japan, World Challenge Summer 2000 event cards | 15 designs | none (not a numbered set) |

Validate: `node scripts/validate-checklists.mjs` (counts vs official totals, duplicate numbers/ids,
unknown source/variant ids, images must be null).

`CROSSCHECK.md` lists every disagreement between sources and every claim held back as an unverified lead.

## Schema (version 1)

```jsonc
{
  "schemaVersion": 1,
  "status": "final",
  "set": {
    "id": "base-set", "name": "Base Set", "language": "en", "publisher": "Wizards of the Coast",
    "releaseDate": "1999-01-09",
    "totalCards": 102,          // official printed total; null when the set has none
    "secretCards": 0,           // cards numbered above the printed total
    "printVariants": [{ "id": "1st-edition", "name": "1st Edition", "fullName": "English 1st Edition", "description": "...", "sources": ["tcgdex"], "confidence": "corroborated" }],  // name = short checkbox label (24 chars max)
    "notes": "scope and assumptions"
  },
  "sources": [{ "id": "wotc-archive", "title": "...", "url": "https://...", "kind": "official-archive", "accessed": "2026-12-02" }],
  "cards": [{
    "id": "base-set-004", "number": "4", "printedNumber": "4/102",   // compact, 16 chars max (the loader falls back to "number" when longer); Team Rocket secret #83 is "83/82"
    "name": "Charizard", "rarity": "Rare Holo", "type": "Fire",
    "category": "pokemon",       // pokemon | trainer | energy (WotC sets); see Topps categories below
    "energyType": null,          // basic type or "Special" for Energy cards
    "section": "main",           // main (counts toward totalCards) | insert | participation-prize | trophy
    "secret": false,
    "variants": ["1st-edition", "shadowless", "unlimited", "unlimited-1999-2000"],  // ids defined in set.printVariants
    "notes": null,
    "image": null,               // stays null until Media's rights policy clears an image
    "sources": ["wotc-archive", "tcgdex", "bulbapedia-xcheck"]
  }],
  "disagreements": [{ "topic": "...", "detail": "..." }],
  "unverifiedLeads": [{ "card": "...", "lead": "claims held back until a non-Bulbapedia source confirms" }]
}
```

Topps `category` values: `pokemon`, `tv-character`, `heroes-and-villains`, `episode`, `orange-islands-episode`,
`puzzle`, `checklist`, and `insert-*` for chase cards. Topps cards have no rarity (`null`); foil
parallels are variants (`non-foil`, `silver-foil`, `rainbow-foil`).

### How PR #6 uses the fields

`tcgplayerProductId` is an optional numeric TCGplayer product id for the primary (unlimited / standard) product of that name, set and number, filled by `scripts/map-tcgplayer-ids.mjs` together with `tcgplayerPrinting` (from the catalog product name or group, e.g. Unlimited). 1st Edition and Shadowless remain separate products and are not implied by this field. `printedNumber` (else `number`) is the number column; `name`, `rarity`, `type` fill their columns; each id in `variants`
becomes a checkbox labelled with the variant's `name`; `section` groups rows; `secret` flags the secret card; `image` is
used only when set (all null today). `set.notes` is shown as the set note. Explanations for secret cards stay in each card's `notes`.

## Source policy

* **Primary** for the four Wizards sets: the official Wizards of the Coast checklists archived by the
  Internet Archive (wizards.com, 2003). The pokemon.com Card Database does not cover Wizards-era sets,
  so it could not be used.
* **Second source**: TCGdex (open data; also supplies category, Pokémon type and variant flags).
* **Bulbapedia is cross-check only** (CC BY-NC-SA, non-commercial). Nothing is copied; claims that
  only Bulbapedia supports are not in the cards. They sit in `unverifiedLeads`.
* Topps: The House of Checklists (nslists.com) primary, Trading Card Database as second, Bulbapedia cross-check.
* World Challenge: Pokumon.com and Pokéboon (Japanese), Bulbapedia cross-check.
* Images: none. All `image` fields are `null` (per the team media-rights policy:
  publisher scans and third-party photos need owner approval).
* No prices appear in this data.

## Scope assumptions

* "Topps" = the three **Pokémon TV Animation Edition** sets, Series 1-3 (1999-2000). Other Topps sets
  (movie cards, Chrome, Johto) are out of scope. Tin-topper and jumbo promos are excluded because sources disagree on them.
* "World Challenge" = the Japanese Pokémon Card Game World Challenge tournament series of 2000 (the name
  the site's Pikachu archive already uses). No 1999-2000 "World Championship decks" product was found.
* "4th print / 1999-2000" for Base Set is the fourth English run (Unlimited with a ©1999-2000 line).
* English-language sets only for the Wizards sets; Japanese Expansion Pack / No Rarity Base is out of scope.

## Dependency

PR #6 (set checklists, which contains the roster loader) merges before or together with this PR. This data PR changes no site code.
