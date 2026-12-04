# Base Set: a visual release story and sealed-product inspection

**Reviewed December 3, 2026.** This is an implementation handoff for the English 1st Edition Base Set museum. Only this research document is changed by its author. Read the current photograph registry before implementation: another agent is improving the approved image records concurrently.

## The principal gap is where the photographs appear

The article already contains the three wrapper artworks, the starter, four theme decks, box photographs and the principal release evidence. They are dispersed between the opening carousel, the product anatomy exhibit and much later manuscript sections. A visitor should be able to see the original retail family together before reading several screens of history.

Put a compact **“What reached the shop counter”** exhibit directly after the hero, ahead of the card back and color material. Show the starter, all three packs at once, a display box and the four theme-deck boxes. Give each object one clear job. Keep a visible route from every picture to its exact source object and from each product family to deeper learning. A swipe carousel can supplement the overview, but should not be the only way to discover the other pack artworks.

The correct umbrella is **the 1999 Base Set retail family**. Calling every illustrated starter or theme box a “first-edition product” would overstate what its exterior proves about the cards inside. The three first-edition pack artworks are three wrappers for the same randomized product, not three different sets.

### Suggested opening copy

> Before it became a grail, Base Set was something you learned across a table. The two-player starter taught the game. Eleven-card boosters let you change your deck and discover new cards. Four themed decks gave you a ready-made strategy. The first-edition wrappers wore Charizard, Blastoise or Venusaur; the picture outside did not promise the Pokémon inside.

This copy is grounded in the original [starter page][starter], [theme page][themes], [booster page][booster], [FAQ][faq] and Heritage's photographed [complete three-art group][three-art]. It is editorial synthesis, not a quotation from a manufacturer.

## The visible product family

| Object | Caption and useful fact | Existing photograph ID | Evidence |
|---|---|---|---|
| Two-player starter | **Learn together.** Two 30-card teaching decks, a first-edition Machamp holo, ten damage counters and two guides. The pictured offer is a box-only specimen. | `base1-package-starter-set` | [Original starter page][starter]; keep its wording instead of inventing a 61-card total |
| Charizard booster | **Fire on the wrapper.** One of three artwork designs; 11 randomized cards. | `base1-package-pack-charizard` | [Original booster specification][booster] and [complete art group][three-art] |
| Blastoise booster | **Water on the wrapper.** The same booster format with different artwork. | `base1-package-pack-blastoise` | Same sources |
| Venusaur booster | **Grass on the wrapper.** The third design completes the artwork group. | `base1-package-pack-venusaur` | Same sources |
| Booster display | **36 packs. 396 cards.** A retail display contains 36 eleven-card packs. | `base1-package-booster-box-sealed` | [Heritage first-edition display][box] |
| Four theme decks | **Pick a strategy.** Each deck list totals 60 cards and includes its featured holo. | Four IDs below | [Original theme page][themes] and each published list |

For the box, preserve the current mathematical explanation: Wizards described an approximate holo frequency of one per 33 cards. With 11 cards per booster, that works out to about one holo in three packs and an expectation near twelve in a 36-pack display. These are approximate distribution calculations, not a promise for an individual pack or box. [Wizards booster page][booster]

No guaranteed twelve-of-each-art allocation is established by the cited three-pack group or display record. Keep **36 total packs** distinct from a hypothetical artwork arrangement.

### The four decks, with the actual packaging in view

| Deck | Types and featured holo | Existing box photo ID | Original 60-card list |
|---|---|---|---|
| Blackout | Fighting / Water; Hitmonchan 7/102 | `base1-package-deck-blackout` | [Wizards Blackout list][blackout] |
| Brushfire | Fire / Grass; Ninetales 12/102 | `base1-package-deck-brushfire` | [Wizards Brushfire list][brushfire] |
| Overgrowth | Grass / Water; Gyarados 6/102 | `base1-package-deck-overgrowth` | [Wizards Overgrowth list][overgrowth] |
| Zap! | Psychic / Lightning; Mewtwo 10/102 | `base1-package-deck-zap` | [Wizards Zap! list][zap] |

