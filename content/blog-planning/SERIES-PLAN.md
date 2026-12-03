# Series plan: 1st Edition and special-edition Pokémon

Written December 2, 2026. Owner: Content. Cadence: 2 posts a week (Tuesday and Thursday where possible), starting after batch 1.

**Why this file is not in `content/blog/`:** the /blog checker (`scripts/check-blog.mjs` in PR #7) treats every `.md` in `content/blog/` except `README.md` as a post, and an uppercase filename with no frontmatter fails the build. Planning notes live here instead.

Dates are proposals. A post's `date` is its publish day (hidden until 00:00 ET). Posts only link to posts that are already live on their date, so nothing points at a 404.

## Batch 1 (this PR)

| # | Date | Post | Slug | Target keyword | Status |
| --- | --- | --- | --- | --- | --- |
| 0 | Tue 2026-12-22 | The Complete Guide to 1st Edition Pokémon Cards | `complete-guide-to-1st-edition-pokemon-cards` | 1st edition pokemon cards | In PR |
| 1 | Tue 2026-12-29 | No Rarity Japanese Base Set | `no-rarity-japanese-base-set-pokemon-cards` | no rarity japanese base set | In PR |
| 2 | Thu 2026-12-31 | Pikachu Illustrator: history, the 41 copies, forgeries | `pikachu-illustrator-card-history-and-forgeries` | pikachu illustrator card price | In PR (do not merge before review) |

Why these dates: the cornerstone links to the fake-card (Dec 14), promo (Dec 15) and Carddass (Dec 18) guides in PR #3, so it publishes after all three are live. Dec 23 is Growth's "shadowless ID" slot; the cornerstone covers that topic in full (sections 3 to 7), so we suggest Growth drops or merges that slot rather than publishing a second identification piece. Dec 24 to 26 stay unpublished per Growth's calendar, so No Rarity takes Dec 29.

Why No Rarity instead of the Pikachu Illustrator for post 1: the promo price guide (PR #3) already holds the Illustrator sales ledger, supply count and counterfeit warning, and Growth already has an Illustrator slot on Dec 31. The Illustrator write-up takes that Dec 31 slot below, as one article rather than two.

## The series

| # | Date | Topic | Target keyword | Key primary sources | Overlap notes |
| --- | --- | --- | --- | --- | --- |
| 2 | Thu 2026-12-31 | Pikachu Illustrator: history, the 41 copies, forgeries | pikachu illustrator card price | CGC counterfeit alert (Oct 8, 2023); Goldin Illustrator lots (Feb 16, Mar 8, Nov 30, 2026); Guinness World Records entry; Heritage lots (need a working fetch or a cited report); PokeBeach Jan 29, 2025 uncut-sheet report | Is Growth's Dec 31 "Illustrator 2026 recap" slot. Links to the promo guide for prices; adds history, art and authentication. |
| 3 | Tue 2027-01-05 | Trophy cards (Trophy Pikachu, Tropical Mega Battle, No. 1/2/3 Trainer) | pokemon trophy cards | Goldin trophy lots (Gold 1st Place Oct 25, 2026; Bronze 3rd Place May 17, 2026); PSA pop via lot descriptions; Bulbapedia trophy entries (secondary) | Promo guide has the two Trophy Pikachu prices; link, don't restate. |
| 4 | Thu 2027-01-07 | Prerelease and Staff stamps (Prerelease Raichu, WotC Staff and Prerelease promos) | pokemon prerelease raichu | Bulbapedia Base Set "corrected error cards" table (Prerelease Raichu); Goldin, Heritage and PSA lot pages; PSA pop; Wizards prerelease announcements via Internet Archive | Cornerstone only names Prerelease Raichu. |
| 5 | Tue 2027-01-12 | Gold Star cards (EX era, 2004 to 2007) | gold star pokemon cards | Pokémon TCG official card database (pokemon.com); Goldin lots (a Gold Star Rayquaza PSA 10 sold in Goldin's Fall 2026 TCG Elite auction, reported by Polkastarter on Nov 30, 2026; open the lot page); PSA pop; Bulbapedia "Pokémon ☆" (secondary) | None yet. |
| 6 | Thu 2027-01-14 | Neo 1st Editions (Genesis, Discovery, Revelation, Destiny) | neo genesis 1st edition | Goldin lots (Neo Discovery 1st Ed Umbreon and Espeon PSA 10, Nov 2026); PSA pop; Bulbapedia 1st Edition entry on late 1st Edition runs | Cornerstone section 13 sets up the "later 1st Editions matter less" point. |
| 7 | Tue 2027-01-19 | Shining Pokémon (Neo Revelation and Neo Destiny) | shining charizard 1st edition | Goldin and Fanatics lots; PSA pop; Bulbapedia set pages | Follows Neo 1st Editions. |
| 8 | Thu 2027-01-21 | Crystal cards (Aquapolis, Skyridge) | crystal charizard skyridge | Goldin lots; PSA pop; Pokémon official card database; Bulbapedia e-Card pages | None. |
| 9 | Tue 2027-01-26 | Pikachu promos: an identification guide (CoroCoro, Birthday, E3, Snap-era, WotC Black Star) | vintage pikachu promo cards | Goldin lots in the promo guide; Bulbapedia Base Set entry (E3 and PokéTour stamps); the site's Pikachu archive | Identification only; all prices link to the promo guide and the Pikachu hub. Growth's Dec 21 Snap article covers Snap. |
| 10 | Thu 2027-01-28 | Errors and misprints (Base Set to Neo) | pokemon error cards value | Bulbapedia Error cards and Base Set corrected-errors table (secondary); PSA label conventions; Goldin lots for each named error | Cornerstone section 8 only lists them. |
| 11 | Tue 2027-02-02 | Topsun (1995) | topsun pokemon cards | Goldin Topsun lots (find the Charizard blue back PSA 10 lot from Jan 2021 that Collector Nation cites); PSA pop; Bandai/Topsun product records if any can be found | Pre-TCG, like Carddass; link the Carddass guide. |
| 12 | Thu 2027-02-04 | Jungle, Fossil and Team Rocket 1st Editions | team rocket 1st edition dark charizard | Goldin lots; PSA pop; Wizards press releases via Internet Archive for release dates | Full set rosters are being built separately as checklist data; link to `/checklists/<set>` only once those routes are on main. |
| 13 | Tue 2027-02-09 | Gym Heroes and Gym Challenge 1st Editions | gym challenge 1st edition blaines charizard | Goldin lots; PSA pop; Wizards press releases via Internet Archive | Same checklist note. |
| 14 | Thu 2027-02-11 | Japanese Vending Series and Masaki promos | pokemon vending series cards | Goldin lots (a Masaki Vending Series Gengar BGS 9 lot appeared in Goldin's Fall 2026 auction); an ALT result for a Masaki Gengar PSA 10 on Nov 19, 2026, reported via Card Ladder (verify on ALT); PSA pop | Separate from Carddass. |
| 15 | Tue 2027-02-16 | Legendary Collection reverse holos and Base Set 2 | legendary collection reverse holo charizard | Fanatics Collect results (Collector Nation reports Oct 2026 PSA 10 reverse holo Charizard sales; verify on Fanatics); PSA pop; Bulbapedia 1st Edition entry (Base Set 2 had no 1st Edition) | None. |

**Carddass** is already covered by the Dec 18 guide in PR #3. No new slot; a prism-cards follow-up can be added later if the owner supplies scans or primary sales for the prism set.

Every item in the "Key primary sources" column is a lead to verify, not a fact to publish. Under Media's policy (`/workspace/satoshi-company/media-rights.md`), Bulbapedia is CC BY-NC-SA: use it only to find leads, confirm each fact with another source (CGC's and PSA's published guides, auction-house lot pages, Wizards press releases), and never copy its wording or images. CGC's [first edition guide](https://www.cgccards.com/news/article/10262/pokemon-first-editions/) is a good grader source for the Neo and Japanese first-edition posts. Each one must be re-opened on the primary page before it goes into a post.

## Related slots in Growth's 30-day plan (for overlap checks)

- Dec 7: sealed 1st Edition box. The cornerstone ledger cites the same $1,171,200 Goldin lot; the box article goes deeper on the seal and the X-Ray Authority letter.
- Dec 11: Base Set Charizard (1st Edition vs Shadowless vs Unlimited). Publishes before the cornerstone; the cornerstone covers all 16 holos and the print tells, not only Charizard.
- Dec 16: most valuable Base Set cards.
- Dec 23: shadowless ID. Suggest folding into the cornerstone (see above).
- Dec 31: Illustrator. This is series post 2.
