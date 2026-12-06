# Buy on eBay boxes (Content frontmatter)

**Every blog article now shows static Buy on eBay boxes by default** (no API keys needed). Set `ebayBuy: false` in frontmatter to opt a post out.

Links are eBay searches (`https://www.ebay.com/sch/i.html?_nkw=…`) wrapped with the site's eBay Partner Network helper (campaign ID `5339268282` when `NEXT_PUBLIC_EBAY_CAMPAIGN_ID` is set). Every link uses `rel="sponsored nofollow noopener"`, opens in a new tab, and sits next to the line “Paid link. We may earn a commission.” Write tight, exact-card queries. Do not invent prices or comps in the article; these buttons only search listings.

## Where the boxes go

1. A compact **Shop this card on eBay** strip under the byline (desktop; phones get the sticky bar instead).
2. A box **after the intro**: the first `##` heading or the end of paragraph 2, whichever comes first.
3. A box **mid-article**: right after the main price table when it sits in the middle, otherwise before the `##` heading nearest the halfway point.
4. A box **at the end**, listing every item plus a “Shop Satoshi’s eBay picks” storefront link (`customid=blog-<slug>-storefront`).
5. A sticky **Shop this card** bar on phones (under 768px), using the first item.

Each item row has the item photo (`ebayItems[].image`, else the article hero), a **Buy on eBay** button (active listings, `customid=blog-<slug>-active`) and a **Check price on eBay** button (sold listings with `LH_Sold=1&LH_Complete=1`, `customid=blog-<slug>-sold`). In the article copy, a live `{{EBAY:...}}` link without a sold link on the same line also gets a small **Check price on eBay** link after it.

## Where the items come from

1. The article's live `{{EBAY:...}}` tokens (and `ebayBuy.buttons`, described below).
2. Optional `ebayItems` frontmatter:

```yaml
ebayItems:
  - label: "Elite Trainer Box"
    query: "Pokemon Prismatic Evolutions Elite Trainer Box sealed"
    image: "/images/blog/prismatic-evolutions-sealed-price-guide/etb.jpg"   # optional, local file
  - label: "Booster Bundle"
    query: "Pokemon Prismatic Evolutions Booster Bundle sealed"
```

3. The article title, as a last resort (the part before the colon, without “price guide”-style endings). Add `ebayItems` to any post where the title makes a poor search.

At most 6 items are shown. Clicks are measured (consent permitting) as `affiliate_click` with `placement` (for example `buybox-intro-buy`, `buybox-end-sold`, `sticky-buy`, `inline-sold`) and `slug`.

## Buttons come from `{{EBAY:...}}` tokens

Articles already use this Markdown form for live listings (sold comparisons use `{{EBAY_SOLD:...}}` and do not become buy buttons):

```markdown
[Current PSA 10 listings]({{EBAY:Umbreon VMAX 215/203 Evolving Skies PSA 10}})
- Elite Trainer Box: [live listings]({{EBAY:Pokemon Prismatic Evolutions Elite Trainer Box sealed}})
```

The buy boxes turn each unique live token into a large button, using that link's label. If the label is a generic phrase like “live listings”, the list-item name (for example “Elite Trainer Box”) is used instead. `{{EBAY_SOLD:...}}` links stay in the article as text links.

Frontmatter can override or supplement those tokens (see below). It does not have to relist queries the article already contains.

## Extras when `ebayBuy` is set

- A **Shop this grade** link on each row of a price-by-grade table (a Markdown table whose first column is `Grade`, and whose other headers look like prices rather than eBay item numbers or population counts).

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
| `raw` | No | Fallback search used only if the article has no live `{{EBAY:...}}` tokens and no `buttons` list. Also used for “raw” rows in Shop this grade tables. |
| `graded` | No | Fallback “Shop graded copies” button when there are no tokens or `buttons`. Also the default base for “Shop this grade”. |
| `grades` | No | Map a table grade label to a full search query. Use this when the default would be too loose (Black Label, a different grader, a specific print). Keys should match the grade cell text, ignoring bold markdown and extra spaces. |
| `buttons` | No | A list of `{ label, query }` buttons. These appear first and override the label of a matching article token. New queries are added (supplemented) unless `replace` is true. |
| `replace` | No | When `true`, only `buttons` are shown; article tokens are ignored. |
| `off` or `ebayBuy: false` | No | Forces the feature off even if the article has tokens. |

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


## Buy on TCGplayer

The same box also shows a **Buy on TCGplayer** button beside each **Buy on eBay** button. Links go through the Impact vanity base documented in [TCGPLAYER.md](./TCGPLAYER.md). Optional `ebayBuy.tcgplayerUrl` or `ebayBuy.tcgplayerProductId` (or the same keys on `buttons[]`) map to an exact product page; otherwise the button searches TCGplayer for the card name / eBay query.

eBay Partner Network `customid` is now `<page-slug>-<position>` (for example `umbreon-vmax-alt-art-215-203-value-hero`), not `blog-<slug>-active`. The slug and position are the same values sent on the GA4 `affiliate_click` event and on TCGplayer `subId1` / `subId2`. See the placement table in `docs/TCGPLAYER.md` and the pull request body.
