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

## Issues found and corrected for the following preview

1. Pausing the entrance on its first frame could freeze essential copy at zero opacity. Removed the heading/copy entrance animation so the text is readable immediately.
2. Source review identified touch implicit-pointer-capture loss bubbling from an image as a possible swipe cancellation. Restrict lost-capture cancellation to the scene's own capture, exclude native controls from swipe starts, and preserve keyboard/assistive clicks.
3. The two-column example-card pack was too cramped at 320 pixels even though it did not overflow. Give the smallest screens a more generous single-column example-card layout while retaining three columns in the 36-wrapper count illustration.
4. Close the card inspector synchronously before navigating to the back exhibit, retaining native anchor behavior and a 44-pixel link target.
5. Add a direct external link to CGC's clear, genuine card-back reference photograph and its published comparison. Do not republish that image as an affiliate or owned asset.

## Independent content review

The final content audit confirmed exactly 36 repeated wrapper photographs with an explicit quantity-illustration caption; a 5-common / 3-uncommon / 2-Basic-Energy / 1-rare example pack; and all 102 exported learning records matching their source dataset. The JSON and Markdown preserve the historical scope and per-card transcription notes. This review does not claim authentication of the pictured marketplace specimens or completeness of every later tournament ruling.

## Release verification

Follow-up preview and production verification will be recorded here after the corrections are deployed. The temporary harness is a review tool, not part of the museum deliverable.
