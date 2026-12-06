# Pokémon set guides (`/sets`)

Index at `/sets` (newest first) and one page per English set at `/sets/<slug>`. This first shipment is the Scarlet & Violet retail expansions, including 151 and Prismatic Evolutions. To backfill a set, add a row to `data/sets/config.json` and run `npm run sets:build`.

## Data

`scripts/build-set-data.mjs` writes a committed snapshot under `src/data/sets/`. Production builds do not call pokemontcg.io. Sources, in order:

1. pokemontcg.io API (retried with backoff) for set metadata, card lists, and images. The GitHub `PokemonTCG/pokemon-tcg-data` dump is the fallback when the API fails.
2. tcgcsv.com (public daily TCGplayer catalog) for exact `tcgplayer.com/product/<id>` links, sealed products, and market prices.

Every price on the page names its source and date. Pages use ISR with a one-day revalidate. Official card scans are hotlinked from `images.pokemontcg.io` (or `images.scrydex.com` when pokemontcg.io serves a set there) and credited `Card image: © The Pokémon Company / Nintendo, via pokemontcg.io`.

If `docs/TCGPLAYER-ID-MAP.json` from the exact-ID map is present, those product IDs win for matching pokemontcg.io card ids.

## Buy buttons

Tracking uses page slug `set-<slug>` and positions `sealed-etb`, `sealed-box`, `chase-1` through `chase-3`, and `card-<number>`. eBay links get `customid=<page-slug>-<position>`; TCGplayer links get `subId1` / `subId2` with the same values. Clicks fire `affiliate_click` from the existing `data-affiliate` attributes. Disclosure: "Paid link. We may earn a commission."

Modern singles: TCGplayer primary (exact product when known, otherwise search), eBay secondary. Sealed: eBay primary (Shop templates in `src/lib/set-guide-links.mjs`), TCGplayer secondary, plus the storefront hedge link. eBay search URLs start at ladder step L1.
