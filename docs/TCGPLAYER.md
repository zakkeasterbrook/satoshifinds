# TCGplayer affiliate links (Impact)

TCGplayer is approved on Impact at 3.5%. The tracking base is the config constant `TCGPLAYER_AFFILIATE_BASE` in `src/lib/affiliates-core.mjs`:

```
https://partner.tcgplayer.com/yZYLab
```

Do not put a different vanity path in env vars. `NEXT_PUBLIC_TCGPLAYER_IMPACT_ID` is unused for link building. Turn the program off with `NEXT_PUBLIC_TCGPLAYER_AFFILIATE_APPROVED=false`.

## Deep-link format

```
https://partner.tcgplayer.com/yZYLab?u=<url-encoded tcgplayer.com URL>&subId1=<page-slug>&subId2=<position>
```

Use `buildTcgplayerLink(targetUrl, { slug, position })`. The helper:

- Rewrites `prices.pokemontcg.io/tcgplayer/<id>` and numeric ids to `https://www.tcgplayer.com/product/<id>` before setting `u=`. Impact does not keep the product when `u=` is the pokemontcg.io redirector.
- Falls back to a search URL (`https://www.tcgplayer.com/search/all/product?q=…`) when we do not have a product id.
- Sets `subId1` to the page slug and `subId2` to the placement (`hero`, `inline-2`, `sticky`, `footer`, …). Those values must match the GA4 `affiliate_click` params and, for eBay, `customid=<page-slug>-<position>`.

Every TCGplayer (and eBay) link uses `rel="sponsored nofollow noopener"` and opens in a new tab. The existing line “Paid link. We may earn a commission.” stays on the buy box, sticky bar, and footer.

## Frontmatter

On a price-guide post, optional keys under `ebayBuy`:

```yaml
ebayBuy:
  raw: "Umbreon VMAX 215/203"
  graded: "Umbreon VMAX 215/203 PSA"
  tcgplayerProductId: "227168"
  tcgplayerPrinting: "Alternate Art Secret"
  # or:
  # tcgplayerUrl: "https://www.tcgplayer.com/product/227168"
  # tcgplayerUrl also accepts https://prices.pokemontcg.io/tcgplayer/227168
```

Per-button overrides are allowed on `ebayBuy.buttons[]`. When neither a URL nor a product id is set, the button searches TCGplayer for that button’s eBay query (or `raw`).

## Click measurement

Every outbound eBay and TCGplayer link should carry `data-affiliate`, `data-affiliate-item`, `data-affiliate-position`, and `data-affiliate-slug`. A delegated listener in `GrowthAnalytics` sends the GA4 event `affiliate_click` with:

| Param | Values |
| --- | --- |
| `retailer` | `ebay` or `tcgplayer` |
| `page_path` | `window.location.pathname` |
| `item` | card name or search term |
| `button_position` | see the table in the pull request / below |
| `click_source` | `x`, `ig`, `fb`, `organic`, or `direct` (never named `source`) |

`click_source` is derived from `utm_source` on the first landing in the session (`twitter`/`x` → `x`, `instagram`/`ig` → `ig`, `facebook`/`fb` → `fb`; any other utm → `organic`; no utm + an external referrer → `organic`; otherwise `direct`) and stored in `sessionStorage` under `satoshifinds:click_source:v1`. Existing `collector_*` events are unchanged. The listener is a no-op when `gtag` is missing.

## QA in GA4

1. Open a guide with `?utm_source=x` (or `ig` / `fb`).
2. Click the TCGplayer button (exact-id labels name the printing, e.g. **Unlimited Charizard on TCGplayer**; search fallback stays **Buy on TCGplayer**) and **Buy on eBay**.
3. In GA4: Admin → DebugView (or add `?sf_analytics_test=1` which already turns on `debug_mode`), or Reports → Realtime. Look for event `affiliate_click` with the params above.
4. Confirm the clicked URL: eBay `customid` and TCGplayer `subId1`/`subId2` equal `<page-slug>-<position>` / the same slug and position.

Example tagged URLs on `/blog/umbreon-vmax-alt-art-215-203-value`:

