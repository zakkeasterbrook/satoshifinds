# Base Set museum: editorial and commerce review

Reviewed December 3, 2026. This is a public-source and implementation review, not a legal approval or a guarantee of commissions, authenticity, stock, or AI-platform inclusion. No private account terms, transaction data or credentials are included.

## Findings that should guide the next revision

The museum can add more useful photography through its recorded partner-image process while retaining a clear distinction between a reference specimen and an available offer. Its public data already describes research and marketplace searches accurately. The immediate improvements are a stronger wrapper comparison, a commission disclosure inside the card wheel, and precise language about offer refresh.

### 1. Photo permissions and exact source pairing

The local [image playbook](../IMAGE-PLAYBOOK.md) and `data/product-photos.json` record a review of EPN's [image-permission help article][images] on December 3, 2026. That record supports these two routes:

| Recorded source | Publication rule |
| --- | --- |
| `ebay-catalog` | Verify the exact product and printing, retain evidence of the Stock photo label, use the supplied original image, and link it to its matching canonical `/p/` catalog page. |
| `ebay-tool-listing` | Obtain image and destination together from an authorized EPN tool/feed, retain that provenance, and link the unchanged image to its own canonical `/itm/` listing. |
| An ordinary seller, auction-house, grading, forum or search-engine image | Finding it publicly is not permission. Use a separately documented license/permission or obtain it through the approved partner route before publishing. No PSA certification photographs. |

The help article returned a loading/CSS error to this review's public text retrieval, so its full text was **not independently re-read here**. The specific image allowance above is supported by the existing dated permission record. The current [Network Agreement][agreement] grants a limited, revocable promotional-content license and preserves separate third-party-rights obligations. This is not a Pokémon endorsement or a blanket seller-photo license.

Implementation checks: `productPhotoLink()` retains the registered destination and adds tracking centrally. The validator checks image/listing identity and tool evidence. Preserve these checks. Partner photographs should remain complete, proportional and within supplied dimensions; keep annotations outside the image. Do not substitute a search URL beneath an old listing photograph. Any replacement must update **image, exact destination, identity/caption and provenance together**. Generated scenery is a separate asset category; partner-photo permission does not grant a general license to create Pokémon-branded artwork or synthetic authentication examples.

### 2. Make the wrapper story a visible photographic comparison

All three first-edition wrapper artworks are already registered: `base1-package-pack-charizard`, `base1-package-pack-blastoise` and `base1-package-pack-venusaur`. The black-triangle entry, `base1-package-black-triangle`, is currently one **150 × 225** tool-supplied Charizard photograph. The existing comparison is in `visual-exhibits.json` under `read-the-banner-and-the-triangle`; the issue is prominence and resolution, not a total absence of coverage.

