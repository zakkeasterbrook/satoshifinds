# Base Set museum: mobile layout repair

Reviewed and implemented December 3, 2026 in response to the supplied iPhone screenshot, `IMG_2995.webp`.

## The observed defects

The previous mobile rule changed the photographic display into a horizontal strip with each object occupying 65% of the available width. That intentionally left part of the following object visible, but also cut its image and caption at the edge. The user experienced this as a broken page. A later mobile rule hid the line break inside the hero heading while its emphasized text stayed inline, allowing “that” and “started” to touch.

## Repair implemented

- At widths of 760 CSS pixels and below, the photographic display shows one whole object in a single bounded column. It does not use a horizontally clipped strip or cropped teaser. Native Previous and Next buttons navigate the currently selected group, and an atomic live status announces the object name and position.
- Choosing The collection, The cards, or Box + packs selects the first matching object. Navigation wraps within that group. The seven source-photo records, source destinations, captions and affiliate parameters are preserved.
- The selected photo uses its intrinsic proportions and supplied dimensions. `max-width` and `max-height` constrain it to its frame; neither width nor height is forced to stretch a small photograph. Desktop still shows the complete display grid.
- Mobile hero emphasis is an explicit block with a comfortable line height and bounded width. Root integration also adds a real text-space in the heading markup so hidden line breaks cannot concatenate the words for assistive technologies or extracted text.
- Gallery category controls and Previous/Next buttons have at least 44-pixel touch targets. The gallery has no hover-only navigation. Reduced-motion preferences suppress movement, and the no-scripting media rule keeps the complete photograph collection visible without interactive navigation.
- The four headline box statistics use a readable two-by-two layout on mobile. The photographs remain immediately after the heading.
- Catalogue filters retain 16-pixel input text to avoid Safari input zoom. The card grid becomes one full-width card per row at 420 pixels and below. Names, actions and photograph links can wrap normally.
- The native inspector dialog remains inside the viewport and scrolls vertically. Copy is 16 pixels, labels are at least 14 pixels, and its grid children allow shrinking and wrapping. Higher-resolution source originals may use the available inspection pane; the previous blanket 225-pixel cap is removed from the large-photo view while natural-size photographs are not stretched.
- The measurements table reflows into complete stacked rows on narrow screens. Its original semantic header remains available to assistive technologies. Object name, measurement and evidence are all visible without horizontal movement.
- The pack-count diagram uses six columns on mobile, with all 36 positions retained. The card-allocation diagram uses three columns at 390 pixels and below, retaining all eleven slots.

## Width review

| CSS viewport | Layout behavior checked in source | Browser check still required |
| --- | --- | --- |
| 320 px | 288-pixel article/gallery width, one object, three fitted view controls, one-column catalogue, three-column slot diagram | Full-object bounds, Next/Previous, source captions, card dialog and theme picker |
| 360 px | 328-pixel article/gallery width, one object, one-column catalogue, three-column slot diagram | Same controls and overflow checks |
| 390 px | 358-pixel article/gallery width, one object, one-column catalogue, three-column slot diagram | Same controls and overflow checks |
| 430 px | 398-pixel article/gallery width, one object, two-column catalogue, four-column slot diagram | Catalogue names/actions and dialog checks |
| 768 px | Single-column hero opening through 980 pixels; full photographic collection grid; bounded two-column product exhibit | Tablet photo grid and pack/measurement sections |

This table is a static CSS review. It does not claim that those viewports have already passed browser testing. Root is preparing a preview-only iframe harness so media queries run in real 320/360/390/430-pixel viewport documents. That covers browser layout at those widths; it is not a substitute for a native iPhone Safari run.

## Other reviewed components

The buying desk already changes its five category buttons to two columns at 560 pixels, expands its selects to the available width, and stacks its shopping actions. Its native product-placement frame still needs a narrow-browser check with the user's consent setting. Research graphics and contextual photo exhibits already collapse to one column at their narrow breakpoints. Wide checklist, sales and PSA tables keep their own local scrolling containers instead of widening the document.

## Theme coordination

Existing museum tokens now inherit the starter wrapper's `--museum-ink`, `--museum-muted`, `--museum-paper`, `--museum-wash`, `--museum-line`, `--museum-accent`, `--museum-accent-strong`, `--museum-on-accent`, `--museum-night` and `--museum-glow` values where applicable. The gallery, hero and product-anatomy surfaces respond to the selected theme. No filter, recoloring, crop or retouching is applied to a source photograph.

## Verification completed for this patch

- `npm run typecheck` passed after the gallery state and CSS changes.
- `git diff --check` passed.
- All original source-photo fields and destination links are still passed directly from the existing object records.
- No browser automation library was installed or run from the shell.

## Release checks for root

1. At each mobile harness width, verify that the selected image, its caption, both navigation buttons and the gallery group controls remain within their containing element.
2. Change group, then navigate through all of its objects. Confirm the count and accessible status update and that the selected source destination still matches the image.
3. Open a long-name card and inspect the full dialogue at 320 and 390 pixels. Check the new learning sections, closing button, keyboard focus and vertical scroll.
4. Check the measurement rows, eleven-card diagram, box arithmetic and buying desk for document-level horizontal overflow.
5. Repeat the main layout checks with each starter theme and reduced motion enabled.
6. Confirm no production QA harness is included in the final release.

## Card wheel added after the mobile repair

The catalogue now starts in Card wheel view, with an explicit Grid alternative. Existing search, rarity, type and checklist filters feed both views. The full numbered table stays present. Only the current card and its immediate neighbors are mounted as wheel photographs; below a 620-pixel wheel-container width, only the complete center card is displayed. A photo is never tilted, filtered, cropped or enlarged beyond its supplied dimensions. The original starter-room background, floor and orbit decorations create the dimensional setting around the unchanged photographs.

Photo taps remain native links to the exact pictured offer. A separate Read card button opens the existing inspector and all new card-learning content. Pointer gestures capture only after horizontal intent is established, preserve vertical scrolling through `touch-action: pan-y pinch-zoom`, and suppress the click generated after a horizontal drag. A fresh pointer-down resets suppression, so the next ordinary photo tap works normally. Previous, Next, a labeled native range control, arrow keys and Home/End provide alternatives. The current name and position use an atomic live status. There is no autoplay; decorative transitions respect reduced motion.

The temporary `/__qa/base-set-mobile.html` harness now reports actual iframe and document widths, unexcluded overflow elements, intentional bounded scroll regions, open dialogs, visible gallery photographs, the selected wheel card, and each visible wheel photograph's dimensions and transformed ancestors. It never changes the framed page's CSS or storage. Its five widths are real iframe viewport widths, not scaled desktop renderings. This file is preview-only and must be removed from the release.

Additional browser checks required before release: swipe beginning on the source image must change the wheel without opening eBay; a normal image tap must still follow its exact source destination; Read card must open the current card; the inspector must restore focus when closed; filters must retain the wheel or fall back to their first matching card; the full grid must remain reachable; all selected photographs must report no upscaling and no transformed ancestors. TypeScript checking passed after wheel integration.