- eBay hero: `https://www.ebay.com/sch/i.html?_nkw=Umbreon+VMAX+215%2F203&mkcid=1&mkrid=711-53200-19255-0&siteid=0&campid=5339268282&toolid=10001&mkevt=1&customid=umbreon-vmax-alt-art-215-203-value-hero`
- TCGplayer hero (search fallback): `https://partner.tcgplayer.com/yZYLab?u=https%3A%2F%2Fwww.tcgplayer.com%2Fsearch%2Fall%2Fproduct%3Fq%3DUmbreon%2BVMAX%2B215%252F203&subId1=umbreon-vmax-alt-art-215-203-value&subId2=hero`

## button_position values

| Placement | `button_position` | Link tag |
| --- | --- | --- |
| Top buy box, first button | `hero` | eBay `customid=<slug>-hero`; TCGplayer `subId2=hero` |
| Top buy box, additional buttons | `hero-2`, `hero-3`, … | same slug |
| After-table buy box | `after-table`, `after-table-2`, … | same |
| Grade-table “Shop this grade” | `grade-1`, `grade-2`, … | eBay and TCGplayer |
| Mobile sticky bar | `sticky` | both retailers |
| In-article `{{EBAY}}` (and other in-body affiliate links) | `inline-1`, `inline-2`, … | eBay `customid=<slug>-inline-N` |
| In-article `{{EBAY_SOLD}}` | `sold-comps`, `sold-comps-2`, … | eBay only |
| Footer storefront | `footer` | eBay `customid=<slug>-footer` (slug from the current path) |

## Exact product IDs

Run `node scripts/map-tcgplayer-ids.mjs` (and `--write` to apply) to look up a numeric TCGplayer product id for every buy box and card record. The mapper:

1. Identifies the pokemontcg.io card (`base1-4`, `swsh7-215`, …). Jungle is `base2`, Fossil is `base3`, Team Rocket is `base5`. List/search on api.pokemontcg.io often returns 500; the card-by-id endpoint and GitHub’s [PokemonTCG/pokemon-tcg-data](https://github.com/PokemonTCG/pokemon-tcg-data) dump are used for ids only (that dump does not include product ids, and this repo has no local product-id cache).
2. Resolves `https://prices.pokemontcg.io/tcgplayer/<pokemontcg-id>`. The first `Location` hop is `tcgplayer.com/product/<id>` — the `<id>` on the prices URL itself is often the pokemontcg slug (`base1-4`), not the numeric product id, so the helper must not treat that slug as a TCGplayer product.
3. Verifies name, set and number against the public TCGplayer catalog dump at tcgcsv.com (the product HTML is a JavaScript shell and is not used for matching).

An id is written only when that match is clear. 1st Edition, Shadowless, error, exclusive, sealed, Japanese, promo and non-Pokémon cards stay on the search fallback. The Base Set ids are the primary “Base Set” catalog group (unlimited / shadowed). The first-edition museum and shopping directory keep eBay/TCGplayer *search* links, because 1st Edition and Shadowless are separate TCGplayer products. A 1st Edition or Shadowless page must never receive an Unlimited `tcgplayerProductId`; `tcgplayerExactIdAllowed` drops the id and the button falls back to search.

The report is `docs/TCGPLAYER-ID-MAP.md`. Article ids go on `ebayBuy.tcgplayerProductId` with `ebayBuy.tcgplayerPrinting` filled from the TCGplayer catalog product name, group, or variant. Card-record ids and printings go on `data/base-set/cards.json`, the Wizards set rosters under `data/checklists/sets/`, and clearly unlimited English Pikachu TCG set records in `src/data/pikachu/cards.json`. Buy boxes call `tcgplayerDestination` and `tcgplayerButtonLabel`, so a stored id becomes a product link whose label names the printing (e.g. “Unlimited Charizard on TCGplayer”). Search fallback stays “Buy on TCGplayer”. Card-record pages on this branch do not yet render TCGplayer buttons; `ChecklistCard.tcgplayerProductId` and `tcgplayerPrinting` are passed through for the sitewide buy-box work.

