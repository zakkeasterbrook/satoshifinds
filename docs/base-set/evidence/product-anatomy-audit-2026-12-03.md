# Product anatomy evidence audit

Reviewed December 3, 2026. Scope: actual English 1999 first-edition Base Set booster products. Implementation: `data/base-set/product-anatomy.json` and `src/components/base-set/ProductAnatomy.tsx` / `.module.css`. The current manuscript is unchanged. The server-rendered component has no props and uses `id="product-anatomy"`.

## Verified quantities and their limits

| Figure | Evidence and interpretation |
| --- | --- |
| 36 packs per retail box; 11 cards per pack; 396 cards total | [Heritage lot 7459-36071](https://comics.ha.com/itm/memorabilia/trading-cards/pokemon-1st-edition-base-set-sealed-booster-box-wizards-of-the-coast-1999-/a/7459-36071.s?ic4=GalleryView-Thumbnail-071515), an actual first-edition box sold September 18, 2026. The description also identifies its original shrink-wrap. Neither its wrapping nor its provenance authenticates a separate marketplace photograph. |
| 5 commons + 3 uncommons + 2 Basic Energy + 1 rare slot | [PSA, Kevin Glew, June 20, 2016](https://www.psacard.com/articles/articleview/8911/psa-set-registry-collecting-1999-poke-mon-1st-edition-gaming-card-base-series-started-all), explicitly counting two Energy among its seven common-slot cards. The new diagram separates those two Energy for clarity. Display grouping is not physical card order. |
| About 1 holo per 33 cards, equivalent to about 1 in 3 eleven-card packs | [Wizards' original booster page](https://web.archive.org/web/19991128072255/http://www.wizards.com:80/pokemon/Booster.asp). This is the booster specification, not the FAQ. The approximate rate is also described in the PSA feature. |
| 0 or 1 holo in the normal pack model | PSA specifies one rare slot; a holo replaces the non-holo rare. It is not an additional twelfth card. An error pack or altered pack is not represented by this normal allocation diagram. |
| About 12 expected holos per box | Arithmetic: 36 × approximately 1/3. No exact count, every-third-pack sequence, independent pack distribution, named-card probability or factory collation guarantee is asserted. |
| 16 set holos; 15 normal booster holo designs | The [Wizards checklist](https://web.archive.org/web/19990508221901/http://www.wizards.com:80/Pokemon/base_checklist.html) gives the sixteen. [CGC, August 7, 2025](https://www.cgcgrading.com/news/articles/counterfeit-card-alert-disco-holo-test-print-charizard-2IUiUY3yhsnBAENd5h3Hs3/) expressly places Machamp in starter decks and excludes it from ordinary boosters. Fifteen is the subtraction, not evidence of equal frequency. No 1/48 Charizard probability is derived. |
| No reverse-holo slot | This follows the original pack format and later release distinction. [Heritage's Legendary Collection description](https://comics.ha.com/itm/memorabilia/trading-cards/pokemon-reverse-holo-legendary-collection-set-complete-trading-card-set-the-pokemon-company-2002-cgc-graded/a/7287-36141.s?ic16=ViewItem-BrowseTabs-Auction-Archive-ThisAuction-120115) identifies the 2002 release as the first reverse-holo set. |
| Three wrapper artworks | [Heritage catalogue 7457](https://comics.ha.com/c/catalog-print.zx?ic5=CatalogHome-AucType-PrintableCatalog-071515&saleNo=7457) describes its first-edition three-pack group as the complete Charizard/Blastoise/Venusaur wrapper-art set. No equal assortment of those artworks per box is assumed. |

[PSA's pack guide](https://www.psacard.com/info/tcg-pack-guide/pokemon) supports the lower-right first-edition stamp and lower red banner identification. [Wizards' FAQ](https://web.archive.org/web/19991128144500/http://www.wizards.com:80/pokemon/faq.asp), updated September 30, 1999, supplies the separate point that the character pictured outside does not determine the randomized contents.

## Measurements: verified scope versus gaps

No authoritative width/depth/height specification or documented direct measurement for the exact English first-edition box was established. The same applies to overall sealed-pack dimensions and the quantity/dimensions of its original shipping carton. These fields stay null in the data and explicitly unverified in the visible table.

Searches surfaced [Noble Knight's Unlimited box](https://www.nobleknight.com/P/2148220269/Base-Set-Booster-Box---Unlimited) at 5 × 5 × 3 inches and [Midwest Cards' Unlimited listing](https://www.midwestcards.com/pokemon-non-sports-cards/pokemon-base-set-unlimited-booster-box/) at 5.63 × 4.75 × 3.25 inches. They concern a different printing, disagree and were not adopted. A search result for a German first-edition distributor case likewise does not establish the English carton specification.

[Ultra PRO's own product page](https://ultrapro.com/products/acrylic-booster-box-display-for-pokemon) supplies 78.25 × 125.75 × 140 mm as **case interior space**. It advises checking the customer's box first. The component labels this accessory measurement explicitly and makes no claim of a first-edition fit.

[TCGplayer's conditioning PDF, page 9](https://mktg-assets.tcgplayer.com/web/seller/guides/Card-Conditioning-Standards.pdf#page=9), supplies a 63 × 88 mm Pokémon card reference. The primary PDF's search-indexed table was accessible and identifies a March 2025 version; direct PDF fetching failed in this session. It is presented as a marketplace reference, not a measured first-edition specimen or original factory tolerance. No exact card thickness or universal pack-weight threshold is supplied.

## Contemporary source-capture provenance

The Internet Archive booster fetch failed during this pass. The earlier saved primary captures already present in the workspace were read directly, including the original HTML text. They are not a newly recovered source or evidence of the inaccessible other-chat draft.

| Existing capture | Bytes | SHA-256 |
| --- | ---: | --- |
| `/workspace/scratch/8044c9bd8ea0/wotc-booster.html` | 8758 | `8518f7b363340ef4274c46f64485cbe43d61d53f8a98ee6cc2eda34099b15b52` |
| `/workspace/scratch/8044c9bd8ea0/wotc-booster.txt` | 2780 | `94161e1cc2aa3a883a8cf0669f4ebfc803cd334d5076d68f9fdf2e1c6ebeb064` |
| `/workspace/scratch/8044c9bd8ea0/wotc-faq.html` | 30297 | `58840f83ee3dfa90953f386962de670bd8a4b09d0ad0381113290b247d26c009` |
| `/workspace/scratch/8044c9bd8ea0/wotc-faq.txt` | 17871 | `0cd8506bd71ef0b85869b035d0b93e25da054fedeec6737663bfd5b248c074a2` |

Archive capture timestamps are separate from publication dates. Every important numeric data field has source IDs, an as-of date and a confidence/scope description; nulls are retained for unverified measurements.

## Photographs and presentation

The large layout uses the approved `base1-package-booster-box-sealed` display, with optional `-face` and `-detail` specimens. These are three different seller objects, not three authenticated views of one box. Their original EPN image/source pairings, limited native dimensions and candid captions remain in `ProductPhoto`. Root's capture and visual reviews are retained in `epn-sealed-box-photo-candidates-2026-12-03.json`. The third asking price is explicitly a placeholder and is never used as a value.

The existing three approved pack photographs retain their scale/holder and seal limitations. No original product photograph is generated, cropped, retouched or enlarged beyond its supplied dimensions. The 36-pack count now repeats the approved Blastoise wrapper photograph, with one exact-source link and an explicit explanation that the count does not describe the pictured box's contents, artwork mix or physical arrangement. The 11-slot comparison uses approved photographs of five common cards, three uncommons, two Basic Energy and a Beedrill non-holo rare; a native labelled checkbox substitutes Charizard as the holo rare. It makes no random draw and works without JavaScript. Photo links preserve exact destinations; box/pack searches and sold comparisons use the existing centralized affiliate helpers.

### Narrow-phone readability correction

The root browser review at 320px found no page overflow, but the two-column example-card tiles were cramped: Charmander's name broke across lines and the source-link arrow wrapped. The final CSS uses one column for the eleven-card example grid at viewport widths of 380px and below. The 36-wrapper count remains three columns. Existing full-image containment and native-dimension limits remain in effect. This is a targeted readability change; root owns the final visual recheck.

## Verification

`npm run typecheck` and `git diff --check` pass. Direct data checks verify 36 × 11 = 396, the eleven allocation slots, 16 − 1 = 15, and that every referenced source ID exists. No full build or commit was performed by this agent. Root owns integrated desktop/phone visual review and publication.
