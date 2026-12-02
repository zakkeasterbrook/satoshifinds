# Blog calendar: 19 December 2026 – 28 February 2027

**Internal planning document, not for publication.** It lives in `docs/` rather than `content/blog/` because the blog check treats every other `.md` file in `content/blog/` as a post.

Written 2026-12-02. Updated the same day after the site’s scope expanded beyond Pokémon into One Piece TCG and sports cards (vintage and modern), and after a recurring series, “Rare cards under $300 with real historic value,” was added. Dates are proposals. Future-dated posts stay hidden until 00:00 America/New_York on their date.

Do not invent prices, fees or sold comps when writing any of these posts. If a figure cannot be verified that week, cut it.

## Frontmatter conventions (PRs #17 and #18)

These fields are documented in Web Dev’s open PRs and typo in an ID fails the build once those PRs are on main.

**Hubs (PR #18, `feat/category-hubs`).** Set `category` so the post appears on the right collection hub:

| `category` value | Hub |
| --- | --- |
| `pokemon` (or `Pokémon`) | `/pokemon` |
| `one-piece` (or `One Piece`) | `/one-piece` |
| `sports-cards` (or `Sports cards`) | `/sports-cards` |
| `spongebob` (or `SpongeBob`) | `/spongebob` |
| `other` (or `Other Finds`) | `/other` |

If `category` is omitted, tags route the post: `Pokémon`, `One Piece`, `Sports cards`. A typo in `category` fails `npm run check`. Every One Piece entry below is `category: one-piece`. Every sports-cards entry is `category: sports-cards`. Pokémon and supply posts that are about Pokémon use `category: pokemon`.

**Gift guides (PR #17, `feat/gifts-landing`).** Featured guides are posts tagged `Gift guide` (the shorter tag `gifts` also works). Optional lists:

- `giftAges`: `young-kids` (about 6+), `tweens`, `teens`, `adults`, `all-ages`
- `giftBudgets`: `under-25`, `under-50`, `under-100`, `100-plus`

A typo in those IDs fails the build once #17 has merged. Omit either key if the post should only appear in the featured list. The already-published (scheduled) gift guides are `pokemon-gifts-for-kids-2026` (4 December) and `last-minute-pokemon-gifts-2026` (16 December). They already have the `Gift guide` tag. Adding `giftAges`, `giftBudgets` and `category: pokemon` is a follow-up to the merged gift-guide PR, and should land after #17 and #18, or with keys that current main still ignores. See the “Merge order” note at the end.

**Internal `/blog/<slug>` links.** Use only a slug that already has a file in `content/blog/`. A link to a slug that does not exist fails the content check (PR #19). Links to scheduled posts are fine. Planned slugs in this document are written as `proposed-slug` text, not as `/blog/` links.

## 1st Edition series (do not collide)

Growth has historically published Monday/Wednesday/Friday. The 1st Edition series is expected at about two posts a week and is tracked separately in `content/blog/SERIES-PLAN.md` if that file is present. **It was not in the repo when this calendar was written (2 December 2026).** The schedule below uses **Tuesday / Thursday / Saturday** and leaves Monday, Wednesday and Friday clear for that series. Re-check `SERIES-PLAN.md` before locking a date.

## Affiliate commission tiers (publicly documented, otherwise unknown)

Rates change. Re-check the official page the week a post is written. These are planning tiers, not earnings forecasts.

| Program | Publicly documented tier (accessed 2 December 2026) | Source |
| --- | --- | --- |
| EBAY | **3.0%** of sale for Collectibles (cap $550). Trading-card examples on eBay’s own partner page also use 3%. | Official rate card: [https://partnernetwork.ebay.com/our-program/rate-card](https://partnernetwork.ebay.com/our-program/rate-card) and the PDF it serves, [https://secureir.ebaystatic.com/cr/v/c1/EPN/Rate%20Card.pdf](https://secureir.ebaystatic.com/cr/v/c1/EPN/Rate%20Card.pdf) (read 2026-12-02). Collectibles row: “Art & Antiques; Coins & Paper Money; Crafts; Dolls & Bears; Entertainment Memorabilia; Miscellaneous Collectibles; Pottery & Glass; Sports & Leisure; Stamps, Toys, Hobbies, and Games,” 3.0%, cap $550. Trading-card examples: [https://partnernetwork.ebay.com/page/trading-cards](https://partnernetwork.ebay.com/page/trading-cards). |
| AMAZON | **Unknown here.** Amazon publishes a Standard Commission Income Statement, linked from Associates Central, but the live table was login-gated from this environment on 2 December 2026, so no category percentage is quoted. Writers should open the official statement in Associates Central and cite that. | [https://affiliate-program.amazon.com/help/operating/cis](https://affiliate-program.amazon.com/help/operating/cis) and the Commission Income Statement link on [https://affiliate-program.amazon.com/help/operating/policies](https://affiliate-program.amazon.com/help/operating/policies). |
| TCGPLAYER | **Unknown.** The official program page confirms the program runs on Impact, with 48-hour first-click attribution, but does not publish a percentage. | [https://docs.tcgplayer.com/docs/tcgplayer-affiliate-program](https://docs.tcgplayer.com/docs/tcgplayer-affiliate-program) (accessed 2026-12-02). |
| BCW | **Unknown.** BCW has an affiliate program page; no public rate was readable on it. | [https://www.bcwsupplies.com/affiliate/account/welcome/](https://www.bcwsupplies.com/affiliate/account/welcome/) |
| ULTRAPRO | **Unknown.** Ultra PRO has a Refersion application page; the rate is not listed in the public text. | [https://up.refersion.com/](https://up.refersion.com/) |
| BUYEE | **Unknown.** No official Buyee rate card was found. A June 2026 Indoleads press release said “up to 4.2%”; that is not a Buyee official card and is not used as a planning rate. | Official rate not found, 2026-12-02. |

Priority topics, per the owner: supplies (BCW, ULTRAPRO, AMAZON), grading (monetized through supplies and the marketplaces, not a PSA affiliate key), Buyee, and TCGplayer. eBay remains the documented 3% collectibles path for sold-comp and “where to buy” posts.

Valid placeholder keys remain `EBAY`, `BCW`, `ULTRAPRO`, `TCGPLAYER`, `BUYEE`, `AMAZON`. Disclosure is automatic. Do not write one by hand.

## What is already scheduled (do not collide)

| Date | Stream | Piece | Target keyword |
| --- | --- | --- | --- |
| Thu Dec 3 | Batch 1 | Best card sleeves and top loaders for Pokémon cards (`best-card-sleeves-and-top-loaders-for-pokemon-cards`) | best card sleeves for pokemon cards |
| Sat Dec 5 | Batch 1 | How to store vintage Pokémon cards (`how-to-store-vintage-pokemon-cards`) | how to store vintage pokemon cards |
| Mon Dec 7 | Growth | Sealed 1st Edition Base Set booster box | 1st edition base set booster box |
| Tue Dec 8 | Batch 1 | Best binders for vintage Pokémon cards (`best-binders-for-vintage-pokemon-cards`) | best binders for vintage pokemon cards |
| Wed Dec 9 | Growth | PSA Bulk grading cost | PSA grading pokemon cards cost |
| Thu Dec 10 | Batch 1 | PSA vs CGC vs TAG for Pokémon cards (`psa-vs-cgc-vs-tag-grading-pokemon-cards`) | psa vs cgc vs tag |
| Fri Dec 11 | Growth | Base Set Charizard price guide | base set charizard 1st edition |
| Sat Dec 12 | Batch 1 | Best display cases for graded Pokémon cards (`best-display-cases-for-graded-pokemon-cards`) | best display case for graded cards |
| Mon Dec 14 | Growth + cornerstone | How to spot fake Pokémon cards (`how-to-spot-fake-vintage-pokemon-cards`) | how to spot fake pokemon cards |
| Tue Dec 15 | Cornerstone | Vintage Japanese Pokémon promo price guide (`vintage-japanese-pokemon-promo-price-guide`) | (hub) |
| Wed Dec 16 | Growth | Most valuable Pokémon cards from 1999 | most valuable pokemon cards from 1999 |
| Thu Dec 16 | Gift guide | Last-minute Pokémon gifts (`last-minute-pokemon-gifts-2026`) | last minute pokemon gifts |
| Thu Dec 17 | Batch 1 | How to buy Pokémon cards from Japan with Buyee (`how-to-buy-pokemon-cards-from-japan-with-buyee`) | how to buy pokemon cards from japan |
| Fri Dec 18 | Growth + cornerstone | 1996 Bandai Carddass collector's guide (`1996-bandai-carddass-pokemon-collectors-guide`) | carddass pokemon 1996 |
| Mon Dec 21 | Growth | Pokémon Snap cards | pokemon snap cards value |
| Wed Dec 23 | Growth | Shadowless, how to tell | shadowless pokemon cards how to tell |
| Mon Dec 28 | Growth | KFC Pokémon cards | kfc pokemon cards value |
| Wed Dec 31 | Growth | Pikachu Illustrator price | pikachu illustrator card price |

Also already scheduled, before this window: the 4 December gift guide `pokemon-gifts-for-kids-2026`. The last-minute guide on 16 December shares the day with Growth’s “most valuable 1999” post; they do not need the same keyword.

## Proposed schedule: 19 December 2026 to 28 February 2027

The original ten follow-ups from the 2 December batch-1 calendar are kept (rows 1–10) and merged with new One Piece, sports, supplies and “Rare cards under $300” pieces. Cadence is 2–3 posts a week on Tue/Thu/Sat.

Each row lists: date, working title, proposed slug (not a `/blog/` link until the file exists), target keyword, primary affiliate programs with the planning tier above, the main sources the article will need, and category / `category` frontmatter.

### Week of 14–20 December (1 post in the new window; Sat 19)

| # | Date | Working title | Proposed slug | Target keyword | Affiliates (tier) | Primary sources needed | Category |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Sat Dec 19 | How to prepare Pokémon cards for grading: sleeves, semi-rigids and packing | `how-to-prepare-pokemon-cards-for-grading` | how to prepare pokemon cards for grading | ULTRAPRO (unknown), BCW (unknown), EBAY (3% collectibles) | PSA/CGC/TAG packing rules; Ultra PRO and BCW size pages; link the existing grader comparison `psa-vs-cgc-vs-tag-grading-pokemon-cards` and sleeves guide `best-card-sleeves-and-top-loaders-for-pokemon-cards` | Pokémon (`category: pokemon`) |

### Week of 21–27 December (2 posts; Christmas Eve/Day left clear)

| # | Date | Working title | Proposed slug | Target keyword | Affiliates (tier) | Primary sources needed | Category |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | Tue Dec 22 | Best Pokémon card storage boxes: 800-count to graded-card boxes | `best-pokemon-card-storage-boxes` | best pokemon card storage box | BCW (unknown), ULTRAPRO (unknown), AMAZON (unknown; confirm official table) | Manufacturer capacity and material pages; extend `how-to-store-vintage-pokemon-cards` without repeating its climate section | Pokémon / supplies (`category: pokemon`) |
| 3 | Sat Dec 26 | Is grading worth it? A fees-versus-value worksheet | `is-grading-pokemon-cards-worth-it` | is it worth grading pokemon cards | EBAY (3%), TCGPLAYER (unknown) | Current grader fee schedules; dated eBay sold comps; fees already cited in the 10 December comparison. No price predictions. | Pokémon (`category: pokemon`) |

### Week of 28 December – 3 January (2 posts; New Year’s Day left clear)

| # | Date | Working title | Proposed slug | Target keyword | Affiliates (tier) | Primary sources needed | Category |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 4 | Tue Dec 29 | Yahoo Auctions Japan for Pokémon cards: search terms and bidding through Buyee | `yahoo-auctions-japan-pokemon-cards-buyee` | yahoo auctions japan pokemon cards | BUYEE (unknown), EBAY (3%) | Yahoo Auctions Japan terms; Buyee fee pages; follows `how-to-buy-pokemon-cards-from-japan-with-buyee` and the promo hub `vintage-japanese-pokemon-promo-price-guide` | Pokémon (`category: pokemon`) |
| 5 | Sat Jan 2 | Best ONE-TOUCH magnetic holders for Pokémon cards | `best-one-touch-holders-for-pokemon-cards` | best one touch holders for pokemon cards | ULTRAPRO (unknown), BCW (unknown), AMAZON (unknown) | Ultra PRO ONE-TOUCH and BCW magnetic-holder spec pages; extends `best-display-cases-for-graded-pokemon-cards` for raw cards | Pokémon / supplies (`category: pokemon`) |

### Week of 4–10 January (3 posts)

| # | Date | Working title | Proposed slug | Target keyword | Affiliates (tier) | Primary sources needed | Category |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 6 | Tue Jan 5 | How to ship Pokémon cards safely when you sell them | `how-to-ship-pokemon-cards` | how to ship pokemon cards | BCW (unknown), ULTRAPRO (unknown), EBAY (3%) | USPS and eBay official shipping guidance; sleeve/toploader/team-bag product pages | Pokémon / supplies (`category: pokemon`) |
| 7 | Thu Jan 7 | Where to check Pokémon card prices: TCGplayer vs eBay sold vs graded price guides | `pokemon-card-price-checker-tcgplayer-ebay` | pokemon card price checker | TCGPLAYER (unknown), EBAY (3%) | Each service’s own “what this price means” page; do not mix list, market and asking prices | Pokémon (`category: pokemon`) |
| 8 | Sat Jan 9 | Japanese vs English Pokémon cards: what collectors should know | `japanese-vs-english-pokemon-cards` | japanese vs english pokemon cards | EBAY (3%), TCGPLAYER (unknown), BUYEE (unknown) | Official set and language pages; the promo hub and Buyee guide, without repeating their price tables | Pokémon (`category: pokemon`) |

### Week of 11–17 January (3 posts)

| # | Date | Working title | Proposed slug | Target keyword | Affiliates (tier) | Primary sources needed | Category |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | Tue Jan 12 | Building a vintage Pokémon collection on a budget | `building-a-vintage-pokemon-collection-on-a-budget` | cheap vintage pokemon cards | EBAY (3%), TCGPLAYER (unknown) | Dated sold comps, not asking prices. Complements the under-$300 series; this is the method post, not a single-card deep dive. | Pokémon (`category: pokemon`) |
| 10 | Thu Jan 14 | Cataloguing and insuring a Pokémon card collection | `how-to-insure-a-pokemon-card-collection` | how to insure pokemon card collection | BCW (unknown), EBAY (3%) | Primary insurer pages (collectibles riders, appraisals). Drop or shrink if no insurer source can be verified. | Pokémon (`category: pokemon`) |
| 11 | Sat Jan 16 | OP-01 Romance Dawn: a collector’s guide to the first One Piece set | `one-piece-op01-romance-dawn-collectors-guide` | op01 romance dawn collectors guide | TCGPLAYER (unknown), EBAY (3%), BUYEE (unknown) | Bandai / official One Piece TCG set pages (JP 2022-12-01 and EN release); official rarity list; language print notes. No invented checklist prices. | One Piece (`category: one-piece`) |

### Week of 18–24 January (3 posts)

| # | Date | Working title | Proposed slug | Target keyword | Affiliates (tier) | Primary sources needed | Category |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 12 | Tue Jan 19 | Rare cards under $300: 1989 Upper Deck Ken Griffey Jr. #1, PSA 8 | `rare-cards-under-300-1989-upper-deck-ken-griffey-jr-psa-8` | 1989 upper deck ken griffey jr psa 8 | EBAY (3%) | Format in the series section. Refresh the Dec 2 comps the week of publication. Official PSA pop. | Sports cards (`category: sports-cards`) |
| 13 | Thu Jan 21 | Rookie card basics for sports collectors | `sports-card-rookie-card-basics` | what is a rookie card sports | EBAY (3%), BCW (unknown), ULTRAPRO (unknown) | Industry definitions (PSA CardFacts, set checklists); how RC designation actually appears on 1980s–90s cards; common mix-ups (first solo card vs first card). | Sports cards (`category: sports-cards`) |
| 14 | Sat Jan 23 | PSA vs SGC for sports cards | `psa-vs-sgc-for-sports-cards` | psa vs sgc sports cards | EBAY (3%), BCW (unknown), ULTRAPRO (unknown) | Official PSA and SGC service, holder and fee pages, dated. Do not restate the Pokémon CGC/TAG comparison; link `psa-vs-cgc-vs-tag-grading-pokemon-cards` only for method. | Sports cards (`category: sports-cards`) |

### Week of 25–31 January (3 posts)

| # | Date | Working title | Proposed slug | Target keyword | Affiliates (tier) | Primary sources needed | Category |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 15 | Tue Jan 26 | How to spot fake One Piece cards | `how-to-spot-fake-one-piece-cards` | fake one piece cards | EBAY (3%), TCGPLAYER (unknown) | Official Bandai / One Piece TCG authenticity guidance if published; authorized-retailer lists; comparison method from `how-to-spot-fake-vintage-pokemon-cards` without copying Pokémon-only tells. | One Piece (`category: one-piece`) |
| 16 | Thu Jan 28 | One Piece alt-art and manga rares: how to tell the prints apart | `one-piece-alt-art-manga-rares-guide` | one piece manga rare vs alt art | TCGPLAYER (unknown), EBAY (3%), BUYEE (unknown) | Official rarity and set pages; pre-errata vs post-errata notes for OP-01 (especially Nami OP01-016). Do not treat manga rares as under-$300 without new comps; several English copies trade over that line. | One Piece (`category: one-piece`) |
| 17 | Sat Jan 30 | Rare cards under $300: Japanese OP-01 Nami alternate art, PSA 10 | `rare-cards-under-300-japanese-op01-nami-alt-art-psa-10` | nami op01-016 psa 10 japanese | EBAY (3%), BUYEE (unknown), TCGPLAYER (unknown) | Series format. Distinguish Japanese AA from English AA, special AA, promos and customs. Official PSA pop. | One Piece (`category: one-piece`) |

### Week of 1–7 February (3 posts)

| # | Date | Working title | Proposed slug | Target keyword | Affiliates (tier) | Primary sources needed | Category |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 18 | Tue Feb 2 | How to buy Japanese One Piece cards with Buyee | `how-to-buy-japanese-one-piece-cards-with-buyee` | buy one piece cards from japan buyee | BUYEE (unknown), EBAY (3%) | Buyee fee and shipping pages; Yahoo / Mercari / Suruga-ya notes; link `how-to-buy-pokemon-cards-from-japan-with-buyee` and add OP-specific search terms and set codes. Honest transit times. | One Piece (`category: one-piece`) |
| 19 | Thu Feb 4 | The 1952 Topps era: what collectors should know before they buy | `1952-topps-baseball-era-guide` | 1952 topps baseball cards guide | EBAY (3%) | Official / catalogue set history (1952 Topps checklist, high-number scarcity, condition issues). Date every sold comp. Do not use unverified “poor condition” title-match comps as if they were a single grade. | Sports cards (`category: sports-cards`) |
| 20 | Sat Feb 6 | Storing and grading modern sports cards | `storing-and-grading-modern-sports-cards` | how to store modern sports cards | BCW (unknown), ULTRAPRO (unknown), AMAZON (unknown), EBAY (3%) | Grader modern-card rules; penny sleeve / standard vs thick card sizes; magnetic holders and graded-card boxes. | Sports cards / supplies (`category: sports-cards`) |

### Week of 8–14 February (3 posts)

| # | Date | Working title | Proposed slug | Target keyword | Affiliates (tier) | Primary sources needed | Category |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 21 | Tue Feb 9 | Card supplies that actually fit: penny sleeves, toploaders and semi-rigids (sports and TCG) | `best-penny-sleeves-and-toploaders-sports-and-tcg` | best penny sleeves and toploaders | ULTRAPRO (unknown), BCW (unknown), AMAZON (unknown) | Size charts from Ultra PRO and BCW (standard 2.5×3.5 vs thicker modern sports). High-commission supply angle. Link the Pokémon sleeves post rather than repeating it. | Supplies (`category: sports-cards` if the lead is sports sizing; otherwise `pokemon` if the lead stays TCG — pick one primary hub and say so in the post) |
| 22 | Thu Feb 11 | Rare cards under $300: 1999 Base Set Unlimited Venusaur 15/102, ungraded | `rare-cards-under-300-base-set-unlimited-venusaur` | base set venusaur unlimited value | EBAY (3%), TCGPLAYER (unknown) | Series format. Unlimited only, not Shadowless or 1st Edition. Official PSA pop at writing (a December 2026 PriceCharting pop table for this issue looked unreliable). | Pokémon (`category: pokemon`) |
| 23 | Sat Feb 13 | How to buy sports cards on eBay without getting burned | `how-to-buy-sports-cards-on-ebay` | how to buy sports cards on ebay | EBAY (3%), BCW (unknown) | eBay authenticity and grading-program pages; sold vs asking prices; common auction pitfalls. | Sports cards (`category: sports-cards`) |

### Week of 15–21 February (3 posts)

| # | Date | Working title | Proposed slug | Target keyword | Affiliates (tier) | Primary sources needed | Category |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 24 | Tue Feb 16 | English vs Japanese One Piece cards | `english-vs-japanese-one-piece-cards` | japanese vs english one piece cards | BUYEE (unknown), TCGPLAYER (unknown), EBAY (3%) | Official language releases, block legality if Bandai publishes it, and print-quality notes. Complements the Buyee post. | One Piece (`category: one-piece`) |
| 25 | Thu Feb 18 | Rare cards under $300: 1980 Topps Rickey Henderson #482, PSA 7 | `rare-cards-under-300-1980-topps-rickey-henderson-psa-7` | 1980 topps rickey henderson psa 7 | EBAY (3%) | Series format. Refresh comps. Official PSA pop. | Sports cards (`category: sports-cards`) |
| 26 | Sat Feb 20 | Modern vs vintage sports cards: what actually differs | `modern-vs-vintage-sports-cards` | modern vs vintage sports cards | EBAY (3%), BCW (unknown), ULTRAPRO (unknown) | Print-run and relic/auto era context from manufacturer and grader pages; storage differences already covered on 6 February should be linked, not repeated. | Sports cards (`category: sports-cards`) |

### Week of 22–28 February (3 posts)

| # | Date | Working title | Proposed slug | Target keyword | Affiliates (tier) | Primary sources needed | Category |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 27 | Tue Feb 23 | Displaying graded sports cards: slabs, stands and UV | `best-display-for-graded-sports-cards` | best display for graded sports cards | ULTRAPRO (unknown), BCW (unknown), AMAZON (unknown) | Product spec pages; UV and light claims only if the manufacturer states them. Link `best-display-cases-for-graded-pokemon-cards`. | Sports cards / supplies (`category: sports-cards`) |
| 28 | Thu Feb 25 | Rare cards under $300: English OP-01 Shanks alternate art OP01-120, ungraded | `rare-cards-under-300-op01-shanks-alt-art` | shanks op01-120 alternate art | TCGPLAYER (unknown), EBAY (3%) | Series format. This is the SEC alternate art, not the regular SEC and not the manga rare (verify the title on every comp). | One Piece (`category: one-piece`) |
| 29 | Sat Feb 27 | Sleeves, binders and deck boxes for One Piece cards | `best-sleeves-and-binders-for-one-piece-cards` | best sleeves for one piece cards | ULTRAPRO (unknown), BCW (unknown), TCGPLAYER (unknown) | Confirm standard Japanese/English card size against Ultra PRO and BCW charts; Bandai official sleeve size if published. | One Piece / supplies (`category: one-piece`) |

Weekly counts in this proposal: 14–20 Dec (1 new post beside already-scheduled work); 21–27 Dec (2); 28 Dec–3 Jan (2); then 3 posts in each week from 4 January through 28 February.

Five “Rare cards under $300” slots are on the calendar (19 Jan, 30 Jan, 11 Feb, 18 Feb, 25 Feb). Further instalments can use the remaining verified candidates in March.

## Rare cards under $300 with real historic value

### Series rules

Picks must be **established cards with lasting collector demand**, not short-cycle hype. Each instalment is a single card (one print, one language, one stated grade or raw condition). The post must include:

1. **Identification.** Set, year, card number, language, print (Unlimited vs 1st Edition, pre-errata vs post-errata, and so on) and the exact grade or raw condition being discussed.
2. **Dated sold comps.** At least two or three **eBay sold** results, with the sale date, price, grade, and a link a reader can use to verify (the eBay sold listing if it still resolves, or a dated sold table that names the eBay sale). Observation date in the prose (“as of …”). Never invent comps. Asking prices are not comps. Auction-house results can be cited as additional context, clearly labelled, but they do not replace eBay sold comps.
3. **Population data.** Official PSA (and CGC/SGC if relevant) population for that exact issue and grade, with the access date. If the official report cannot be read, say so and do not guess.
4. **Why it matters historically.** A short, sourced account of why the card is a lasting object (first set, rookie issue, first appearance, set-defining holo, and so on). Not a pitch.
5. **Risks.** Fakes and reprints, condition and qualifiers, print variants that move the price, liquidity, grading-company differences, and any title-matching mess in the sold record. Be specific.
6. **Language that is not allowed.** No price predictions, no “investment,” “appreciate,” “upside,” “hold,” or “portfolio” framing. The series is a documented market snapshot plus history, not advice to buy.

**Affiliates:** primarily EBAY (3% collectibles, documented). Add TCGPLAYER or BUYEE when the card actually trades there. Supplies only if the post discusses storage of that card.

**Frontmatter:** `category` follows the card (`pokemon`, `one-piece`, or `sports-cards`). Suggested tags include the game plus `Price guide`.

**Refresh:** comps and pop in this document were read on 2 December 2026. Re-verify the week the instalment is written. If the card no longer trades under $300 in the stated grade, change the grade, swap in another verified candidate, or hold the post.

### Candidates verified on 2 December 2026

Eight picks, across Pokémon, One Piece and sports. Each has at least three dated eBay sold comps under $300 in the stated grade or condition, with a verification link. Candidates that could not be priced cleanly were dropped (listed after the table).

**1. 1989 Upper Deck Ken Griffey Jr. #1 (Star Rookie), PSA 8** — sports. The set-defining late-1980s rookie, card number 1 in Upper Deck’s first baseball set. Stated grade: PSA 8 (PSA 9 medians in 2026 at Fanatics Collect were above $300 and are out of scope).

- eBay sold, via [My Card Post’s PSA 8 sold table](https://mycardpost.com/marketplace/baseball/1989-upper-deck-ken-griffey-jr-1-star-rookie-psa-8/1504076) (read 2026-12-02; the table lists eBay as the venue): **$164.99** on 1 Dec 2026 (Best Offer); **$163.50** on 1 Dec 2026 (Auction); **$160.00** on 30 Nov 2026 (Best Offer). The same table’s 90-day eBay-heavy average was $154.15 over 12 sales.
- Additional auction-house context (not a substitute for the eBay comps): [What The Slab’s Fanatics Collect series](https://whattheslab.com/1989-upper-deck-ken-griffey-jr-1-price-history/) (updated 28 Nov 2026) counts 98 PSA 8 sales in 2026 with a median of $151, buyer’s premium included.
- PSA pop, via GemRate on that My Card Post page, updated **29 Nov 2026**: PSA 8 population **49,154**; total PSA **140,656**; 35,076 PSA 9 and 4,380 PSA 10. Re-check the official PSA report when writing. This is a high-pop grade; scarcity is not the story, the card’s history is.

**2. 1980 Topps Rickey Henderson #482, PSA 7** — sports. Henderson’s widely collected rookie, from the year he began the stolen-base career that defines the card. Stated grade: PSA 7 (the same source’s PSA 8 90-day average was $377.71, over $300).

- eBay sold, via [My Card Post’s PSA 7 sold table](https://mycardpost.com/marketplace/baseball/1980-topps-rickey-henderson/994027) (read 2026-12-02): **$189.00** on 28 Nov 2026 (Best Offer); **$185.00** on 27 Nov 2026 (Auction); **$163.50** on 27 Nov 2026 (Auction). Fifteen-sale average $170.26.
- PSA pop, GemRate on that page, updated **3 Sep 2026** (older than the Griffey pull; refresh): PSA 7 **12,465**; total PSA **50,161**; PSA 8 **14,135**. Official PSA report at writing.

**3. 1981 Topps Joe Montana #216, PSA 7** — sports. Montana’s Topps rookie. Stated grade: PSA 7 (PSA 8 last sale on the same site was $590 on 30 Nov 2026, over $300).

- eBay sold, via [My Card Post’s PSA 7 sold table](https://mycardpost.com/marketplace/football/1981-topps-joe-montana-216-rookie-psa-7/1514232) (read 2026-12-02): **$280.00** on 30 Nov 2026 (Best Offer); **$255.00** on 29 Nov 2026 (BIN); **$265.50** on 27 Nov 2026 (Best Offer). All 15 listed recent sales were under $300 (range $216.50–$285). Ninety-day average $257.97.
- PSA pop, GemRate, updated **28 Nov 2026**: PSA 7 **9,369**; total PSA **38,740**; PSA 8 **10,440**. Official PSA report at writing.

**4. 1984 Topps Dan Marino, PSA 4** — sports. Marino’s Topps rookie (typically listed as #123; confirm the number on the slab). Stated grade: PSA 4, which is a modest grade; it is included because the comps are clean and under $300. A higher grade should replace it if, the week of writing, PSA 7 or 8 can be documented under $300 with three eBay sold results. The PSA 4 page teases a PSA 8 figure, but that grade’s individual eBay comps were not independently read here.

- eBay sold, via [My Card Post’s PSA 4 sold table](https://mycardpost.com/marketplace/football/1984-topps-dan-marino-psa-4/1428495) (read 2026-12-02): **$45.00** on 25 Nov 2026 (Best Offer); **$49.99** on 22 Nov 2026 (Best Offer); **$45.00** on 21 Nov 2026 (Best Offer). Eight-sale average $43.50.
- PSA pop, GemRate, updated **28 Nov 2026**: PSA 4 **556**; total PSA **36,925**; much of the population sits in higher grades (PSA 8 **16,032**). Official PSA report at writing.

**5. 1999 Base Set Unlimited Venusaur 15/102, ungraded (raw)** — Pokémon. One of the three original English Base Set starter holos, the first widely distributed English Venusaur. Stated condition: ungraded / raw, Unlimited print only (not Shadowless, not 1st Edition). PriceCharting’s grade-8 market figure was $255 on 2 Dec 2026, but individual PSA 8 eBay rows were not pulled in enough number here, so the verified condition is raw.

- eBay sold, via [PriceCharting’s Venusaur #15 sold table](https://www.pricecharting.com/game/pokemon-base-set/venusaur-15) (read 2026-12-02): **$69.88** on 2 Dec 2026, “Vintage 1999 Pokemon VENUSAUR HOLO 15/102 Base Set”; **$49.00** on 1 Dec 2026, “Venusaur 15/102 Base Set Unlimited Holo Rare … LP/MP”; **$73.00** on 30 Nov 2026, “1999 Pokemon VENUSAUR #15/102 Base Set Unlimited Holo Rare Grass English (C).” Ignore any row whose title is a later set (one “Mega Venusaur ex” row was misfiled on the same table).
- PSA pop: **not cited.** PriceCharting’s pop page for this issue showed a PSA total of 4, which is not a credible census for Unlimited Venusaur. Use the official PSA report at writing, or omit pop if it cannot be read.

**6. 1999 Base Set Unlimited Blastoise 2/102, ungraded (raw)** — Pokémon. The matching Water starter holo from the same English set. Stated condition: ungraded / raw, Unlimited only. PriceCharting’s grade-8 market figure was $329.23 on 2 Dec 2026 (over $300), so graded NM-MT is out of scope unless new comps say otherwise.

- eBay sold, via [PriceCharting’s Blastoise #2 sold table](https://www.pricecharting.com/game/pokemon-base-set/blastoise-2) (read 2026-12-02): **$81.00** on 2 Dec 2026, “Blastoise Base Set Holo 2/102 Pokemon 1999”; **$107.50** on 1 Dec 2026, “Blastoise 2/102 Base Set Unlimited Holo Rare … LP”; **$127.00** on 1 Dec 2026, “Blastoise - 2/102 - 1999 Base Set Unlimited WOTC Holo Near mint.” Ignore later-set rows (for example an XY Full Art) if they appear in the same table.
- PSA pop: pull from the official PSA report at writing.

**7. Japanese OP-01 Romance Dawn Nami alternate art OP01-016, PSA 10** — One Piece. The Japanese first-set alternate-art Nami (Bandai, set released 1 Dec 2022 per PriceCharting’s item record). Stated grade: PSA 10, Japanese AA only — not English AA, not the Special / SP printing, not magazine minis, not customs.

- eBay sold, via [PriceCharting’s Japanese Nami AA sold table](https://www.pricecharting.com/game/one-piece-japanese-romance-dawn/nami-alternate-art-op01-016) (read 2026-12-02), PSA 10 tab: **$100.00** on 30 Nov 2026, “2022 ONE PIECE JAPANESE OP01-ROMANCE DAWN ALTERNATE ART #016 NAMI PSA 10”; **$149.99** on 29 Nov 2026, “Alternate Art Nami … OP01 Romance Dawn Japanese #016 PSA 10”; **$98.00** on 29 Nov 2026, same Japanese OP-01 AA PSA 10 title. Other late-November PSA 10 sales on the same table also sat under $300 ($132.50, $190.00, $223.47). Skip rows that are Saikyo Jump minis or two-card lots.
- Raw copies on the same page also sold under $300 in October 2026 (for example $115.90 on 28 Oct, $94.82 and $98.72 on 11 Oct). Useful context; the instalment grade is still PSA 10.
- PSA pop: not successfully read from an official report on 2 Dec 2026. Capture it when writing. PriceCharting has a pop module on the page but no trustworthy count was copied off it.

**8. English OP-01 Romance Dawn Shanks alternate art OP01-120, ungraded** — One Piece. The first-set English secret-rare alternate art of Shanks, not the regular SEC and not the manga rare. Stated condition: ungraded, English AA.

- eBay sold, via [PriceCharting’s Shanks AA sold table](https://www.pricecharting.com/game/one-piece-romance-dawn/shanks-alternate-art-op01-120) (read 2026-12-02): **$69.99** on 22 Nov 2026, “Shanks OP01-120 SEC (Alt Art) Romance Dawn - One Piece Card Game English”; **$75.00** on 30 Oct 2026, “One Piece Shanks SEC OP01-120 Alt Art Parallel English Romance Dawn”; **$82.00** on 23 Oct 2026, “Shanks Parallel OP01-120 SEC Romance Dawn … NM/LP”; and **$69.95** on 13 Oct 2026, “… Alt Art Parallel English Romance Dawn NM Foil.”
- PriceCharting’s PSA 10 market figure on the same day was $174.00, also under $300, but the verified instalment condition is raw unless PSA 10 eBay rows are pulled at writing.
- PSA pop: official report at writing.

### Dropped after attempted verification (do not invent replacements)

- **Base Set Unlimited Charizard 4/102**, mid grades and raw: Fanatics Collect mid-grade medians in November 2026 were over $300 (PSA 6 around $516–$531; PSA 5 around $432–$465), and raw eBay sales on PriceCharting mixed under- and over-$300 results. Not a clean under-$300 grade.
- **Neo Genesis Lugia 9/111 Unlimited**, raw and low grades: most recent raw eBay sales on PriceCharting were at or above $300. Not used.
- **English Romance Dawn Nami AA OP01-016**: PriceCharting’s blended ungraded average was about $62, but identifiable English Romance Dawn AA eBay sales in August–September 2026 were often $355–$550, and the average is mixed with promos, customs, ST10 and other prints. Not used until a single print can be isolated under $300.
- **English Nami Special / SP AA**: ungraded market on PriceCharting was over $300.
- **1952 Topps Warren Spahn #33**, raw “poor”: eBay title-match sales existed under $300, but they were not cert-verified to one grade. Not used.
- **1981 Topps Montana PSA 8** and **1980 Topps Henderson PSA 8**: recent averages over $300.
- **1984 Topps John Elway PSA 8**: a search snippet pointed to under-$300 activity, but the individual eBay sold rows were not successfully read, so it is not a candidate yet.
- **Team Rocket Unlimited Dark Charizard 4/82**, raw: several November 2026 eBay sales were under $300 and several (including a $600 listing) were over. Too mixed for a stated-condition claim.

## Keywords for Growth to verify

The keywords below are proposals based on how collectors phrase the topics. They are **not volume-validated.** Growth should check them against Google autocomplete and Search Console, as it did for its earlier SEO guides, before each post is written.

**Already used or proposed in the prior calendar (re-check if still writing them):**
how to prepare pokemon cards for grading; best pokemon card storage box; is it worth grading pokemon cards; yahoo auctions japan pokemon cards; best one touch holders for pokemon cards; how to ship pokemon cards; pokemon card price checker; japanese vs english pokemon cards; cheap vintage pokemon cards; how to insure pokemon card collection.

**New — One Piece:**
op01 romance dawn collectors guide; one piece romance dawn set list; fake one piece cards; how to spot fake one piece cards; one piece manga rare vs alt art; one piece manga rare; nami op01-016 psa 10 japanese; nami op01-016 alternate art; buy one piece cards from japan buyee; japanese vs english one piece cards; shanks op01-120 alternate art; best sleeves for one piece cards; one piece card binder.

**New — sports:**
1989 upper deck ken griffey jr psa 8; what is a rookie card sports; sports card rookie card; psa vs sgc sports cards; 1952 topps baseball cards guide; 1952 topps high numbers; how to store modern sports cards; how to buy sports cards on ebay; 1980 topps rickey henderson psa 7; modern vs vintage sports cards; best display for graded sports cards; 1981 topps joe montana psa 7; 1984 topps dan marino psa 4.

**New — supplies and series:**
best penny sleeves and toploaders; rare cards under $300; base set venusaur unlimited value; base set blastoise unlimited value.

**Already scheduled gift-guide keywords (for reference, not new work):**
pokemon gifts for kids; last minute pokemon gifts.

## Rules for every post

- Every price, fee, size, turnaround and material claim needs a cited primary source (manufacturer, grader, carrier or retailer page) with the access date.
- No unresolved source-gap markers in published or PR content: cite it, attribute it with a date, or cut it.
- Affiliate links use `{{AFFILIATE:KEY}}`, `{{AFFILIATE:KEY:https://...}}` and `{{EBAY:query}}` only.
- Internal `/blog/<slug>` links go only to slugs that exist as files, and should point backward in time so a live post does not depend on a still-hidden one unless the unpublished-link behaviour in PR #19 is intended.
- If a topic overlaps a Growth or cornerstone piece, link it and add something new.
- Public byline is “Satoshi” only. No personal names, addresses, phones or emails in posts or metadata.
- Images only with clear rights under the media-rights policy. If rights are not clear, add no image.
- No “investment” language in the under-$300 series or anywhere else we discuss prices.

## Merge order and follow-ups

- This calendar PR is content-only (`docs/BLOG-CALENDAR.md`).
- PR #14 (the gift guides) is already merged. Adding `giftAges`, `giftBudgets` and `category` to those two posts is a separate follow-up. Current `origin/main` (after #19) still ignores unknown frontmatter keys in `scripts/check-blog.mjs`, but PR #17 validates `giftAges` / `giftBudgets` and PR #18 validates `category`. **Recommended merge order:** #17 and #18 first (so `/gifts` and the hubs exist), then the gift-guide frontmatter follow-up, so a typo cannot be committed against a checker that does not yet exist, and so the Dec 4 gift guide is never put at risk by a checker that might later reject keys. If the follow-up is merged onto main before #17/#18, the extra keys should still be ignored by today’s checker — but that should be re-tested at merge time, not assumed.
- `content/blog/SERIES-PLAN.md` was not present. Leave Mon/Wed/Fri free until Growth publishes that plan.
