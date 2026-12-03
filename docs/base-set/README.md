# English first-edition Base Set museum

Publication: `/blog/english-1st-edition-base-set`  
Research review: December 3, 2026  
Publisher: Satoshi Finds

## What ships

The feature combines a complete sourced manuscript with 102 numbered card records, a searchable gallery, a browser-local collecting checklist, a card inspector, an original printing comparison, a sixteen-holo PSA snapshot explorer, historical product examples, and downloadable checklists. Both Pikachu cheek colors share number 58. The collecting target uses the early shadowless Machamp at number 8.

`content/blog/english-1st-edition-base-set.md` is the full editorial source. `src/components/base-set` supplies the interactive presentation. `data/base-set/cards.json` contains the numbered catalog and printed-mechanics metadata, while `data/base-set/market.json` preserves the reviewed auction records and public PSA readings. Original publisher deck lists are in `public/downloads/base-set/original-theme-decks.json`.

## Evidence and image handling

Card photographs are partner product displays, not licensed editorial card artwork. The product-photo registry records the source, exact image URL, exact associated catalog/listing destination, measured dimensions, observed digest, review date, and visual-identification notes. Catalog photographs were checked against an explicit Stock photo label. Listing photographs were captured from the signed-in eBay Partner Network Smart Placements preview. The public candidate pairs and review decisions are retained in `evidence/`; authentication data is excluded.

The gallery contains 103 photographs covering all 102 numbers and the second Pikachu cheek variant. The supplied Poliwrath thumbnail shows a graded gray-stamp example with its lower edge outside the source photograph; the caption discloses this limitation. Partner photographs are displayed proportionally and unmodified, at no more than their supplied size, and link to their own associated offer. They are representative listing or catalog images, not an independent authentication of a seller's item. They are not used as editorial hero artwork or exported into social graphics.

The hero, diagrams, and eight social slides are original geometric and typographic designs, with SVG sources and PNG exports. Their ledger entries are in `data/image-rights.json`. The complete social copy, alt text, source notes, and asset manifest are in `content/social/english-1st-edition-base-set`.

## Limits that must remain visible

- The original factory production total and exact first-edition geographic allocations are not established by the cited publisher documents.
- Presales do not, by themselves, prove physical December 1998 booster delivery.
- The PSA exhibit contains sixteen public-page observations, not a synchronized or live census of all 102 cards. Underlying update dates are unavailable. Charizard and Blastoise source conflicts and the shadowless Machamp cohort remain explicit.
- Auction amounts are identified, dated transactions with the published premium convention. They are not universal current values, seller asking prices, or forecasts.
- Original starter and theme-deck packaging illustrates related Base Set products; it does not prove that an individual sealed product contains stamped first-edition cards.

## Affiliate and publication behavior

All shopping links use the existing centralized affiliate helpers and deployment environment. The feature does not hardcode account identifiers. Exact product-photo destinations are preserved; general active and completed-sale searches are clearly separate. Disclosures remain near the commercial links. No affiliate relationship is represented as seller authentication or Pokémon endorsement.

The page remains part of the existing blog sitemap, RSS, Article/FAQ structured data and social-preview system. The homepage and Pokémon hub provide direct entrances. The earlier first-edition and population guides cross-link to the museum.

## Rebuilding the portable materials

Run `node scripts/make-base-set-museum-assets.mjs` to regenerate the original diagrams and slides. Run `node scripts/export-base-set-delivery.mjs /absolute/output/folder` to create the readable manuscript, source register, card data, four deck lists, original graphics, and social copy. The exporter uses the approved affiliate helper and never packages environment files or partner photographs.

Use the repository's ordinary build, image-rights, product-photo, content, SEO and runtime-bundle checks before publication. Visually review desktop and phone layouts, card search and inspection, keyboard navigation, checklist persistence, downloads and affiliate destinations after UI changes.
