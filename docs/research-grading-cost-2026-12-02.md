# Research record: Is grading a Pokémon card worth it?

Checked December 2, 2026, America/New_York. Article: `content/blog/is-grading-pokemon-cards-worth-it.md`.

## Scope and editorial purpose

A decision worksheet for a collector who already owns a card or is comparing a raw purchase with an existing slab. It complements the company's fee comparison and population-report guide rather than repeating their tables. Its financial comparison is the incremental choice to submit versus an alternative; historical acquisition cost is kept separate from the raw-sale opportunity cost. It gives no investment recommendation, guaranteed grade, estimated probability, observed market price or earnings claim.

The article has approximately 1,860 body words under a simple word-token count that includes link text and URL tokens. Most prose is original arithmetic, decision structure and recommendations. No verbatim source quotations were used beyond short service names and standard labels; prose derived from each individual source is kept below its 200-word retrieval limit.

## Primary sources opened this run

| Source | URL | Retrieval reference | Claims used / limits |
| --- | --- | --- | --- |
| PSA Submission Services Terms and Conditions, sections 2, 3, 16 | https://www.psacard.com/termsandconditions/ | `turn191687723view0`, `turn944950570view1` | Service level determines Maximum Insured Value (also referred to as Declared Value on some forms); select above estimated post-grading FMV; fees can be adjusted if the selected level is insufficient; turnaround estimates are not guarantees. No actual service price or time quoted. |
| PSA Coverage | https://www.psacard.com/info/coverage | `turn944950570view0` | Inbound packages are not insured by PSA; third-party inbound coverage is available; coverage after confirmed receipt and payout limits have conditions. Article does not claim carrier delivery alone starts PSA responsibility or that an MIV is an appraisal. |
| PSA Postage Rates | https://www.psacard.com/info/postage | `turn359807906view3` | Return-postage tables depend on item count and coverage. Article deliberately does not reproduce dollar prices or assume the old page's listed rates control a future order. |
| PSA Grading Standards | https://www.psacard.com/gradingstandards | `turn944950570view2`, `turn359807906view2` | Different no-grade outcomes receive different fee treatment on the standards page. N4 questionable authenticity carries a fee; N6 minimum-size rejection differs from a discretionary Authentic encapsulation. No claim that all no-grades are refundable; directs reader to exact outcome/current terms. |
| PSA, Market Report: Population Perspective | https://www.psacard.com/articles/articleview/3631/market-report-population-perspective | `turn944950570view3` | Selective submissions and omission of many lower-quality specimens make census grade shares unsuitable as individual-card submission odds. This is methodological/historical context, not live population data. |
| PSA Shipping Guide | https://www.psacard.com/info/shipguide | `turn111406382view0` | Clear penny sleeves, semi-rigid holders, submission-order sequence. Full packing procedure and destination not reproduced; current instructions govern. |
| PSA packaging video | https://www.youtube.com/watch?v=WlnN7kmxJtk | `turn111406382view1`; official embedded-thumbnail link confirmed by `turn640062779view0` | YouTube page title: “SUBMISSIONS 101: How to package your cards for shipment to PSA.” PSA Shipping Guide link 23 targets `https://img.youtube.com/vi_webp/WlnN7kmxJtk/maxresdefault.webp?fm=webp&q=80`, establishing the official page embeds this video. Thumbnail retrieval itself failed; no image downloaded. Root should verify oEmbed and add video ledger entry before build. Caption makes no claim beyond the video’s packaging purpose. |

## Deliberate omissions and source conflicts

- No actual grading fees or turnaround-day counts. Current PSA service pages surfaced differing availability/turnaround snapshots, while the existing comparison article already owns the dated schedule. The worksheet has stable definitions and links the current quote process.
- PSA's standards page specifically describes exceptions to grading charges for selected no-grade outcomes. Its submission terms broadly state fees remain due regardless of outcome, subject to stated provisions. The article avoids promising a refund and tells readers to check the exact outcome and terms.
- PSA coverage descriptions use confirmed receipt; the submission terms distinguish this from a carrier's delivered scan. The article does not promise automatic coverage at the delivery timestamp.
- No inferred grade from photographs, no grade probability derived from the population report, no assumed gem-rate conversion, no statistical “expected value” with unsupported probabilities.
- No universal marketplace fee schedule. Ten percent of item price is an explicitly hypothetical simplification; readers must supply their venue's fee base and charges.
- No inference that an eBay search result is the correct printing, a completed transaction, an authenticated item or a recommended purchase. Links are an exercise with instructions to filter variants and compare physical details.
- No competing grader claims were added, so no new CGC or TAG research was required.

## Arithmetic verification

All figures are hypothetical, as stated before the worksheet and beside its tables. Calculations were checked with Python `decimal.Decimal`, with break-even amounts rounded **up** to the next cent.

Raw alternative:

- Gross sale: $100.
- Hypothetical fee: 10% of item price = $10.
- Seller delivery: $5.
- Net: $85.

Submission:

- Grading: $40.
- Outbound shipment plus selected coverage allocation: $10.
- Return shipment plus coverage allocation: $10.
- Packing: $5.
- Total: $65.
- No membership, intermediary, tax or other charges in this simplified exercise; reader adds those where applicable.

| Scenario | Sale | Fee | Delivery | Submission | Net | Net less $85 raw baseline |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Illustrative PSA 8 | $110 | $11 | $5 | $65 | $29 | -$56 |
| Illustrative PSA 9 | $160 | $16 | $5 | $65 | $74 | -$11 |
| Illustrative PSA 10 | $300 | $30 | $5 | $65 | $200 | +$115 |

Break-even: `(85 + 65 + 5) / 0.90 = 172.222222…`, rounded up = **$172.23**.

With hypothetical additional $30 submission adjustment: `(85 + 95 + 5) / 0.90 = 205.555555…`, rounded up = **$205.56**.

Selected scenario rows are explicitly non-exhaustive and do not have assigned probabilities. Both alternatives exclude income-tax treatment and time value. Item price versus delivery and fee-base scope is explicit.

## Publishing integration

- Date `2026-12-02`; author `Satoshi`; category `pokemon`.
- Search title and description, original share-stat metadata supplied.
- Hero path: `/images/blog/grading-cost/grading-decision.png`.
- Inline assets: `/images/blog/grading-cost/true-cost.svg`, `/images/blog/grading-cost/break-even.svg`.
- Root owns asset generation, alt/credit ledger integration and video ledger verification.
- Useful existing routes linked: buying-cost calculator, population tool, population article, storage guide, grading-company comparison.
- Planned sibling routes linked: eBay sold-comparables and PSA slab-verification guides. Both must exist before content checks.
- Two eBay affiliate placeholders form the same-issue raw versus PSA 9 search exercise. No hand-written tracking code or disclosure.
- No external posts, messages, submissions or purchases made.

## Integration verification

The original hero and two inline diagrams are complete and registered in the image-rights ledger. The official video was verified through YouTube oEmbed and registered in `data/videos.json`. The full production build, 91 content/tool tests, image-rights checks and 407 rendered SEO-page checks passed before publication. The complete article set received a separate factual and arithmetic review.
