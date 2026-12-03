# Base Set living themes and visual-reference review

Reviewed December 3, 2026. This is an implementation review, not a claim of endorsement or authentication of marketplace specimens.

## Build and scope

- Feature preview `389d064a714650cd1eda00b480781ccc425fdd8e` reached READY on Vercel after the full production build.
- The local production build passed with 669 static routes, the SEO/structured-data gate, and the runtime-bundle gate. The image-rights check covered 141 ledgered files; the product-photo check covered 158 approved source pairs.
- Existing main-branch LEGO work through `397297d602f9581565ee741fa3678342a0695d86` was retained.
- All 102 card-learning records, 114 attacks, six Pokémon Powers, 26 Trainer explanations and seven Energy records remain in the public reference. No unrelated article was removed.

## Browser observations

The review used Chrome and a temporary same-origin iframe with actual CSS viewport widths. These are responsive browser checks, not a claim of testing native iOS Safari. The harness changes the viewport and navigation only; it does not patch application styles, storage, or state.

| Requested viewport width | Document client width | Document scroll width | Uncontained overflow elements |
| --- | --- | --- | --- |
| 320 | 305 | 305 | 0 |
| 360 | 345 | 345 | 0 |
| 390 | 375 | 375 | 0 |
| 430 | 415 | 415 | 0 |
| 768 | 753 | 753 | 0 |

Chrome reserved 15 pixels for the vertical scrollbar. The chapter rail and wide data tables keep their own bounded horizontal scrolling. Desktop review at 1,348 CSS pixels also showed equal document client and scroll widths.

### The card back and color guide

- The single English card-back image loaded at its native 297 × 411 pixels and displayed at 230 × 318.28 pixels in the 390-pixel view. The complete card was visible, with no crop, filter, transformation or enlargement.
- The image has adjacent research attribution, source and CC BY 4.0 links. The exhibit explicitly does not identify this specimen as a verified 1999 or first-edition card.
- All seven type-family controls were present. Grass opened initially; opening Fire switched the example to Charmander and Fire Energy, including the illustrative `#EB5E42` display value.
- “Read Charmander” opened the 46/102 inspector with its printed fields, attacks, Energy costs and explanatory notes. Escape closed the inspector.
- An independent read-only fact review confirmed release dates, the source-filename distinction, type counts, six Basic Energy designs plus Double Colorless Energy, image scope and the distinction between interface hex colors and unavailable verified factory ink specifications.

### Starters and motion

- Selecting Charmander immediately closed the chooser and applied the Fire theme. The rendered hero used visibly red/orange colors and flame/ember scenery.
- Squirtle produced a blue Water scene; Bulbasaur produced green Grass scenery. Each selection immediately updated the page.
- Pause changed the shared animation state to `paused`. The setting and selected starter survived section navigation/reload. Resume changed the shared state back to `running`.
- Source review confirms reduced-motion and document-visibility handling. Those browser preferences were not artificially emulated during this review.
- The initial mobile chooser had a tall sticky footer that crowded Squirtle. A focused follow-up change removes that sticky footer and shortens the introduction while preserving separate photo links and 44-pixel selection targets. Its deployed recheck is recorded below before release.

### Wrappers and collection

- Charizard, Blastoise and Venusaur wrapper photographs all loaded at their supplied native dimensions, without enlargement. The Charizard source includes a scale and is not presented as a contents guarantee.
- The black-triangle photograph loaded at 150 × 225 pixels and displayed fully at that size. Its text identifies Unlimited printing context, the upper banner, and the covered erroneous first-edition symbol.
- Separate current and sold black-triangle searches contain the configured campaign attribution. The specimen photograph retains its own exact source listing. No affiliate links were clicked merely to create test traffic.
- PSA full-image reference links for other wrapper variants remain external references; they are not republished as licensed local photos.
- Next-card navigation changed the wheel from Charizard to Clefairy. “Read card” opened Clefairy's inspector, and Escape closed it. ArrowRight then selected Gyarados; a horizontal pointer drag selected Hitmonchan without opening a dialog or following a source link. This verifies pointer dragging in Chrome, not native touchscreen hardware.
- The desktop hero displayed the actual box, cards and all three pack-art examples. Photographs remain distinct source specimens rather than a fabricated product composite.

## Commercial and reference boundaries

The release preserves local affiliate disclosures, exact-photo source destinations, evergreen search alternatives and the on-demand eBay ad feed. It does not claim a purchase webhook, immediate sale-triggered replacement, guaranteed current stock or guaranteed commission. Public reference exports remain research data rather than fictional merchant offers or an autonomous checkout endpoint.

## Final release recheck

Follow-up preview `b127927c7b786df3085b694ee62c653cfaa4e753` reached READY after the full build. At 390 × 844 CSS pixels, the three selection buttons ended at y=317.25, 480.09 and 642.94 respectively, each with a 44-pixel height. All three were visible together in the initial chooser. The footer is in normal flow and no longer covers Squirtle. Selecting Charmander still closed the dialog immediately and applied its theme.

At 320 pixels, the chooser's client and scroll widths were both 292 pixels; its total border-box width was 304 pixels. Escape closed it. The temporary `public/__qa/base-set-mobile.html` harness is removed in the release cleanup commit; production does not retain it. Only the audit record and harness removal differ from the final reviewed preview.