The original theme page also lists a coin, ten counters and an advanced rulebook. All four stored lists in `public/downloads/base-set/original-theme-decks.json` were independently summed to 60. A first-edition photograph of the featured card can explain the design, but it must not imply that a pictured box-only offer contains that exact printing. Blackout's current source is explicitly box-only; Overgrowth's current photo includes an outer hanging enclosure.

## The launch, in a readable sequence

| When | The supported event | Visual treatment |
|---|---|---|
| January 5, 1999 | Wizards announces the launch and the January 9–10 celebrations at five Puget Sound stores, noon to 6 PM. It says the starter comes first, with boosters and theme decks following shortly. | A dated announcement card beside the starter photo; [contemporary announcement][launch] |
| January 9, 1999 | The date Wizards subsequently identifies as the nationwide launch. | The main U.S. TCG launch marker; [February report][success] |
| February 3, 1999 | Wizards reports rapid demand and Electronics Boutique's 50,000-booster presale before the first decks shipped. | A small retailer-demand caption; [February report][success] |
| September 30, 1999 | Wizards' updated FAQ lists $3.29 boosters and $9.99 starters/theme decks. The January announcement had given the starter a $7.99 suggested price. | A two-date price strip, with products and dates attached; [FAQ][faq] and [announcement][launch] |

The announcement names U.S. and Canadian retail channels including Babbages, Electronics Boutique, FAO Schwarz, Spencer Gifts and Target; the February report also names Software Etc. This supports a retailer context panel, not a store-by-store first-edition delivery map. The presale is evidence of orders, not proof of December pack deliveries. [Launch][launch] · [Sales report][success]

The filenames `19990310a` and `19990204c` identify archived files; the actual printed release dates are January 5 and February 3. Pokémon's current corporate history says Europe in 1999 but does not provide a precise UK first-edition street date. [Official history][history]

**Compact “still unknown” box:** A publisher shipping ledger for English first edition, an exact first-edition production total and verified first-edition dates for each European market have not been established here. Retain Scott Pratte's West Coast observation as his attributed recollection in the existing PSA source, rather than turning it into an official distribution boundary.

## New section: read the sealed object

Suggested heading: **“The wrapper, the seal and the number on the scale.”** The section should explain what a visitor is seeing before presenting shopping offers. Link back to the existing wrapper comparison for first edition, ordinary Unlimited, stamp error and black triangle; there is no need to duplicate the whole guide.

### Box wrapping: collect the views that matter

Suggested public copy:

> A single front photograph tells only part of a sealed box's story. Look at all six faces, then inspect the wrap's seams, corner folds and any tears or holes. Keep those views attached to the same physical box. The original contents format is 36 packs; a seller's seal description is a separate claim about the object being offered.

This is our inspection method, not a manufacturer authentication formula. Heritage documents specific first-edition boxes with intact original shrinkwrap, while separately describing wear on those objects. That establishes photographed examples, not a complete factory packaging specification. [Heritage first-edition display][box] · [2024 display record][box-2024]

No reviewed primary factory document establishes a universal shrinkwrap-logo rule, precise seam pattern, perforation pattern, shrink-film specification or correct sealed-box weight. **Do not publish “Wizards logos must be present,” “there must be no logos,” or a claimed factory gram tolerance on the present evidence.** The curved-versus-rectangular Wizards logo in PSA's wrapper guide concerns ink printed on the foil's reverse; it is a different subject from a logo on outer box shrinkwrap.

Current approved box images can support three clearly separated observations:

| Photo ID | What this photograph actually supplies |
|---|---|
| `base1-package-booster-box-sealed` | A closed, yellow-topped box offered by its seller as factory sealed; natural size 169 × 225 |
| `base1-package-booster-box-face` | Another seller's box face; a business card remains in the original photograph; 225 × 225 |
| `base1-package-booster-box-detail` | A third seller's angled wrap/panel detail; 225 × 225 |

These are **three different offers**, not three views of one box. The separate `base1-package-booster-box` is an **empty display box in an acrylic case** and should retain its empty-box caption. No original first-edition box dimensions or shipping-case specification were verified in this review.

