# Buy on eBay boxes (Content frontmatter)

Price-guide and card articles can show eBay search links without any API keys. The feature is **off** unless the post sets `ebayBuy` in its frontmatter. Posts without that key are unchanged, including any existing `EbayListings` embeds.

Links are eBay searches (`https://www.ebay.com/sch/i.html?_nkw=…`) wrapped with the site's eBay Partner Network helper (campaign ID `5339268282` when `NEXT_PUBLIC_EBAY_CAMPAIGN_ID` is set). Every link uses `rel="sponsored nofollow noopener"` and opens in a new tab. Write tight, exact-card queries. Do not invent prices or comps in the article; these buttons only search live listings.

## What appears when `ebayBuy` is set

1. A **Buy on eBay** box immediately after the Short version / TL;DR opening (or after the first section, if the post has no Short version heading). It sits above the hero image so it can show on the first screen of a 390px phone.
   - A large primary button for the exact card, using `raw`.
   - A second button for graded copies when `graded` is set.
   - The line “Paid link. We may earn a commission.” beside the buttons.
2. A **Shop this grade** link on each row of a price-by-grade table (a Markdown table whose first column is `Grade`, and whose other headers look like prices rather than eBay item numbers or population counts).
3. A **Shop on eBay** bar, **mobile only** (viewports under 768px), using the `raw` query. The page reserves space for it (`safe-area-inset` included) so it does not cover the article or the footer.

## Frontmatter

```yaml
ebayBuy:
  raw: "Umbreon VMAX 215/203"
  graded: "Umbreon VMAX 215/203 PSA"
  grades:
    "BGS 10 Black Label": "Umbreon VMAX 215/203 BGS 10 Black Label"
```

| Key | Required | Meaning |
| --- | --- | --- |
| `raw` | Yes, when `ebayBuy` is present | Exact-card search for ungraded / raw copies. Drives the primary button, the mobile bar, and “raw” table rows (labels that start with Raw or include “ungraded”). |
| `graded` | No | Search for graded copies. Drives the second button, and is the base for “Shop this grade” when a row is not in `grades`. Omit it on sealed-product guides that have no graded market. |
| `grades` | No | Map a table grade label to a full search query. Use this when the default would be too loose (Black Label, a different grader, a specific print). Keys should match the grade cell text, ignoring bold markdown and extra spaces. |

Do not add any other keys under `ebayBuy`. A typo fails `npm run check` / `npm run test:content` / the build.

## How “Shop this grade” builds a query

1. If `grades` has that label, use that query.
2. If the row is raw / ungraded, use `raw`.
3. Otherwise use `graded` (or `raw` if `graded` is omitted) plus the grade label. A trailing grader on `graded` is not repeated, and a different grader replaces it:
   - `graded: "Base Set Charizard 4/102 PSA"` + `PSA 9` → `Base Set Charizard 4/102 PSA 9`
   - `graded: "Umbreon VMAX 215/203 PSA"` + `CGC 10 (Gem Mint)` → `Umbreon VMAX 215/203 CGC 10`

Parenthetical notes on the grade label are dropped from the automatic query. Put the exact string you want in `grades` when you need those words kept.

Tables that are not price-by-grade ladders are left alone: sold-row lists (“eBay item numbers”), population counts (“PSA grade”), and product-by-product sealed tables.

## Examples already in the blog

- `content/blog/umbreon-vmax-alt-art-215-203-value.md` — `raw: "Umbreon VMAX 215/203"`, `graded: "Umbreon VMAX 215/203 PSA"`
- `content/blog/base-set-charizard-price-guide.md` — `raw: "Base Set Charizard 4/102"`, `graded: "Base Set Charizard 4/102 PSA"`
- `content/blog/prismatic-evolutions-sealed-price-guide.md` — `raw: "Prismatic Evolutions Elite Trainer Box"` only (sealed guide, no graded button)

To add this to another guide, copy one of those blocks, swap in tighter queries for that card or product, and, if the grade table needs it, add a `grades` map. Start the body with a **Short version.** (or **TL;DR.**) paragraph so the box lands right after it.
