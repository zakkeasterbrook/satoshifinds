# Research ledger: eBay Pokémon sold comparisons

Checked December 2, 2026 (America/New_York). Article: `content/blog/how-to-value-pokemon-cards-ebay-sold-listings.md`.

## Scope and editorial decisions

This is an evergreen methods guide, not a market-price report. It complements the promo price guide and population article without reproducing their reported prices. All numerical prices in its calculations are explicitly hypothetical. No actual card price, grade probability, expected profit, live inventory count or present listing endorsement is claimed.

The paired affiliate query targets 1999 Pokémon Game Pikachu #58 Yellow Cheeks–Shadowless PSA 9. The fictional comp table explicitly does not price this card. Queries are leads and may include false matches; readers must inspect printing, labels and photographs. The active/sold placeholder pair is rendered through the existing affiliate system with automatic disclosure. No hardcoded campaign ID or disclosure paragraph was added.

## Primary sources actually opened

| Source | Supported claims and limits | Retrieval references |
| --- | --- | --- |
| [eBay Product Research help](https://www.ebay.com/help/selling/selling-tools/terapeak-research-and-SEO?id=4853) | Up to 3 years of sales; recent ordinary sold comparison 90 days; actual accepted Best Offer prices; underlying listings can be unavailable. It does not grant every anonymous shopper access. Paraphrases across the article kept under 200 words. | `turn382731658view0`; alternate same page `turn832107703search0` |
| [eBay research tools](https://www.ebay.com/sellercenter/growth/ebay-research-tools) | Product Research free for sellers; Research tab in Seller Hub. Do not confuse separate paid Sourcing Insights eligibility with Product Research. | `turn382731658view1` |
| [eBay October 2024 access guidance](https://www.ebay.com/sellercenter/resources/seller-updates/2024-october/tools) | Desktop Seller Hub access; mobile one active listing or previously listed and sold within 90 days. Page is explicitly a historical announcement, still published and checked now. Article directs account-specific access check rather than promises all new accounts can enter. | `turn838672137view1`, `turn849522324view3`, lines 281, 302–321 |
| [Advanced Search form](https://www.ebay.com/sch/ebayadvsearch) | Separate Completed items and Sold items filters actually present in rendered text. | `turn838672137view0` |
| [eBay Advanced Search instructions](https://www.ebay.com/help/buying/search-tips/advanced-search?id=4049) | Desktop Advanced next to search; mobile filtering after search. | `turn849522324view2`, `turn574282264view0` |
| [eBay Seller Hub report documentation](https://pages.ebay.com/sh/reports/help/uploadable-file-feeds/) | Sold/Unsold status for ended listings; relisting makes a new Item ID. Supports warning against equating a listing ID with a unique physical specimen. No unsupported claim of widespread fake sales or canceled-sales frequency. | `turn838672137view2`, `turn849522324view4`, lines 105–142 |
| [eBay card condition guidelines](https://pages.ebay.com/na/en-us/cardconditions/) | Raw-card descriptors do not equate to professional numeric grades. No resale forecast is inferred from raw condition. | `turn832107703view0`, `turn838672137view4`, lines 497–499 |
| [eBay Making a Best Offer](https://www.ebay.com/help/buying/buyers-best-offer/best-offer?id=4019) | Offer applies to item price; shipping and other seller terms remain. No fee rates, response deadlines or payment-policy summary included, avoiding unrelated temporally sensitive detail. | `turn832107703view1`, lines 84–85 |
| [Heritage buyer's-premium explanation](https://currency.ha.com/information/appraise-buyer-premium.s) | Hammer and buyer's premium distinct; actual premium from auction-specific terms. Example's 20% is hypothetical, not a Heritage rate. The source's legal/tax discussion is not reproduced. | `turn849522324view1` |
| [PSA Auction Prices Realized](https://www.psacard.com/auctionprices) | Sale records for PSA-graded items from marketplaces; used only as discovery route, no claim complete or infallible. | `turn849522324view0` |
| [PSA CardFacts Yellow Cheeks–Shadowless #58](https://www.psacard.com/cardfacts/non-sports-cards/1999-nintendo-pokemon-game/pikachu-yellow-cheeks-shadowless-58/605420) | Exact named variety and #58 identity used for the search example. Ignore current price/pop figures, which are not included in the article. | Opened `turn770046120view0`, lines 87–88 and 116; parent should open this URL before any citation in final chat |

## Arithmetic and inclusion record

Fictional scope: one precisely identified unqualified PSA 9 variety, USD, November 1–30, 2026. Prices do not value the real Pikachu query.

| Row | Item | Shipping | Subtotal | Decision |
| --- | ---: | ---: | ---: | --- |
| A | 92 | 8 | 100 | Include |
| B | 98 | 5 | 103 | Include |
| C | 100 | 0 | 100 | Include |
| D | 105 | 5 | 110 | Include |
| E | 110 | 0 | 110 | Include |
| F | 160 displayed, actual unknown | Unknown | Unknown | Exclude: ambiguous accepted offer |
| G | 65 | 5 | 70 | Exclude: different grade |
| H | 120 | 0 | 120 | Exclude: two-card bundle |

Item prices sorted `[92,98,100,105,110]`; median100. Subtotals sorted `[100,100,103,110,110]`; median103, min100, max110, n5. No IQR, confidence interval, standard error or precision claim. Equal-cost illustration100+10=110+0. Hypothetical auction premium100×1.2=120. None of these numbers comes from scraped sale data.

## Media for central integration

- Hero `/images/blog/sold-comparables/comp-workflow.png`: identify, filter, record, compare; original diagram.
- Inline `/images/blog/sold-comparables/search-vs-sale.svg`: active/current ask; completed/verify status; sold/verify identity and established amount.
- Inline `/images/blog/sold-comparables/normalize-costs.svg`: item plus recorded shipping compared separately from personal tax/import/conversion costs.
- Embedded official eBay video `OGdR3BuDNGI`, title **Product Research on Mobile**, official channel **ebay**. Search retrieval `turn832107703youtube8` identifies channel as verified, date March 8, 2024. Opened YouTube watch page `turn838672137view3` returned only a shell; root must verify oEmbed using repository pipeline before publication. Caption dates the video and says the current interface may differ. No substantive unsupported video claims used. No suitable existing ledger video fitted this topic.

## Original reasoning versus source facts

The worksheet fields, preservation of exclusions, sample construction, price-basis comparisons, median demonstration and distinction between record-count and specimen-count are original editorial recommendations and arithmetic. They are not claims that eBay certifies a complete market. A repeat listing could have multiple explanations, and the guide explicitly declines to infer misconduct.

No signed-in eBay account was accessed. No live sale-price extraction was completed. Payment settlement, cancellations and returns for specific transactions were not independently verified. No external message or social post was sent.

All source-derived paraphrases are short; no prose quotation exceeds the applicable 25-word allowance. Repeated equivalent eBay help URLs were treated as the same source for the 200-word derivation allowance.

## Integration verification

The original hero and two inline diagrams are complete and registered in the image-rights ledger. The official video was verified through YouTube oEmbed and registered in `data/videos.json`. The full production build, 91 content/tool tests, image-rights checks and 407 rendered SEO-page checks passed before publication. The complete article set received a separate factual and arithmetic review.
