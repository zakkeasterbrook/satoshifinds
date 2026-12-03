# Growth operations

Updated December 2, 2026. This is the operating procedure for turning useful research into measured affiliate revenue. It records configuration and evidence, not revenue forecasts or merchant approval claims.

## Starting position

A read-only check of public production pages on December 2 found tracked, sponsored eBay links. Sampled BCW, Ultra PRO, Amazon and Buyee links were plain retailer links; no email subscription action form was observed. These observations establish rendered behavior only. They do not establish merchant approval, attribution, commissions, payouts or the status of an unsampled program. No private environment values were inspected.

The release adds buying guides, purchase-cost and population tools, archive downloads, distinct active/sold searches and static eBay placement labels. Treat these as pending until the deployed pages pass the release checks below.

## Priority sequence and revenue loop

1. **Release the verified paths already supported by the site.** Connect relevant research to `/buying-guides`, the appropriate tool, and an exact product or card search. Keep available listings separate from sold comparisons. Preserve visible affiliate disclosures and useful sources beside recommendations.
2. **Measure the existing eBay channel.** After deployment, use EPN’s [Performance by Custom ID report](https://partnerhelp.ebay.com/helpcenter/s/article/Performance-by-Custom-ID-Report?language=en_US). Record date range, placement, clicks, transactions, earnings and earnings per click. Keep reported earnings, later adjustments and actual payouts distinct. A site click is not a sale, and a tracked URL is not proof of credited revenue.
3. **Improve one decision path at a time.** Review a consistent weekly window and a longer comparison window. Keep the raw counts. If a guide gets visits but few outbound clicks, inspect fit, usefulness and link placement. If EPN reports clicks without earnings, inspect destination relevance and the transaction report before changing the content. A small sample does not establish a conversion trend. Record each change and its release date; compare subsequent results without claiming causation from an uncontrolled comparison.
4. **Publish the next useful answer.** Prioritize recurring reader questions, corrections and gaps in existing guide coverage. Link research to a relevant buying decision only where it helps the reader. Product specifications, dated transactions and original archive evidence should support the recommendation.
5. **Add channels only when operational.** Enable another merchant only after its actual approval and issued tracking details are available. Enable a newsletter only with an existing working provider form. Review actual incremental earnings and operating costs before adding paid services or campaigns.

Static `customid` labels identify editorial placements, never visitors. Current examples are `buying-guides-active`, `buying-guides-sold`, `blog-<slug>-active`, `blog-<slug>-sold` and `record-<editorial-query>-active|sold`. Keep labels stable across ordinary copy edits so reports remain comparable. EPN documents this use in [tracking parameters](https://partnernetwork.ebay.com/solutions/optimizing-using-tracking-parameters). The labels work independently of Vercel custom events.

## Social entry points

Use `https://www.satoshifinds.org/start/instagram` in the Satoshi Finds Instagram profile and `https://www.satoshifinds.org/start/x` in its X profile. Both render the same fast research hub as `/start`; they do not redirect. A post about one particular guide should link directly to that guide wherever the network supports a clickable post link. Update profile links only through authenticated access to the brand account, not by assuming that a publishing connection also permits profile edits.

These channel paths allow existing page analytics to count visits to distinct entry URLs without retaining query parameters or enabling paid custom events. They are placement labels, not proof of a visitor's identity, original network, or conversion: a copied link can be opened from anywhere. Compare page visits with the separate affiliate reports; do not treat a pageview or outbound click as revenue. Query and fragment redaction, Do Not Track handling, and the optional-event flag remain unchanged.

Only `/start` belongs in the sitemap. `/start/instagram` and `/start/x` are `noindex, follow` and canonicalize to `/start`. Keep the three routes on the same shared component so the linked research and public brand profiles stay consistent. No contact list, invitations, or personal profile linking is part of this flow.

## Configuration rules

Use the variable names in `.env.local.example`; keep account values in the deployment settings and rebuild after changes. Never commit private credentials. `NEXT_PUBLIC_*` values are public configuration.

| Channel | Existing variables | Enable only when |
| --- | --- | --- |
| eBay | `NEXT_PUBLIC_EBAY_CAMPAIGN_ID`; optional `NEXT_PUBLIC_EBAY_AFFILIATE_APPROVED` | The existing campaign is valid for the account. The code’s default eligibility is not evidence of account approval. |
| BCW | `NEXT_PUBLIC_BCW_AFFILIATE_ID`, `NEXT_PUBLIC_BCW_SHAREASALE_MERCHANT_ID`; optional `NEXT_PUBLIC_BCW_SHAREASALE_BANNER_ID` | The merchant has approved the account and supplied the correct tracking details. |
| Ultra PRO | `NEXT_PUBLIC_ULTRAPRO_AFFILIATE_ID` | The approved referral details contain a valid `rfsn` value. |
| TCGplayer | `NEXT_PUBLIC_TCGPLAYER_IMPACT_ID` | The account has its actual approved Impact tracking details. Preserve the existing site-verification metadata. |
| Buyee | `NEXT_PUBLIC_BUYEE_INDOLEADS_ID` | The account has actual approved program tracking details. |
| Amazon | `NEXT_PUBLIC_AMAZON_ASSOCIATES_TAG` | The actual approved Associates account and destination are appropriate. |

Non-eBay programs also require `NEXT_PUBLIC_AFFILIATE_APPROVED` to list the program key, or their documented `NEXT_PUBLIC_<PROGRAM>_AFFILIATE_APPROVED=true` override. An explicit false override disables a program. Missing or unapproved configuration must continue to produce plain destinations. Validate the rendered links and merchant dashboard after configuration; do not infer approval from an environment flag.

### Newsletter

Set `NEXT_PUBLIC_EMAIL_PROVIDER` only for the provider actually used: `buttondown` with `NEXT_PUBLIC_BUTTONDOWN_USERNAME`, `kit` with `NEXT_PUBLIC_KIT_FORM_ID`, `mailchimp` with the provider-issued `NEXT_PUBLIC_MAILCHIMP_ACTION`, or `custom` with its real `NEXT_PUBLIC_EMAIL_ACTION`, `NEXT_PUBLIC_EMAIL_FIELD` and `NEXT_PUBLIC_EMAIL_METHOD`. Use the provider’s required action and method. Do not invent an account or publish a placeholder endpoint.

Verify the form reaches provider validation and confirmation using an authorized test address; count confirmed subscribers in the provider dashboard. The site’s submission event measures an attempt, not confirmation. Until a working form is configured, retain the X and RSS links.

### Optional site events

Leave `NEXT_PUBLIC_GROWTH_EVENTS_ENABLED=false` unless the existing Vercel account has custom-event entitlement. [Vercel documents custom events for Pro and Enterprise](https://vercel.com/docs/analytics/custom-events); [current property limits](https://vercel.com/docs/analytics/limits-and-pricing) allow two properties on ordinary Pro. Do not purchase or upgrade a plan merely to activate the flag.

Product shopping clicks use fixed event names and exactly two properties: `product_id` and `placement`. These are the canonical catalog identifier and a static editorial placement label, taken from the link's `data-product-id` and `data-placement` attributes. The event URL supplies the page path after query and fragment redaction. Aliases such as `battle-academy` resolve to the same canonical `battle-academy-2024` identifier on photos and merchant buttons.

| Fixed event name | Link action |
| --- | --- |
| `Collector shop_ebay_photo` | The product photograph and its exact eBay destination |
| `Collector shop_ebay_photo_credit` | The photograph's credit link to the same exact destination |
| `Collector shop_ebay_search` | Compare or search other eBay listings for that product |
| `Collector shop_amazon_product` | An exact Amazon product page |
| `Collector shop_amazon_search` | An Amazon product search |

For new product buttons, use `data-growth="product_photo"`, `"product_photo_credit"`, `"product_view"`, or `"product_search"` as appropriate, plus the two editorial attributes above. The tracker derives the merchant from the HTTPS destination hostname and permits only the fixed merchant/action combinations in the table. Product IDs and placements must be lowercase slug labels; missing or invalid labels are not collected. Never populate these attributes from a visitor's text, search, email address or calculator inputs. Normal, keyboard-activated and middle-click navigation is measured without blocking the link.

Other event names remain `Collector <action>` for affiliate clicks, active/sold marketplace links, downloads, following, RSS and newsletter submissions. Their properties are `page` and, for sponsored links, `merchant`—two at most. Newsletter submission measures an attempt, not a confirmed subscriber. Product clicks measure interest, not a completed purchase or credited commission. Keep EPN's transaction and earnings reports as the source for revenue.

Article galleries provide an independently tracked comparison search with `product-gallery-<placement>-<product-id>-compare` as its EPN `customid`. Photographs and their credit links retain the exact approved product or listing destination and their existing `product-photo-<placement>-<product-id>` label. The comparison query comes from the shared curated shop catalog; it does not change the photo's source or imply that every search result is the same offer.

Both Web Analytics and Speed Insights remove URL queries/fragments and suppress events when the browser reports Do Not Track as `1`; the interaction handler also rechecks that preference before sending. Leave the feature flag off when entitlement is not confirmed. Recheck property limits, URL redaction and Do Not Track behavior after analytics changes.

## Data and editorial upkeep

`npm run prepare-content` runs `scripts/prepare-archive-data.mjs`, regenerating `public/data/pikachu-archive.csv` and `.json` from `src/data/pikachu/cards.json` and `details.json`. The JSON `sourceDigest` is SHA-256 over those raw files in that order. Preserve a downloaded snapshot and access date when citing it; the digest identifies the source bytes, not independent authentication of every record. P004 remains separately documented and excluded from the catalog export. Keep date labels, uncertainty, reverse classifications, notes and source URLs intact. Archive counts are not production or survival estimates.

Before publishing or resurfacing dated content, check official regional release pages, manufacturer specifications, retailer prices and the date of any population count. Distinguish hammer from premium-inclusive results and distinguish public sold results from undisclosed Best Offer prices. Preserve original publication dates; add an accurate `updated` date and visible correction when a material claim changes. Record evidence and unresolved limitations in the fact-check ledger; see [FACT-CHECK-2026-12-02.md](FACT-CHECK-2026-12-02.md). Never infer that a claim is false merely because a search did not find it.

## Release gates

Run from the repository root:

```sh
npm run test:tools
npm run test:content
npm run typecheck
npm run build
git diff --check
```

The build includes content preparation and validation, image-rights checks, share-card checks and record SEO tests. Regenerate affected share artwork when titles change; do not bypass a failed gate.

Review the preview on mobile and desktop: keyboard access, calculator example and copied output, date/source qualifications, downloads, and shopping destinations. Confirm the CSV/JSON count and digest match the source files, affiliate links have disclosure and sponsored metadata, and sold searches contain both `LH_Sold=1` and `LH_Complete=1`.

After deployment, repeat the public-link and download checks on the production domain, verify canonical metadata and share cards (`npm run share:verify`), and record the commit and deployment date. Verify optional events only when enabled and entitled. Preserve a known working deployment for rollback. Publishing a release does not authorize posting social drafts, sending newsletters, or spending money.
