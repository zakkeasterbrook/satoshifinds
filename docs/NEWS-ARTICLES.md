# Timely news articles: how to repeat this weekly

Written 2 December 2026 after the first news pass (PR for `goldin-fall-tcg-elite-2026-results`, `tcg-release-news-december-2026`, `rgb-mew-psa-10-population-december-2026`). Internal document. Lives in `docs/`, not `content/blog/`.

## Rules (same as every post)

- Author is "Satoshi". No real name, address or phone, ever.
- Every number must come from a page, post or lot you actually opened during the run. If a figure is only in a search snippet or a social post you could not open, cut it or label it "reported" and name the source.
- No investment language: no "appreciate", "upside", "hold", "portfolio", "long-term". No buy/sell calls.
- Date the post the day you write it (`date: "YYYY-MM-DD"`, today in America/New_York). Say "as of <date>" next to every price and population.
- No images unless they go through the license pipeline (`docs/IMAGE-PLAYBOOK.md`). News posts can ship with none.
- eBay links: `{{EBAY:search terms}}` only; the campaign ID (5339268282) is added at build time in production. Do not hand-write a disclosure paragraph; the site inserts one before the first affiliate link.

## Sources that work from the box (tested 2 Dec 2026)

| Need | Works | Does not work |
| --- | --- | --- |
| Auction results (Goldin) | `WebFetch` on `goldin.co/buy/auction?...&show_only=Sold%20Items&Auctions=<id>&sort=Highest_Bids&page=N` and on `goldin.co/item/<slug>` lot pages. Gives price, bids, end time, census note. `WebSearch` finds lot URLs. | `curl` to Goldin returns an empty shell. PSA pop pages, eBay sold pages and ultrapro.com data endpoints return 403 from the box. |
| Trade news | `WebFetch` on ICv2 (`icv2.com/print/article/<id>` works well), Star City Games, GoNintendo, PokeBeach | |
| Official announcements | `press.pokemon.com` media alerts (WebFetch). `en.onepiece-cardgame.com/products/` (release dates, MSRP). | `pokemon.com/us/news/...` December page returned 404 on 2 Dec. Individual One Piece product URLs were hit or miss. |
| Prices and pops | PokePrices, PokeInsider and The Lab TCG card pages (WebFetch; each shows its date). CardGameInsight notes. | x.com via WebFetch is blocked (403). |
| X posts | `x` MCP tool `get_posts_by_id` with `note_tweet` text for long posts (public reads; ~30 per minute budget). `WebSearch` returns X posts as results. | Do not post, like, reply or follow. Hooks are drafts only. |
| Retailer summaries | Poke Pop Up, Polkastarter blog (reproduce Bandai/ICv2 data) | Treat as secondary. Label them as such and prefer the primary page when it opens. |

## Weekly routine (about 60 to 90 minutes)

1. **Collect leads.** `WebSearch` for: Goldin / Heritage / Fanatics Collect results this week, PSA and CGC news, Pokémon Company and Bandai (One Piece) announcements, PokéBeach, Bulbanews, ICv2 and Star City Games. Also X search through the `x` tools for the hobby accounts you trust. Write each lead down with its URL.
2. **Verify at the source.** For each lead open the primary page (lot page, press release, product page). Record: figure, grade or condition, date, with/without buyer's premium, source URL, date read. A figure that only a secondary outlet shows goes in as "reported by X".
3. **Pick 2 to 3 topics** you can fully verify. Swap out any that cannot be verified. Typical set: one auction recap, one release/calendar piece, one market snapshot.
4. **Write the post** in `content/blog/<slug>.md` using the structure below.
5. **Write the X hook** in `content/x/<slug>.md` (format below).
6. **Check, build, merge**: worktree off `main`, `npm ci`, `npm run check`, `npm run test:content`, `npm run build`. Merge on a passing local build. Verify production (below).
7. **Update the evergreen guides** that the news touches (link both ways where it helps the reader).

## Post structure

1. Frontmatter: `title`, `description` (about 160 characters), `date`, `author: "Satoshi"`, `category`, `tags` (include "Market news" or "Release news"), `keywords`.
2. **Short version** paragraph with the 3 to 5 headline figures, the dates, and the sources named in one sentence.
3. Body sections, in order: what happened (table), context against earlier sales or dates (only with fetched figures), what it means for a collector (practical, not advice), links to the evergreen guides (`/blog/<slug>`; the slug must already exist).
4. **What we could not verify** list. Always include it, even if short.
5. **Sources**: numbered, with URL and the date read.

## Share cards (the picture shown when a link is shared)

Every post gets a branded 1200x630 share card automatically (dark template, wordmark, large headline). It is pre-rendered at build to `/share/blog/<slug>/card.jpg` and wired into `og:image`, `twitter:image` and the alt text, so you do nothing for a normal post. Rules:
- A post with a **JPEG `heroImage`** uses that licensed photo (credit printed on the card). Add `shareImage: "/images/blog/<slug>/<file>.jpg"` to use a different ledgered photo.
- A post whose hero is a chart or diagram needs **`shareStat`** and **`shareStatLabel`** (the headline number and what it is, copied from the post), e.g. `shareStat: "$518,500"`. A photo post can also carry them: the number appears as a badge on the photo.
- The headline is the title shortened at the first colon (or `shareTitle: "..."` to set it by hand, 90 characters max).
- `npm run check` fails the build for any live post with none of these, so a link can never share with a gray placeholder.
- After deploying, run `npm run share:verify` (add `-- --sheet /path/sheet.png` for a contact sheet). Networks cache cards: X for about 7 days per page URL, Facebook until the Sharing Debugger scrapes again.

