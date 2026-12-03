# Base Set museum: browser review, December 3, 2026

## Scope and method

Reviewed the deployed feature preview in the available Chrome browser. A temporary, same-origin preview harness embedded the real museum document at actual CSS viewport widths of 320, 360, 390, 430 and 768 pixels, with a height of 844 pixels. It applied no app CSS overrides, scaling, storage clearing or hidden state changes. It measured the rendered DOM after ordinary UI interactions. The harness must be removed before production publication.

These checks are not native iPhone Safari or native touch-device testing. Pointer drags were performed using the available browser input. Reduced-motion behavior and touch pointer-capture handling also received source review; no unadvertised device emulation was used.

## Observed results on preview commit 75a5089e

- No document-level horizontal overflow and no unexcluded overflowing content at all five widths. Wide reference tables and the chapter rail remain bounded local scrollers.
- At 390 pixels, the hero displayed one complete booster-box photograph, its caption, and navigation. The 169 × 225 supplied photograph retained its natural dimensions.
- All three generated environment images loaded. They are original atmosphere artwork, separate from the real card and packaging photographs.
- Choosing Charmander displayed the ember entrance and theme. Choosing Squirtle displayed the tidal entrance and theme. Pause changed to Resume; immediate entry closed the entrance. Saved preference survived ordinary page navigation, and hash navigation bypassed the entrance.
- At 320 pixels, the selected wheel photograph was fully contained (Charizard: approximately 193 × 265.5 pixels, within the supplied 777 × 1069 pixels). No transformed ancestors were found around that source photograph.
- Keyboard End selected Water Energy (102); Home selected Alakazam (1); ArrowRight selected Blastoise (2).
- A horizontal pointer drag beginning on the Blastoise photograph selected Chansey without navigating to eBay. Read card opened the Chansey inspector.
- The card inspector and expanded field guide remained contained at 320 pixels. The 768-pixel inspector used the intended two-column presentation.
- The box-count exhibit visibly used recognizable Blastoise wrappers. The pack examples visibly used real card photographs. The holo toggle changed the visible rare from Beedrill to Charizard while preserving eleven cards and hiding the inactive rare link.
- The card-back exhibit fit at 320 pixels and clearly identified its source photograph as six backs from a separate listing, not a matched first-edition reverse scan.
- The buying desk fit at 320 pixels, including its loaded external offer frame. Selecting Charizard and PSA 10 generated an eBay search containing both identifiers and the configured affiliate campaign. The offer frame was 237 pixels wide; current advertisement inventory remains controlled by eBay.
- The full desktop document at 1,348 pixels had no document-level horizontal overflow. Its hero showed the box, three featured cards and three wrapper examples. Searching Charizard returned one card; Grid switched presentation; Reset filters restored all 102 cards.

## Issues found and corrected for the following preview

1. Pausing the entrance on its first frame could freeze essential copy at zero opacity. Removed the heading/copy entrance animation so the text is readable immediately.
2. Source review identified touch implicit-pointer-capture loss bubbling from an image as a possible swipe cancellation. Restrict lost-capture cancellation to the scene's own capture, exclude native controls from swipe starts, and preserve keyboard/assistive clicks.
3. The two-column example-card pack was too cramped at 320 pixels even though it did not overflow. Give the smallest screens a more generous single-column example-card layout while retaining three columns in the 36-wrapper count illustration.
4. Close the card inspector synchronously before navigating to the back exhibit, retaining native anchor behavior and a 44-pixel link target.
5. Add a direct external link to CGC's clear, genuine card-back reference photograph and its published comparison. Do not republish that image as an affiliate or owned asset.

## Independent content review

The final content audit confirmed exactly 36 repeated wrapper photographs with an explicit quantity-illustration caption; a 5-common / 3-uncommon / 2-Basic-Energy / 1-rare example pack; and all 102 exported learning records matching their source dataset. The JSON and Markdown preserve the historical scope and per-card transcription notes. This review does not claim authentication of the pictured marketplace specimens or completeness of every later tournament ruling.

## Release verification

The corrected source passed the full production build: 664 static pages generated; 414 indexable pages passed the rendered SEO/JSON-LD checks; image rights, registered product photos, all 15 article chapters, original manuscript preservation and runtime-bundle checks passed. The targeted React review found no additional release blocker.

Follow-up preview commit `4fcf2fd2d85e4df92a5aaebae80fbb7d6623ac29` was deployed and checked:

- Immediately pausing the Bulbasaur entrance left its heading/copy at opacity 1 with no copy animation. Immediate entry worked.
- At 390 pixels, Next object selected Charizard, Previous object returned to the booster box, and the complete hero photograph/caption remained inside the screen.
- At 320 pixels, the example-pack grid became one 209.8-pixel column with eleven visible slots. Bulbasaur's source photograph displayed at its natural 176 × 225 dimensions; Charmander's full name and photograph were clearly readable. The page still reported no horizontal overflow.
- The example-card link opened Charmander's inspector. Its card-back link closed the inspector and reached the exhibit containing the direct CGC photograph link.
- A pointer drag from Diglett's photograph advanced to Doduo without navigating away. The separate Read card control opened Doduo, and Escape closed its inspector. The final 320-pixel report had no open dialog and no horizontal overflow.

The temporary harness is removed from the release source; it remains accessible only in the earlier review deployments. Publication status is verified separately against the production deployment and canonical page after merging.
