# Image playbook (every agent, every post)

Goal: every image on satoshifinds.org is either **ours** or **licensed for commercial use with the licence on record**. The site is monetized, so "free to view" is not "free to use". When the licence is unclear, the image is out.

Companion files: `data/image-rights.json` (the ledger), `/workspace/satoshi-company/image-audit/` (internal audit of older images, not in the public repo), `/workspace/satoshi-company/media-rights.md` (team policy), `/workspace/satoshi-company/image-permission-drafts.md` (drafted, unsent requests).

## The ladder: try each step in order, stop at the first that works

| Step | What | Result |
|---|---|---|
| 0 | Every post gets a hero and 2 to 4 inline images (owner's rule, Dec 2026). If no licensed photo fits, the answer is an original chart or diagram (step 2), not text-only. | `npm run check` warns about any live post without a hero, with fewer than 2 inline images, or without a video. |
| 1 | **Search the free sources** with `npm run images:find -- search "keyword" "keyword 2"`. Sources: Openverse (Flickr, Wikimedia and others) and Wikimedia Commons. Only CC0, Public Domain, CC BY and CC BY-SA come back. | A licensed photo, usually of a place, a store, a product on a shelf, a person collecting. Vintage cards are rarely there. |
| 2 | **Make an original**: a diagram (`scripts/make-diagrams.mjs`) or a chart from our own data (`data/charts/*.json` + `scripts/make-charts.mjs`). No card art, logos or copied images inside. | Fully ours, no licence issue, often better than a photo for "how to tell" posts. |
| 3 | **Partner product images**, only after the affiliate program has approved us and only as its terms allow (its own link/widget/creative, or an API it grants). Record the programme terms in the ledger `notes`. Never re-host a retailer's catalogue photos "because we have an affiliate link". | Product shots for buyer's guides. |
| 4 | **Permission request** (draft only). Add a draft to `image-permission-drafts.md`, tell the owner, and wait. Nothing is sent without his say-so. Publish only after written permission is saved with the ledger entry (`kind: "permission"` is not yet supported: ask the owner first, then extend the checker). | A seller or auction photo, with written permission. |
| 5 | Use original charts/diagrams for now, and note the wanted photo in `content/blog-planning/IMAGE-REQUESTS.md`. | |

## NEVER, whatever the pressure
- Bulbapedia / Bulbagarden Archives (CC BY-NC-SA: non-commercial, and the files are mostly non-free card art).
- eBay listings, auction houses (Goldin, Heritage, Fanatics Collect), PSA/CGC/BGS cert and registry pages, PriceCharting, TCGplayer or retailer catalogue photos, TCDB, forum posts (Elite Fourum, Reddit, Discord), Google Images, Pinterest.
- NC or ND Creative Commons, "free for personal use", "no copyright intended", watermarked stock, AI images presented as photos of real cards.
- Hotlinking anything. Every image is downloaded, reviewed and stored under `public/images/blog/<post-slug>/`.
- Screenshots of other sites, even "for commentary", unless the owner approves in writing.

## Card artwork is a separate question from the photo licence
A CC licence covers the **photograph**, never the artwork on a card or pack in it. Pokémon art is © Nintendo / Creatures / GAME FREAK / The Pokémon Company. We show it only incidentally or as small cropped editorial comparison, never as a hero, wallpaper or product-selling image. Every ledger entry for a photo that includes card/pack art carries a `subject_note` saying so. When in doubt, use an original diagram instead of a card image.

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
One entry per file under `public/images/blog/`. Required: `file`, `kind` (`third-party` | `original` | `owner-scan`), `post`, `title`, `author`, `license`, `checked` (date), `sha256`, `caption`, `alt`; third-party also `source_url` and `license_url`; owner scans also `captured` and `owner_approved: true`. `npm run check` fails if a file has no entry, the file changed since it was ledgered, the licence is not on the allow-list, a source is on the never-list, or a post embeds an unledgered or remote image.

## Finding more material later
- Re-run `npm run images:find` with new keywords whenever a post is added. Staged candidates are never committed.
- Wikimedia Commons categories worth browsing by hand for ideas: Pokémon Trading Card Game, Collectible card games, Trading card vending machines, Toy stores, Comic and trading card conventions.
- If Content needs a specific vintage card photo, the correct answer is usually "original diagram" or "owner scan once the owner has the card", not "find one online".

## Older images already on the site
An internal audit of the older archive images (likely source and proposed action per file) lives outside the public repo at `/workspace/satoshi-company/image-audit/`; regenerate it with `npm run images:audit`. Nothing has been removed yet; the owner approves the plan first.

## Share cards

A ledgered JPEG hero is also what the social share card is built from (cropped to the right half of a dark 1200x630 card, with `Photo: author · licence` printed on it). So the hero must be a photo you may crop and darken at one edge: CC BY and CC BY-SA qualify (the card says "cropped"), and CC BY-SA means the card itself is shared alike. Pages whose hero is a chart use `shareStat` instead; see "Share cards" in `docs/NEWS-ARTICLES.md`.
