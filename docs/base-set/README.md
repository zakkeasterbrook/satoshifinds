# English first-edition Base Set museum

Publication: `/blog/english-1st-edition-base-set`  
Research review: December 3, 2026  
Publisher: Satoshi Finds

## What ships

The feature combines a complete sourced manuscript with 102 numbered card records, a searchable gallery, a browser-local collecting checklist, a card inspector, a photographic printing comparison, a sixteen-holo PSA snapshot explorer, historical product examples, and downloadable checklists. Both Pikachu cheek colors share number 58. The collecting target uses the early shadowless Machamp at number 8.

`content/blog/english-1st-edition-base-set.md` is the full editorial source. `src/components/base-set` supplies the interactive presentation. `data/base-set/cards.json` contains the numbered catalog and printed-mechanics metadata, while `data/base-set/market.json` preserves the reviewed auction records and public PSA readings. Original publisher deck lists are in `public/downloads/base-set/original-theme-decks.json`.

## Evidence and image handling

Card photographs are partner product displays, not licensed editorial card artwork. The product-photo registry records the source, exact image URL, exact associated catalog/listing destination, measured dimensions, observed digest, review date, and visual-identification notes. Catalog photographs were checked against an explicit Stock photo label. Listing photographs were captured from the signed-in eBay Partner Network Smart Placements preview. The public candidate pairs and review decisions are retained in `evidence/`; authentication data is excluded.

The gallery contains 103 photographs covering all 102 numbers and the second Pikachu cheek variant. The supplied Poliwrath thumbnail shows a graded gray-stamp example with its lower edge outside the source photograph; the caption discloses this limitation. Partner photographs are displayed proportionally and unmodified, at no more than their supplied size, and link to their own associated offer. They are representative listing or catalog images, not an independent authentication of a seller's item. The opening photo display keeps each specimen as its own directly linked partner figure; no flattened composite is made. Partner photographs are not exported into social graphics.

The social-preview cover, diagrams, and eight social slides are original geometric and typographic designs, with SVG sources and PNG exports. Their ledger entries are in `data/image-rights.json`. The complete social copy, alt text, source notes, and asset manifest are in `content/social/english-1st-edition-base-set`.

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

## Contextual photograph revision

The narrative now interleaves 38 contextual photo exhibits (88 photo appearances) across all fifteen chapters. Sixteen holo descriptions and eight Trainer descriptions are rendered as photographed profiles directly from their original sourced Markdown tables. Nothing is summarized away during that transformation. The catalogue, Edition Lab and population explorer appear beside the passages that introduce them.

`data/base-set/visual-exhibits.json` owns the exact paragraph/heading anchors and teaching captions. `src/lib/base-set-story.mjs` uses Markdown source offsets to preserve the original prose. `scripts/check-base-set-visuals.mjs` verifies every anchor and photo ID, all fifteen chapters, both complete profile groups, and byte-for-byte manuscript retention around the insertions. This check is part of the ordinary build gate.

The Charmeleon catalog photograph previously assigned to first-edition 24 was found on direct reinspection to be unstamped Shadowless. It has been replaced in the checklist by a visibly stamped, freshly captured EPN photograph (listing 327483772606). The former catalog photograph is retained only under the clearly labelled unstamped Shadowless comparison ID. The catalog audit records this correction rather than preserving its incorrect approval.

Four comparison records have been added: unstamped Shadowless Charmeleon, Unlimited Charmeleon, later stamped/shadowed Machamp, and a black-triangle Unlimited wrapper. The three newly captured listing images and corrected first-edition Charmeleon remain exact 225px EPN originals. Capture pairs and visual notes are in `evidence/epn-visual-comparisons.json`. The other ten large first-edition catalog photographs and all 92 previously registered EPN card photographs were visually reinspected; no further subject/edition mismatch was identified at supplied resolution.

Specialist counterfeit macro photographs remain on their original expert pages. Neutral reference photographs must not be presented as the counterfeits described in those cases. Source links let readers inspect the actual examined objects. Similarly, marketplace design photographs next to the market chapter are explicitly distinct from the linked auction lots.