[PSA's pack guide][packs] distinguishes true first-edition wrappers, Unlimited wrappers with an erroneous first-edition symbol, and Unlimited black-triangle wrappers. The latter use an overprint covering the erroneous symbol. The red banner's position is a second useful identification cue. Keep those three identities separate; artwork alone does not identify a printing or contents.

Recommended exhibit: show the three first-edition artworks together, then a distinct full-width wrapper comparison with the existing black-triangle photo, adjacent banner/mark labels and an explicit Unlimited label. Add a stamp-error specimen only when an authorized source is recorded. A larger replacement must come from an actually supplied catalog/tool image or documented owner photography; changing a thumbnail URL, upscaling, cropping or generating a close-up would not establish new evidence. PSA's guide is a source to link, not an image-republication permission.

### 3. Buying links and replacement behavior

| Element | What the current implementation actually does |
| --- | --- |
| Reference photograph | Opens the exact pictured listing/catalog source. It is not a stock check. |
| Browse current listings | Opens an enduring keyword search through the central affiliate helper. Query changes preserve campaign and placement fields. |
| Review sold listings | Opens a separate completed/sold search, with `LH_Sold`, `LH_Complete` and its sort retained. Public Best Offer results may conceal the accepted amount. |
| Optional advertisement panel | Loads the approved EPN Smart Placements script after consent. eBay supplies its matching ads; the site has no purchase webhook or immediate inventory synchronization. |

[EPN's tools overview][tools] describes Smart Placements as customizable banners matched to preferences or page content. It does not establish an instantaneous replacement guarantee. `BuyingDesk.tsx` correctly says the card/grade and 102/103 controls refine search buttons, while the banner covers the broader selected category. Its empty-banner explanation and enduring search links remain useful when an offer ends or a banner does not fill.

Retain the accurate copy: **“eBay supplies current offers when these ads load. Availability can change; use the search above if a listing has ended.”** A user-operated “Refresh eBay offers” control could reload the consented frame if needed. Do not promise “replaced as soon as somebody buys,” continuous stock verification, or products that never run out.

### 4. Public commission economics

The [current public rate-card PDF][rate-pdf] lists **Collectibles at 3.0%, capped at US$550 per qualifying transaction**; the [EPN trading-card page][trading] also illustrates a 3% rate. These are public baseline terms, not this account's verified contract.

Illustrative arithmetic using that row:

| Qualifying sale value | 3% before cap | Amount after this cap |
| --- | ---: | ---: |
| US$1,000 | US$30 | US$30 |
| US$10,000 | US$300 | US$300 |
| US$100,000 | US$3,000 | US$550 |

The cap is reached at approximately US$18,333.33. These calculations are not revenue forecasts. The [rate-card overview][rate] describes qualifying timing: Buy It Now within 24 hours of the click; an auction bid within 24 hours and win within 10 days; qualifying Best Offers have their own acceptance rules. Exclusions and partner exceptions can apply.

The [agreement's Priority Listing provisions][agreement] allow additional compensation for selected affiliates, designated listings and promotional periods; applicable details are in the portal. No account-specific incentive was verified in this review. Do not advertise “huge commissions on every expensive box,” stack hypothetical programs, or publish private contract terms.

### 5. Disclosures: one concrete placement improvement

[EPN's disclosure FAQ][disclosure] requires the disclosure itself close to the promotion; a link to a disclosure page alone is insufficient. The catalogue and buying desk already explain commission earnings. However, the wheel's own source/evidence note lacks that sentence, and the header notice can be several phone screens away after filters and introductory copy.

**Recommended small change:** add “Affiliate links: we may earn a commission from qualifying purchases” inside `CardWheel` next to its source/evidence note, and make the visible source label say “View pictured offer on eBay.” Repeat the commission statement beside long standalone photographic exhibits when their general footer is distant. Do not replace it with only “partner photo” or “Affiliate details.” The 36-pack illustration already visibly discloses that it repeats one wrapper image and does not represent a 36-pack offer; preserve that distinction.

For promotional social posts, place a clear disclosure such as `#ad` where it is visible before truncation; the FAQ does not accept `#affiliate` alone. Promotional video needs the applicable visual/audio disclosure. Machine-readable sponsored-link attributes complement readable disclosure; they do not replace it.

### 6. AI discovery and reference-schema integrity

The current implementation is correctly restrained: `base-set-reference.ts` emits an editorial `Dataset` and 102-position `ItemList`; dated sale results do not become `Offer` prices. `/data/base-set/shopping.json` explicitly sets `notOffer: true` and `liveInventoryChecked: false`, distinguishes its review date from an inventory check, and discloses external purchasing and affiliate tracking. `/llms.txt` identifies public research resources and disclaims merchant inventory. Preserve these semantics and stable record URLs.

[Google's merchant-listing guidance][merchant] limits that experience to pages where a shopper can purchase the product; pages linking to another seller are not eligible on that basis. Do not add fictional `InStock`, an on-site checkout `BuyAction`, merchant shipping/return promises, or a historical auction result as an active price. Crawlable references improve clarity; they do not guarantee selection or endorsement by an AI service.

Keep non-public EPN account, transaction and program data outside public files and AI prompts. The [current agreement][agreement] defines EPN Data as non-public and imposes prior-approval and contract safeguards for LLM exposure. It also prohibits artificial clicks and automated bid/purchase “sniping” functionality. The present public research/referral design does not supply automated checkout. Any different commerce integration needs its own applicable approval and accurate capabilities.

## Implementation priorities

1. Add the wheel-local commission disclosure and explicit eBay source label.
2. Promote the three wrapper artworks and black-triangle comparison; retain Unlimited identity and native source resolution.
3. Keep photo replacement atomic and separate from evergreen searches.
4. Preserve the current honest feed wording; add user-operated refresh only if the experience needs it.
5. Keep all machine-readable stock/offer boundaries and private-data exclusions intact.

Files reviewed: `docs/IMAGE-PLAYBOOK.md`, `data/product-photos.json`, affiliate and product-photo helpers, `ProductPhoto`, `CardWheel`, `ProductAnatomy`, `BuyingDesk`, `EbayListingsConsent`, five Base Set embed pages, affiliate disclosure, public reference JSON, `base-set-reference.ts`, shopping route and `llms.txt`. This review makes no changes to those files.

[images]: https://partnerhelp.ebay.com/helpcenter/s/article/What-Pictures-Images-Graphics-Can-I-Use?language=en_US
[agreement]: https://partnernetwork.ebay.com/page/network-agreement
[packs]: https://www.psacard.com/info/tcg-pack-guide/pokemon
[tools]: https://partnerhelp.ebay.com/helpcenter/s/article/All-about-EPN-Tools?language=en_US
[rate-pdf]: https://secureir.ebaystatic.com/cr/v/c1/EPN/Rate%20Card.pdf
[rate]: https://partnernetwork.ebay.com/our-program/rate-card
[trading]: https://partnernetwork.ebay.com/page/trading-cards
[disclosure]: https://partnernetwork.ebay.com/resources/affiliate-disclosure-faq
[merchant]: https://developers.google.com/search/docs/appearance/structured-data/merchant-listing
