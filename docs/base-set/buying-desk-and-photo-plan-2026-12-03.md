# Buying desk and original-photo handover

Implementation review: December 3, 2026. This note supplements `docs/base-set/README.md`; it does not change the existing source and image-rights rules.

## Current offers and enduring searches

`BuyingDesk.tsx` presents five collecting routes: raw card, graded card, sealed pack, sealed box and complete set. Each route includes its sourced questions and full inspection checklist. Card searches can specify any of the 102 numbers; grading searches offer any grader, PSA 8/9/10 or CGC. Machamp queries explicitly include Shadowless. Complete-set searches distinguish 102 numbered cards from the 103-card target containing both Pikachu cheek colors. These are keyword search targets, not a certification of returned results.

The current/sold buttons use URLs supplied by the existing affiliate helpers. The shared `src/lib/base-set-buying-desk.mjs` helper changes only `_nkw`, preserving campaign, editorial placement, sold/completed and sort fields. No account identifiers are hardcoded in the component. The native “All five buying routes” disclosure always contains ten HTML search anchors, including in server output; readers can open it without JavaScript. Buying-cost guidance, affiliate disclosure and the statement that purchases complete on eBay remain beside the primary links.

The separate eBay advertisement area uses the existing `EbayListingsConsent` boundary. Its iframe loads only after the reader chooses to load eBay advertisements. Switching product route unmounts that consent state. The feed covers its entire product category: card/grade and 102/103 selections change the search buttons, not the feed. eBay supplies the offers when the ads load; availability can change. An expired offer is handled by the enduring search links. There is no purchase webhook, instant stock synchronization, Satoshi Finds checkout or promise that a listing is authentic. The five official EPN configurations were created in the approved account on December 3, 2026, and their supplied embed codes are under `/embeds/ebay-base-set-*.html`.

| Route | Official EPN configuration |
| --- | --- |
| Raw card | `000fc6e76ba3f87ac5eff24a` |
| Graded card | `000fc720c9a45822dd1750ab` |
| Sealed pack | `000fc7616ba3f87ac5eff24b` |
| Sealed box | `000fc786d98bc177ebec2bdb` |
| Complete set | `000fc7a1d98bc177ebec2bdc` |

These are U.S. placements using the approved default campaign, responsive custom dimensions, and explicit Base Set search terms. Contextual broadening and category fallback were left off. Changes to targeting should be made in the official EPN Smart Placements interface and reviewed for irrelevant printings; a search term does not authenticate the resulting items. The historical photograph links retain their original pictured offers.

## Reference and shopping data

`/data/base-set/english-first-edition.json` and its Markdown companion expose the source-dated card catalog and historical research. The separate read-only `/data/base-set/shopping.json` endpoint supplies current and sold marketplace-search URLs for all 102 cards and five buying routes. It is statically generated through the existing approved affiliate helpers, so campaign settings come from deployment configuration. It supplies no live stock, offer prices or purchase action. `/llms.txt`, article metadata and visible reference links make these resources discoverable without promising that any crawler will index or cite them.

Live banner availability: eBay may suppress a Smart Placements banner when too few offers match its configured requirements. Each of the five embed pages therefore displays an accessible explanation and points readers to the current-listings search above. CSS hides that explanation only after an iframe is present inside `.epn-placement`; an empty or suppressed placement leaves the explanation visible. An explicitly hidden placement keeps the explanation even if it contains an iframe. This makes no promise about item stock, banner fill or automatic replacement. The official remote script and placement configuration remain unchanged.

Targeted verification: `node --test scripts/test-base-set-buying-desk.mjs` covers campaign/placement preservation, sold filters, special-character encoding, untracked fallback URLs, the Machamp exception, graders, stale selections across routes, both collection sizes and all five search destinations. TypeScript checks the component contract. The normal publication review still needs the integrated desktop/phone and consent-flow checks.

## Replace partner photographs with original photographs

Capture real objects, keep the originals and record who took each photograph and permission to publish it. Prioritize these teaching photographs:

1. First-edition, unstamped Shadowless and Unlimited fronts, plus the later stamped/shadowed Machamp, with matched lighting and framing.
2. Close-ups of authentic thick, thin and gray first-edition stamps, showing the whole source card alongside each detail. Record the specific specimen and the identification basis; tone or thickness alone must not become an authentication rule.
3. Both Pikachu cheek variants, the relevant verified errors, and normal comparison examples, each clearly captioned.
4. Pack fronts, backs, seams, crimps and wording; box faces, closure details and wrapping; black-triangle packaging as its separately identified printing.
5. All 102 numbered card fronts and the second Pikachu, followed by backs and raking-light views for condition examples. Do not add PSA certificate photographs.

Use diffuse light, consistent white balance, proportional display and sufficient resolution for the feature being taught. Avoid retouching stamps, ink, borders, wear or packaging evidence. Add image-rights and specimen records before replacing a partner display. Preserve the chapter anchor, caption purpose, exact object identification and useful alt text. Remove the former photo's offer association when an owned editorial photograph replaces it; keep nearby shopping searches separately labelled. Re-run the visual-anchor and image-rights checks, then inspect the detail at phone and desktop sizes. No original specimen photographs are claimed to exist until they have actually been supplied and checked.