### Pack seals: photograph the whole closure

Suggested public copy:

> Turn the pack over. Study the top and bottom crimps, the rear seam and the corners, as well as the front design. Ask for clear photographs of the exact pack you would receive. A crease records condition; a familiar wrapper design identifies a style. Neither observation alone settles whether a pack has been opened and resealed.

PSA explains that its pack authentication examines originality and seal integrity; grading then describes condition. It does not grade the unseen cards. For opaque wrappers, PSA's descriptions concern external features and do not guarantee that the contents match the manufacturer description. [PSA service explanation][psa-service]

Its foil-pack grading standards allow certain small crimp holes, vent holes or other manufacturing/condition features at specified grades. A small hole alone is therefore not a universal resealing verdict. Evaluate the whole object and the seal's originality. [PSA pack standards][psa-standards]

Use actual photographic references for the seals. An original diagram may label **top crimp / bottom crimp / rear seam / corners**, but label it as a diagram. Do not generate a supposedly authentic factory-seal photograph and use it as comparison evidence.

### Long crimp, short crimp, long pack

In PSA's Base Set guide, the **Shadowless long-crimp** and **Shadowless short-crimp** categories have no first-edition symbol. Long crimps have closer, more numerous vertical lines; short crimps have fewer, wider-spaced lines. PSA gives long crimps a relative likelihood advantage for Shadowless contents, without a percentage or guarantee. Its separate **long-pack** format is a hanging wrapper with a punched top hole. It is not a synonym for long crimp. [PSA pack guide][psa-pack]

Do not turn these comparisons into a universal “long crimp means first edition” rule or a millimeter specification. The existing `data/base-set/wrapper-guide.json` already stores PSA's original long- and short-crimp image URLs as **external viewing references**. Those full images can answer the user's request to see the real differences even before better approved inline photographs are acquired.

