# Amazon Associates (prepared, tag unverified)

**Do not merge this work until CEO confirms the Associates tag.** The tag is the config constant `AMAZON_TAG` in `src/lib/affiliates-core.mjs`:

```
satoshifinds-20
```

Use `buildAmazonLink(asin)` for product links. It builds:

```
https://www.amazon.com/dp/<ASIN>?tag=satoshifinds-20
```

The ASIN must match `^[A-Z0-9]{10}$` (normalized to uppercase). Invalid values throw in the helper and fail `npm run test:content` / the build when they appear in frontmatter.

Amazon stays **unapproved** for generic `{{AFFILIATE:AMAZON:...}}` placeholders until it is explicitly turned on (`NEXT_PUBLIC_AMAZON_AFFILIATE_APPROVED=true` or listed in `NEXT_PUBLIC_AFFILIATE_APPROVED`). The buy-box button does not use that flag; it only appears when a page opts in through frontmatter (below). `NEXT_PUBLIC_AMAZON_ASSOCIATES_TAG` is unused for `buildAmazonLink`. Set `NEXT_PUBLIC_AMAZON_AFFILIATE_APPROVED=false` to keep the placeholder path off.

## When the button shows

A **Buy on Amazon** button appears in the existing buy box (and the mobile sticky bar) **only** when all of these are true:

1. The page already has a buy box (`ebayBuy` and at least one button).
2. The featured product sets `ebayBuy.productType` to `sealed`, `book`, or `display`.
3. The featured product sets a valid `ebayBuy.amazonAsin`.

It never appears on single-card guides, grade-table “Shop this grade” rows, or any page without both keys. This pull request does not add those keys to any live article.

## Frontmatter

```yaml
ebayBuy:
  raw: "Prismatic Evolutions Elite Trainer Box"
  productType: sealed   # sealed | book | display only
  amazonAsin: B0XXXXXXX0
```

`amazonAsin` without a allowed `productType` fails the content check, as does a `productType` other than `sealed`, `book`, or `display`. A type with no ASIN is allowed; the Amazon button simply stays hidden.

## Disclosure and click measurement

Every rendered Amazon link uses `rel="sponsored nofollow noopener"` and `target="_blank"`. Wherever an Amazon link appears, show both lines:

- Paid link. We may earn a commission.
- As an Amazon Associate I earn from qualifying purchases.

The second line must match `AMAZON_ASSOCIATE_DISCLOSURE` exactly.

Amazon links carry the same `data-affiliate*` attributes as eBay and TCGplayer. `GrowthAnalytics` sends the GA4 event `affiliate_click` with:

| Param | Values |
| --- | --- |
| `retailer` | `amazon` (or `ebay` / `tcgplayer` on those buttons) |
| `page_path` | `window.location.pathname` |
| `item` | the ASIN, or the featured-product search term |
| `button_position` | `hero`, `after-table`, or `sticky` for the Amazon button |
| `click_source` | `x`, `ig`, `fb`, `organic`, or `direct` (never named `source`) |

Existing `collector_*` events are unchanged.

## QA

1. Confirm CEO has verified the tag `satoshifinds-20` before merging.
2. On a sealed, book, or display guide, add the frontmatter above and open the page.
3. The Amazon button should point at `https://www.amazon.com/dp/<ASIN>?tag=satoshifinds-20`.
4. Both disclosure lines should sit with the buy box and the mobile sticky bar.
5. Click the button (with `?utm_source=x` if checking `click_source`) and confirm `affiliate_click` in GA4 DebugView / Realtime with `retailer=amazon`.