## Photos, charts, videos and X posts (every post, by default)

No post ships text-only. `npm run check` prints a non-blocking warning for any live post with no `heroImage`, fewer than 2 inline images, or no YouTube video; fix the warning before you open the PR.

**Images.** One hero (`heroImage` + `heroAlt` in frontmatter) and 2 to 4 inline images, each placed under the section it illustrates.
- Follow `docs/IMAGE-PLAYBOOK.md` for every new file: licensed photo via `npm run images:find` (search, look, verify, promote) or an original chart/diagram (`data/charts/*.json` + `npm run images:charts`).
- Images already in `public/images/blog/` can be reused in any post; their ledger credit follows them.
- The hero must be a JPEG or PNG (social cards cannot show SVG). For an original chart hero, add `"png": true` to the chart spec (or `png: true` in `make-diagrams.mjs`) and use the `.png`.
- A photo where card or pack art is the subject is not a hero. Use a place, an object or one of our charts instead.
- Resize photos before promoting (about 1400 px on the long side, JPEG); note it in the ledger `changes` field and end the caption with "Resized."
- News posts: a chart of the headline numbers is usually the best hero (prices, populations, a release timeline).

**Videos (1 to 3).** Prefer official channels (The Official Pokémon YouTube channel, Pokémon Asia ENG, Official Bandai Card Games Channel, TAG, PSA, CGC, Ken Goldin) and then well-known collector channels whose title matches the section.
~~~
```youtube
id: 0-cpsmnTqFA
caption: One sentence on why this video helps here (no claims you have not checked).
```
~~~
- Find candidates: `python3 scripts/find-videos.py "search terms"` (lists id, title, channel, age, views), or YouTube search by hand.
- Run `node scripts/verify-videos.mjs` after adding a block. It checks each id with YouTube oEmbed and records the real title and channel in `data/videos.json`. The build fails on any id that is not in that file.
- The site renders a privacy-enhanced (`youtube-nocookie.com`), lazy-loaded iframe with the caption and a credit line ("title" by channel on YouTube).

**X posts.** Quote the post exactly (an excerpt is fine; mark cuts with "…") and link it. The site renders a live X embed (`blockquote.twitter-tweet` plus `platform.twitter.com/widgets.js` on pages that include one) and keeps the quoted text as a no-JS / RSS fallback card.
~~~
```x-post
url: https://x.com/GoldinCo/status/2127515540335817213
author: Goldin
handle: GoldinCo
date: 2026-11-30
text: The exact words of the post …
```
~~~
- Read the post with the `x` MCP tool (`search_posts_all` with `from:GoldinCo`, or `get_posts_by_ids`; use `note_tweet.text` for long posts).
- Leave promotional or investment wording out of the quote (consignment pitches, buy or sell talk): quote the part with the fact.

**Primary sources inline.** Link the lot page, the official product page, or the population source in the sentence that uses the figure, as well as in Sources.

## Verification checklist (before opening the PR)

- [ ] Every figure traced to a page opened this run. Re-read each table row against the source.
- [ ] Arithmetic checked (sums, percentages, ratios). State the basis: with or without buyer's premium (Goldin's was 22% on lots checked on 2 Dec 2026).
- [ ] Different copies are not presented as repeat sales.
- [ ] Census or population numbers are labeled as snapshots with their source and date.
- [ ] Secondary-source claims are labeled as "reported", with the outlet named.
- [ ] No banned language; no real name, address or phone; author is Satoshi.
- [ ] `{{EBAY:...}}` links only for affiliate; no hand-written disclosure.
- [ ] Every internal `/blog/` link resolves (`npm run check` and the crawl catch typos).
- [ ] Hero + 2 to 4 inline images, 1 to 3 videos; `node scripts/verify-videos.mjs` run; no media warnings from `npm run check`.
- [ ] X hook under 280 characters with every URL counted as 23, figures matched to the article.

## X hook format (`content/x/<slug>.md`)

```
---
slug: "<slug>"
url: "https://satoshifinds.org/blog/<slug>"
article: "content/blog/<slug>.md"
articleDate: "YYYY-MM-DD"
status: "ready, not posted"
---
```

Then one hook in a fenced block, ending with the URL on its own line. Count characters with the URL as 23. Do not post automatically; the owner or an approved flow posts.

## Production verification

After the merge, Vercel needs several minutes to build production (previews queue much longer; do not wait on them). Poll the new URLs until 200, then run the crawl: `node /workspace/satoshi-company/qa/crawl.mjs https://www.satoshifinds.org 3000` (expects zero non-200 and no "coming soon" on blog pages). Check the sitemap count went up by the number of new posts, and that an eBay link on a new post carries `campid=5339268282`.

## Not yet covered

Heritage, Fanatics Collect and PSA/CGC news pages were not reached in the first pass; try them next time. One Piece and sports-card results need their own source lists once a reliable one is found.
