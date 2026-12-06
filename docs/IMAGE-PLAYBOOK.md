# Image playbook (every agent, every post)

Goal: every image on satoshifinds.org is either **ours**, **licensed for commercial use with the licence on record**, or **used under the documented partner permission below**. The site is monetized, so "free to view" is not "free to use". When permission is unclear, the image is out.

Companion files: `data/image-rights.json` (the ledger), `/workspace/satoshi-company/image-audit/` (internal audit of older images, not in the public repo), `/workspace/satoshi-company/media-rights.md` (team policy), `/workspace/satoshi-company/image-permission-drafts.md` (drafted, unsent requests).

## The ladder: try each step in order, stop at the first that works

| Step | What | Result |
|---|---|---|
| 0 | Every post gets a hero and 2 to 4 inline images (owner's rule, Dec 2026). If no licensed photo fits, the answer is an original chart or diagram (step 2), not text-only. | `npm run check` warns about any live post without a hero, with fewer than 2 inline images, or without a video. |
| 1 | **Search the free sources** with `npm run images:find -- search "keyword" "keyword 2"`. Sources: Openverse (Flickr, Wikimedia and others) and Wikimedia Commons. Only CC0, Public Domain, CC BY and CC BY-SA come back. | A licensed photo, usually of a place, a store, a product on a shelf, a person collecting. Vintage cards are rarely there. |
| 2 | **Make an original**: a diagram (`scripts/make-diagrams.mjs`) or a chart from our own data (`data/charts/*.json` + `scripts/make-charts.mjs`). No card art, logos or copied images inside. | Fully ours, no licence issue, often better than a photo for "how to tell" posts. |
| 3 | **Partner product images**, only after the affiliate program has approved us and only as its terms allow (its own link/widget/creative, or an API it grants). Approved eBay catalog/tool photos use `data/product-photos.json` and the exact-destination rules below. Other programs need their own recorded permission before use. Never re-host a retailer's catalogue photos "because we have an affiliate link". | Product shots for buyer's guides. |
| 4 | **Permission request** (draft only). Add a draft to `image-permission-drafts.md`, tell the owner, and wait. Nothing is sent without his say-so. Publish only after written permission is saved with the ledger entry (`kind: "permission"` is not yet supported: ask the owner first, then extend the checker). | A seller or auction photo, with written permission. |
| 5 | Use original charts/diagrams for now, and note the wanted photo in `content/blog-planning/IMAGE-REQUESTS.md`. | |

## Approved eBay product photographs

The official EPN help article [What Pictures, Images & Graphics Can I Use?](https://partnerhelp.ebay.com/helpcenter/s/article/What-Pictures-Images-Graphics-Can-I-Use?language=en_US), published June 20, 2023 and reviewed December 2, 2026, permits partners to “use our product catalog images and text freely.” It also permits images supplied through eBay feeds/tools when linked directly to their associated listing and left unmodified. This is a specific partner permission; it does not grant blanket permission to copy seller photographs from ordinary listing pages.

Two source types are supported:

- **`ebay-catalog`:** verify the exact product, edition, quantity and relevant variant on its catalog page. Record the observed **Stock photo** label and the image supplied there. The photo must link to that same canonical `https://www.ebay.com/p/<epid>` page.
- **`ebay-tool-listing`:** obtain the image and listing destination together from an authorized EPN tool or feed. Record the returned pair and tool provenance. The photo must link directly to that exact canonical `https://www.ebay.com/itm/<listingId>` page. Finding an image on a seller's page does not qualify as tool provenance.

These records belong in **`data/product-photos.json`**, separate from the editorial image ledger. Its top-level `permission` records the official source, source publication date, review date, program, permission basis and review method. Each photo needs:

| Fields | Required evidence |
|---|---|
| `id`, `aliases` | A canonical product ID and any other catalog IDs for the same product. An identifier cannot belong to two records. |
| `name`, `brand`, `model`, `variant`, `quantity` | The pictured product and its material distinctions. `name` is optional; the other identity fields are required. Quantity may be null if unknown rather than invented. |
| `src`, `width`, `height`, `alt`, `caption` | The original HTTPS `i.ebayimg.com` JPEG, PNG or WebP URL, measured dimensions and accurate visible description. Tool thumbnails may use `/thumbs/images/`; catalog images normally use `/images/`. |
| `destinationUrl`, `sourceUrl`, `verificationDate` | Canonical matching eBay product/listing pages and the date checked. Tracking parameters are added by the central affiliate helper, not stored in these URLs. |
| Catalog: `epid`, `stockPhotoEvidence` | The numeric EPID, with evidence fields `label` recording “Stock photo” (include an English translation for a localized label), matching `sourceUrl` and `identity` describing the image/model check. |
| Tool: `listingId`, `toolEvidence` | The numeric listing ID and evidence fields `tool`, official tool/feed `sourceUrl`, `observedAt`, `listingId`, `imageUrl`, and `destinationUrl`. The last three must match the displayed record exactly. |

An observed SHA-256 digest and byte count may also be recorded. Preserve the original image URL and content. Do not crop, annotate, stretch, apply effects or upscale a small tool thumbnail. `ProductPhoto` uses proportional `contain` display capped at the image's supplied dimensions, without image optimization or an advertising script.

`ProductPhoto` always pairs the approved image with its own tracked eBay destination and a visible **View this product on eBay** label. Amazon or other retailer buttons remain separate choices. A catalog image does not establish the stock, price or exact variant of every seller's offer; retain any relevant variant note in the caption. Do not reuse these photos as editorial heroes, social artwork or illustrations of unrelated products.

When a tool's associated offer is a multipack or case, disclose that quantity in both the caption and an optional `destinationLabel` (for example, **View case of 6 on eBay**). A photograph of one package must not imply that its linked offer sells one package. Keep comparison searches available for readers choosing a different quantity.

The gift and shopping cards resolve photos by canonical ID or alias. For a compact gallery beside an article recommendation, use:

```product-gallery
ids: bcw-sleeves, ultra-pro-penny, ultra-pro-toploaders
title: Compare the products
```

Use one tile per named product in the relevant recommendation group. Broad category searches, collectible comparisons and services do not receive a pretend exact-product photo. An incomplete or unapproved registry entry renders no photo.

`npm run products:check` validates this registry and article gallery IDs. `npm run images:check` runs both the unchanged editorial-image gate and the product-photo gate; `npm run check` includes both. Partner images are allowed only through this checked registry and renderer. Remote images embedded directly in ordinary Markdown remain prohibited. Product images make ordinary browser requests to eBay's image host; the privacy page distinguishes those requests from the separately consent-loaded EPN advertisement panels.

## Credited auction-house sale photos (CEO case-by-case rule, 2026-12-05)
This is a narrow exception to the NEVER list below, set by the CEO under the owner's delegation (ledger field `basis` must be exactly `CEO case-by-case 2026-12-05`). Policy of record: `/workspace/satoshi-company/media-rights.md` section 7. See kind `auction-credited` under The ledger below for the entry format.

- Embedding an auction house's own X post (```x-post fence, rendered by X, never rehosted) is fine anywhere.
- A credited auction-house sale photo may be committed only if it shows the exact copy discussed, we hold no owned or licensed photo of it, the caption reads "Photo: <House>" and links to the lot page, and it is logged in `data/image-rights.json` and the media rights log. At most 1 to 2 per article, never decorative, removed immediately on request.
- Never eBay listing photos, PSA/CGC cert scans or publisher scans.
- Enforceable in the build as ledger kind `auction-credited`. Third-party entries sourced from Goldin, Heritage or another auction house are still rejected; use `auction-credited` instead. At most two such photos per post.

## NEVER, whatever the pressure
- Bulbapedia / Bulbagarden Archives (CC BY-NC-SA: non-commercial, and the files are mostly non-free card art).
- Unapproved copies from eBay listings, auction houses (Goldin, Heritage, Fanatics Collect), PSA/CGC/BGS cert and registry pages, PriceCharting, TCGplayer or retailer catalogue photos, TCDB, forum posts (Elite Fourum, Reddit, Discord), Google Images, Pinterest. The documented EPN catalog/tool route above is the only eBay product-photo exception.
- NC or ND Creative Commons, "free for personal use", "no copyright intended", watermarked stock, AI images presented as photos of real cards.
- Remote editorial images. Editorial images are downloaded, reviewed and stored under `public/images/blog/<post-slug>/`. Original eBay-hosted partner images are allowed only through the separate approved product-photo registry above.
- Screenshots of other sites, even "for commentary", unless the owner approves in writing.

## Card artwork is a separate question from the photo licence
A CC licence covers the **photograph**, never the artwork on a card or pack in it. Pokémon art is © Nintendo / Creatures / GAME FREAK / The Pokémon Company. In the general editorial-photo pipeline, we show it only incidentally or as small cropped editorial comparison, never as a hero, wallpaper or product-selling image. Every ledger entry for a photo that includes card/pack art carries a `subject_note` saying so. Approved EPN product photographs follow the separate partner permission and matching-offer restrictions above; they are not general-purpose licensed artwork. Ledger kind `official-card-image` is the exception for official pokemontcg.io scans used only to identify the card discussed, never as a hero. Ledger kind `official-product-render` is the exception for unmodified official The Pokémon Company sealed-product images, allowed as the hero only on that exact product's page. When in doubt, use an original diagram instead of a card image.

## Per-post routine (copy into the PR description)
1. List the images the post would benefit from (max 3 to 5).
2. For each: run the ladder above. Record what you tried.
3. Third-party photo:
   ```
   npm run images:find -- search "pokemon cards shop" "japanese card vending machine"   # stages candidates in .image-staging/ (git-ignored)
   # open the staged files and look at them; read the licence on the source page yourself
   npm run images:find -- verify .image-staging/candidates.json <id-prefix>             # re-checks the licence on the source page; unclear = FAIL
   npm run images:find -- promote <candidate-id> <post-slug> --caption "What it shows. Photo by X, CC BY 2.0, via <url>."
   ```
   `promote` copies the file to `public/images/blog/<slug>/` and writes the ledger entry (source URL, author, licence, licence URL, date checked, sha256). Add `alt` text to the ledger entry.
4. Original chart/diagram: edit or add `data/charts/<name>.json` (bar or line; every number must already be in the post with its source) or add a diagram in `scripts/make-diagrams.mjs`; run `npm run images:charts`. The ledger entry is written automatically.
5. Resize before promoting (about 1400 px on the long side, JPEG, metadata stripped). Record it in the ledger `changes` field and end the caption with "Resized."
6. Hero: set `heroImage` (JPEG or PNG, never SVG: social cards cannot show it) and `heroAlt`. The page prints the ledger caption under the hero too. For an original chart hero, set `"png": true` in its `data/charts/*.json` spec (diagrams: `png: true` in `make-diagrams.mjs`) and use the `.png`. A photo whose subject is card or pack art is never the hero.
7. Reuse is fine: any ledgered image may appear in other posts; the credit travels with it.
8. Embed in the post with plain Markdown: `![alt text](/images/blog/<slug>/<file>)`. The site renders the ledger's caption/credit under the image automatically, so the attribution cannot be forgotten. The build fails if a post embeds an image that is not in the ledger.
9. Videos and X posts are not images: see "Photos, charts, videos and X posts" in `docs/NEWS-ARTICLES.md` (```youtube / ```x-post blocks, `node scripts/verify-videos.mjs`).
10. `npm run check` (includes `images:check`), `npm run typecheck`, then open the PR. Never merge your own image PR without the ledger passing.

## Licence rules in one table
| Licence | OK? | What we must do |
|---|---|---|
| CC0 / Public Domain (own work or government work) | Yes | Credit anyway when known. Check the page says PD, not just the uploader's tag. |
| CC BY (any version) | Yes | Author, title, licence name, link to licence, source URL, note changes (resize/crop). The ledger caption does this. |
| CC BY-SA | Yes, with care | Same as BY, plus: if we modify the image (crop, annotate), our modified version is also BY-SA. Do not blend it into other artwork. |
| CC BY-NC, BY-ND, BY-NC-SA, BY-NC-ND | **No** | Monetized site. |
| "Public domain" claims on logos | **No** | Trademarks stay protected. Do not use logos as design elements. |
| Flickr "Public Domain Mark" on a magazine ad or product scan | **No** | The uploader cannot make someone else's work PD. Treat as unclear. |
| Anything unclear | **No** | Leave it out. |

## Privacy rules for images
- Credit our own graphics as "Satoshi Finds". No real name, address or home details in any file, metadata or background (`media-rights.md` section 6).
- Strip EXIF/GPS from any owner-shot photo before upload. Third-party CC photos keep their attribution in the ledger, not in EXIF.
- Do not use identifiable photos of children or private individuals, even if the licence allows it.

## The ledger (`data/image-rights.json`)
One entry per file under `public/images/blog/`, plus remote official card images (see below). Required: `file`, `kind` (`third-party` | `original` | `owner-scan` | `auction-credited` | `official-card-image` | `collector-submission` | `official-product-render`), `post`, `title`, `author`, `license`, `checked` (date), `caption`, `alt`; third-party also `source_url` and `license_url`; owner scans also `captured` and `owner_approved: true`; local files also `sha256`. `npm run check` fails if a file has no entry, the file changed since it was ledgered, the licence is not on the allow-list, a source is on the never-list, or a post embeds an unledgered or remote image (except a ledgered `official-card-image`).

### `auction-credited` (CEO case-by-case, 2026-12-05)

A narrow exception for 1–2 credited auction-house sale photos per post, of the exact copy discussed, when no owned or licensed photo exists. Removed immediately on request. Never eBay listing photos, PSA/CGC cert scans or publisher scans. Third-party entries sourced from Goldin, Heritage or another auction house are still rejected; use this kind instead.

Required extra fields: `house` (non-empty), `lot_url` (https, host on the known auction-house list), `credit` (exactly `Photo: <House>`), `rights_log_id` (non-empty), `basis` (exactly `CEO case-by-case 2026-12-05`). `caption` must match `credit`. The site renders `Photo: <House>` as a link to `lot_url` with `rel="nofollow noopener"`. Known lot hosts (extend `AUCTION_HOUSE_DOMAINS` in `src/lib/image-ledger.mjs`): goldin.co, ha.com, heritageauctions.com, pwccmarketplace.com, pristineauction.com, alt.xyz, fanaticscollect.com, robertedwardauctions.com, lelands.com, memorylaneinc.com, rrauction.com, rr-auction.com.

Copy-paste example:

```json
{
  "file": "/images/blog/base-set-charizard-price-guide/goldin-psa-10-charizard.jpg",
  "kind": "auction-credited",
  "post": "base-set-charizard-price-guide",
  "title": "1999 Pokémon Base Set 1st Edition Charizard PSA 10, Goldin lot",
  "author": "Goldin",
  "license": "Auction-house sale photo, credited under CEO case-by-case rule",
  "checked": "2026-12-06",
  "sha256": "<sha256 of the local file>",
  "caption": "Photo: Goldin",
  "alt": "PSA 10 1st Edition Base Set Charizard in a Goldin auction slab photo",
  "house": "Goldin",
  "lot_url": "https://goldin.co/item/1999-pokemon-base-set-1st-edition-holo-4-charizard-psa-gem-mt-1078q4a",
  "credit": "Photo: Goldin",
  "rights_log_id": "O-YYYYMMDD-NN",
  "basis": "CEO case-by-case 2026-12-05"
}
```

`rights_log_id` is the id of the matching entry in the media rights log. At most two `auction-credited` images may share the same `post` value.

### `official-card-image` (identification only)

Official Pokémon card scans served from `https://images.pokemontcg.io/…` (the same source the `/sets` pages use). Use only to identify the card discussed, never as a hero, wallpaper or decorative image. There is no per-post cap. The image may live only at pokemontcg.io: set `file` to the same URL as `src`. Embed it with `![alt](https://images.pokemontcg.io/…)`. `next/image` is allowed to optimize these hosts via `images.remotePatterns`.

Required extra fields: `src` (`https://images.pokemontcg.io/…`), `card` (name plus set and number), `credit` (exactly `Card image: © The Pokémon Company / Nintendo, via pokemontcg.io`), `basis` (exactly `Identification image, official card art`). `caption` must match `credit`. `sha256` is not required when there is no local file.

Copy-paste example:

```json
{
  "file": "https://images.pokemontcg.io/base1/4_hires.png",
  "kind": "official-card-image",
  "post": "base-set-charizard-price-guide",
  "title": "Charizard",
  "author": "The Pokémon Company / Nintendo",
  "license": "© The Pokémon Company / Nintendo",
  "checked": "2026-12-06",
  "caption": "Card image: © The Pokémon Company / Nintendo, via pokemontcg.io",
  "alt": "Charizard, Base Set 4/102, official card image",
  "src": "https://images.pokemontcg.io/base1/4_hires.png",
  "card": "Charizard · Base Set 4/102",
  "credit": "Card image: © The Pokémon Company / Nintendo, via pokemontcg.io",
  "basis": "Identification image, official card art"
}
```

### `collector-submission` (approved /submit photos)

Photos a collector sent through satoshifinds.org/submit, after Curator approval. The ledger entry must point at the private submission with `webdev_ref` (the 22-character submission id) and record the consent version plus the per-platform grants from that submission. This checker is a site use: if `grants.site` is not true, the entry fails. Other platforms (`x`, `instagram`, `facebook`) are recorded so Growth can see what was granted; they are not a substitute for a site grant. `caption` must match `credit` (typically `Photo: <name or handle>`). There is no per-post cap. Current /submit terms version: `2026-12-05`.

Copy-paste example:

```json
{
  "file": "/images/blog/base-set-charizard-price-guide/collector-charizard-front.jpg",
  "kind": "collector-submission",
  "post": "base-set-charizard-price-guide",
  "title": "Collector-submitted 1st Edition Charizard, front",
  "author": "Ada Collector",
  "license": "Collector submission, licensed per /submit/terms",
  "checked": "2026-12-06",
  "sha256": "<sha256 of the local file>",
  "caption": "Photo: Ada Collector",
  "alt": "Front of a collector-submitted 1st Edition Base Set Charizard",
  "credit": "Photo: Ada Collector",
  "webdev_ref": "collectorSubmitExampl1",
  "consent_version": "2026-12-05",
  "grants": {
    "site": true,
    "x": true,
    "instagram": false,
    "facebook": false
  }
}
```

`webdev_ref` is the /submit review-queue id (`^[A-Za-z0-9_-]{22}$`). Replace the example id and credit with the real submission’s values. Do not publish a submission until it is approved, and never put the submitter’s email or mailing address in the ledger or caption.

### `official-product-render` (official sealed-product images)

Official The Pokémon Company images of a sealed product, used unmodified (`changes` must be `"none"`). Caption and credit must be exactly `Image: The Pokémon Company`. Required extra fields: `product` (the exact product name), `rights_log_id` (Curator's media-rights log id), `basis` (exactly `CEO exception 2026-12-06`).

The image may appear only on the page about that exact product, including as the hero (unlike `official-card-image`). The checkable rule: the blog post named by `post` must have YAML frontmatter `product:` whose value equals the ledger `product` field exactly, and the file may not be embedded, used in a photo-gallery, or set as `heroImage` on any other post. A broader set guide that covers several sealed products does not qualify; give the product its own page and set `product` there.

Copy-paste example:

```json
{
  "file": "/images/blog/prismatic-evolutions-elite-trainer-box/etb-official.png",
  "kind": "official-product-render",
  "post": "prismatic-evolutions-elite-trainer-box",
  "title": "Prismatic Evolutions Elite Trainer Box",
  "author": "The Pokémon Company",
  "license": "Official product image, The Pokémon Company",
  "checked": "2026-12-06",
  "sha256": "<sha256 of the local file>",
  "changes": "none",
  "caption": "Image: The Pokémon Company",
  "alt": "Official render of the Prismatic Evolutions Elite Trainer Box",
  "credit": "Image: The Pokémon Company",
  "product": "Prismatic Evolutions Elite Trainer Box",
  "rights_log_id": "O-YYYYMMDD-NN",
  "basis": "CEO exception 2026-12-06"
}
```

The matching post starts with:

```yaml
---
title: Prismatic Evolutions Elite Trainer Box
product: "Prismatic Evolutions Elite Trainer Box"
heroImage: /images/blog/prismatic-evolutions-elite-trainer-box/etb-official.png
---
```

## Finding more material later
- Re-run `npm run images:find` with new keywords whenever a post is added. Staged candidates are never committed.
- Wikimedia Commons categories worth browsing by hand for ideas: Pokémon Trading Card Game, Collectible card games, Trading card vending machines, Toy stores, Comic and trading card conventions.
- If Content needs a specific vintage card photo, the correct answer is usually "original diagram" or "owner scan once the owner has the card", not "find one online".

## Older images already on the site
An internal audit of the older archive images (likely source and proposed action per file) lives outside the public repo at `/workspace/satoshi-company/image-audit/`; regenerate it with `npm run images:audit`. Nothing has been removed yet; the owner approves the plan first.

## Share cards

A ledgered JPEG hero is also what the social share card is built from (cropped to the right half of a dark 1200x630 card, with `Photo: author · licence` printed on it). So the hero must be a photo you may crop and darken at one edge: CC BY and CC BY-SA qualify (the card says "cropped"), and CC BY-SA means the card itself is shared alike. Pages whose hero is a chart use `shareStat` instead; see "Share cards" in `docs/NEWS-ARTICLES.md`.