| External photograph | Exact original image link |
|---|---|
| First-edition wrapper reference | [Open PSA's full first-edition photograph](https://images.ctfassets.net/l40e281thfxr/2BEI2GCunw6uo1CsUyo8N5/2086fbe6f5522c265b3b6e2edb572161/1999_Base_1st_Edition.jpg?fm=webp&q=80) |
| Shadowless long-crimp reference | [Open PSA's full long-crimp photograph](https://images.ctfassets.net/l40e281thfxr/5VgTtGKxHpEgd4zMxp8IX5/cf61d51b6766836fc6c758004a7bf41b/1999_Base_Long_Crimp.jpg?fm=webp&q=80) |
| Shadowless short-crimp reference | [Open PSA's full short-crimp photograph](https://images.ctfassets.net/l40e281thfxr/6nRhyoRTLKZ4r4GSPVvIr9/6fe2268da2bde50ad83831e44cdad889/1999_Base_Short_Crimp.jpg?fm=webp&q=80) |

Keep the [PSA explanatory page][psa-pack] adjacent to these links. They are source-photo destinations, not permission to republish the files.

### Heavy and light: what should it weigh?

Suggested public copy:

> There is no single correct weight established by the sources reviewed here. “Heavy” and “light” need context: which kind of pack was weighed, what packaging was on the scale and which comparable packs were used? These published auction measurements show real individual specimens. They do not establish a universal dividing line or reveal the cards inside.

| Catalogued object | Recorded weight | Dated primary record | What the record establishes |
|---|---:|---|---|
| English first-edition Blastoise loose booster | 20.44 g | [Heritage 7459-36066, September 18, 2026][weight-2044] | Catalogue measurement of this individual pack; no opened holo outcome |
| English first-edition Charizard loose booster | 20.69 g | [Heritage 7457-36128, March 27, 2026][three-art] | One member of the three-art group |
| English first-edition Blastoise loose booster | 20.70 g | [Heritage 7457-36128, March 27, 2026][three-art] | Another member of that same group |
| English first-edition Venusaur loose booster | 20.69 g | [Heritage 7457-36128, March 27, 2026][three-art] | Third member of that group; no verified contents for any of the three |
| English first-edition Venusaur loose booster | 21.33 g | [Heritage 7457-36125, March 27, 2026][weight-2133] | Catalogue measurement; the description does not establish an opened holo result |
| English first-edition Charizard **blister** | **33.09 g** | [Heritage 7457-36129, March 27, 2026][blister] | A different packaged object; do not compare directly with a loose booster |

The 20.44–21.33 g observations are a small selected catalogue sample, **not an accepted range, production tolerance, complete distribution or authentication test**. Do not turn the table into a light/heavy classifier, publish “21 g guarantees a holo,” or imply that all objects below a cutoff contain no holo. None of these lots supplies an opened result with which to validate such a rule.

For a useful weighing record, ask the seller to show the complete weighed object and readout, state whether a sleeve, holder or outer blister is included, identify the scale and its calibration, and record the units. A display reading to 0.01 g does not by itself establish accuracy to 0.01 g. “Unweighed” is a claim about known handling; it cannot demonstrate that nobody weighed the object earlier. These are recordkeeping recommendations, not claims that a seller or auction house used a specified protocol.

**Photo-caption separation matters:** the current Charizard partner photograph happens to show a pack on a scale. It is a different offer from the Heritage examples. Never place Heritage's 20.69 g measurement under that partner photograph as if they identify the same object.

## Photographs and links: implementation inventory

At the start of this review the packaging photos were approved EPN Smart Placements captures, with native sizes no greater than 225 pixels. The current Charizard pack photograph is sideways on a scale; Venusaur is inside a holder. Preserve the supplied images and exact offer relationships. The parent agent is seeking better records, so resolve these IDs against the latest registry instead of copying stale image URLs into components.

| Subject | Current ID | Native dimensions at review | Exact source listing at review |
|---|---|---:|---|
| Starter box | `base1-package-starter-set` | 225 × 225 | [307307720087](https://www.ebay.com/itm/307307720087) |
| Charizard pack | `base1-package-pack-charizard` | 169 × 225 | [117481161622](https://www.ebay.com/itm/117481161622) |
| Blastoise pack | `base1-package-pack-blastoise` | 163 × 225 | [900137871264](https://www.ebay.com/itm/900137871264) |
| Venusaur pack | `base1-package-pack-venusaur` | 148 × 225 | [316134561026](https://www.ebay.com/itm/316134561026) |
| Sealed box offer | `base1-package-booster-box-sealed` | 169 × 225 | [318622033236](https://www.ebay.com/itm/318622033236) |
| Box face offer | `base1-package-booster-box-face` | 225 × 225 | [920147504009](https://www.ebay.com/itm/920147504009) |
| Box detail offer | `base1-package-booster-box-detail` | 225 × 225 | [267543199233](https://www.ebay.com/itm/267543199233) |
| Empty display box | `base1-package-booster-box` | 225 × 169 | [820297684028](https://www.ebay.com/itm/820297684028) |
| Blackout box | `base1-package-deck-blackout` | 169 × 225 | [157700880712](https://www.ebay.com/itm/157700880712) |
| Brushfire box | `base1-package-deck-brushfire` | 225 × 225 | [407349400898](https://www.ebay.com/itm/407349400898) |
| Overgrowth box | `base1-package-deck-overgrowth` | 169 × 225 | [880061509402](https://www.ebay.com/itm/880061509402) |
| Zap! box | `base1-package-deck-zap` | 225 × 225 | [117542485537](https://www.ebay.com/itm/117542485537) |
| Black-triangle Charizard wrapper | `base1-package-black-triangle` | 150 × 225 | [267817508064](https://www.ebay.com/itm/267817508064) |

A responsive layout can put these exact linked photographs on an original atmospheric stage. It must not enlarge, rotate, crop, recolor or flatten partner images into a new share graphic under the current playbook. The durable social/front image can be separately commissioned original artwork; identify any reconstructed scene as an illustration and let adjacent actual photographs teach the physical details.

The highest-value missing photographs are a matched six-face survey of one documented sealed box, its close-up seams/folds, clear front-and-back views of one first-edition pack, and matched long-/short-crimp close-ups. Until permission to embed suitable photographs is established, prominent **“Open the original photograph”** links to PSA or the auction's own photo viewer are useful. A visible external reference is more educational than a decorative empty rectangle.

## Evidence and access notes

- Read the manuscript, opening component, product-anatomy data, visual exhibits, wrapper guide, current photo registry, prior packaging research and archived Wizards captures.
- Freshly retrieved primary PSA pages and Heritage catalogue records on December 3, 2026. Heritage measurements above are catalogue statements, not measurements performed by Satoshi Finds.
- Original Wizards archive endpoints did not reliably load in fresh requests. Their contents were checked against the complete, already retrieved local HTML/text captures in the surrounding workspace (`wotc-launch`, `wotc-success`, `wotc-starter`, `wotc-themes-asp`, `wotc-booster`, `wotc-faq` and the four `wotc-deck-*` captures). Preserve the original archive links and printed datelines.
- This document establishes no image embedding license for PSA or Heritage. It records external primary references. Follow the existing image playbook for actual publication.
- Only this file is authored by this research agent; no component, public data, registry or affiliate destination is changed here.

## Sources

[launch]: https://web.archive.org/web/20001004062951/http://www.wizards.com/news/pressrelease.asp?19990310a
[success]: https://web.archive.org/web/19991127163932/http://www.wizards.com:80/news/pressrelease.asp?19990204c
[starter]: https://web.archive.org/web/19990508221901/http://www.wizards.com:80/Pokemon/Starter.html
[themes]: https://web.archive.org/web/19991129040148id_/http://www.wizards.com/pokemon/Preconstructed.asp
[blackout]: https://web.archive.org/web/19991128033510id_/http://www.wizards.com/pokemon/Blackout_list.asp
[brushfire]: https://web.archive.org/web/19991128083713id_/http://www.wizards.com/pokemon/Brushfire_list.asp
[overgrowth]: https://web.archive.org/web/19991129004544id_/http://www.wizards.com/pokemon/Overgrowth_list.asp
[zap]: https://web.archive.org/web/20000302080747id_/http://www.wizards.com/pokemon/Zap_list.asp
[booster]: https://web.archive.org/web/19991128072255/http://www.wizards.com:80/pokemon/Booster.asp
[faq]: https://web.archive.org/web/19991128144500/http://www.wizards.com:80/pokemon/faq.asp
[history]: https://corporate.pokemon.com/en-gb/about/
[three-art]: https://comics.ha.com/itm/memorabilia/trading-cards/pokemon-1st-edition-base-set-sealed-booster-packs-group-of-3-wizards-of-the-coast-1999-/a/7457-36128.s
[box]: https://comics.ha.com/itm/memorabilia/trading-cards/pokemon-1st-edition-base-set-sealed-booster-box-wizards-of-the-coast-1999-/a/7459-36071.s?ic4=GalleryView-Thumbnail-071515
[box-2024]: https://comics.ha.com/itm/memorabilia/trading-cards/pokemon-1st-edition-base-set-sealed-booster-box-wizards-of-the-coast-1999-/a/7362-36059.s
[psa-service]: https://www.psacard.com/services/unopenedpackgrading
[psa-standards]: https://www.psacard.com/gradingstandards?type=packs
[psa-pack]: https://www.psacard.com/info/tcg-pack-guide/pokemon
[weight-2044]: https://comics.ha.com/itm/memorabilia/trading-cards/pokemon-1st-edition-base-set-sealed-booster-pack-wizards-of-the-coast-1999-2044-grams/a/7459-36066.s?ic4=GalleryView-Thumbnail-071515
[weight-2133]: https://comics.ha.com/itm/memorabilia/trading-cards/pokemon-1st-edition-base-set-sealed-booster-pack-wizards-of-the-coast-1999-2133-grams/a/7457-36125.s?ic16=ViewItem-BrowseTabs-Auction-Archive-ThisAuction-120115
[blister]: https://comics.ha.com/itm/memorabilia/trading-cards/pokemon-1st-edition-base-set-sealed-blister-booster-pack-wizards-of-the-coast-1999-3309-grams/a/7457-36129.s
