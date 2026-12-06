# Blog posts

Put each post in this folder as a Markdown or MDX file. The filename is the URL slug.

```
content/blog/how-to-spot-fake-vintage-pokemon-cards.md
→ https://www.satoshifinds.org/blog/how-to-spot-fake-vintage-pokemon-cards
```

Use lowercase letters, numbers, and hyphens only in the filename (`my-post-title.md`). `.md` and `.mdx` are both accepted and rendered as GitHub-flavored Markdown. Do not name a file `tag`, `rss`, or `feed`. This `README.md` is ignored.

## Frontmatter

Every post needs this YAML block at the top of the file. Quote strings, especially titles and descriptions that contain a colon or an apostrophe.

```yaml
---
title: "The post title"
description: "One or two sentences for search results and social previews."
date: "2026-12-14"
updated: "2026-12-20"          # optional
author: "Satoshi Finds"        # optional; defaults to "Satoshi Finds"
tags: ["Pokémon", "Price guide"]
category: "pokemon"            # optional; see Category hubs below
keywords: ["japanese promo cards", "pikachu illustrator price"]
heroImage: "/blog/my-post/cover.jpg"   # optional; path under public/ or an https URL
heroAlt: "Describe the cover image."   # optional
draft: false                   # optional; true keeps the post off the public site
---
```

Required: `title`, `description`, `date` (a real `YYYY-MM-DD` day).

Optional: `updated` (also `YYYY-MM-DD`), `author`, `tags`, `category`, `keywords`, `heroImage`, `heroAlt`, `draft`, `giftAges`, `giftBudgets` (see Category hubs and Gift guide posts below), `ebayBuy` (see Buy on eBay boxes below).

`tags` and `keywords` are YAML lists of strings. Tags become `/blog/tag/...` pages (accents and apostrophes are folded, so `Pokémon` is `/blog/tag/pokemon` and `Collector's guide` is `/blog/tag/collectors-guide`). `keywords` are used in the page `<meta>` tags and in BlogPosting JSON-LD. `category` also ranks related posts when two posts share the same number of tags. `giftAges` and `giftBudgets` are optional ID lists for the `/gifts` landing page (see below). `ebayBuy` is an optional mapping that turns on Buy on eBay buttons for a price guide (see below). Other frontmatter keys are ignored.

## Category hubs

Published posts also appear on the matching category hub: `/pokemon`, `/one-piece`, `/spongebob`, `/sports-cards`, or `/other`.

There are two ways to assign a post, in this order:

1. **`category` frontmatter (authoritative).** Set it to a hub id or display name:

   - `pokemon` or `Pokémon` (aliases: `Pocket Monsters`)
   - `one-piece` or `One Piece`
   - `spongebob` or `SpongeBob`
   - `sports-cards` or `Sports cards`
   - `other` or `Other Finds`

   When `category` is set, the post appears only on that hub, even if its tags mention another collection. An unrecognized value fails `npm run check` / `npm run build` so typos are caught before deploy.

2. **Tags, when `category` is omitted.** A post is listed on every named hub whose aliases appear in `tags`. Examples: `tags: ["Pokémon"]` → `/pokemon`; `tags: ["One Piece"]` → `/one-piece`; `tags: ["Sports cards"]` → `/sports-cards`. A crossover post can use more than one of those tags and will appear on each matching hub.

`/other` is the residual hub. A post lands there when its `category` is `other` / `Other Finds`, or when it has no `category` and none of its tags match a named hub (including a post with no tags).

Drafts and future-dated posts stay off the hubs on the live site until they are publicly visible, same as the blog index. An empty hub is hidden from the main navigation until it has at least one published story, research project, card, or blog post. `/blog` and collection hubs stay `noindex, follow` and out of the sitemap until they have at least three published items (`INDEXABLE_ITEM_MINIMUM` in `src/lib/record-seo.mjs`). `/gifts` uses a lower per-route minimum of two published gift guides (`INDEXABLE_ITEM_MINIMUM_BY_ROUTE`). Those counts are computed when the page or sitemap renders, so the flag lifts automatically once a route reaches its minimum. You do not need a code change to start indexing them.

Leave `draft` off, or set `draft: false`, for a real post. `draft: true` hides the post from the index, tag pages, RSS, sitemap, and the post URL in production (the URL 404s). In preview and local dev the post is listed with a **Draft** badge so you can review it.

`example-affiliate-placeholders.mdx` is a format sample. Keep it as a draft; do not publish it.

## Scheduling

`date` is the publish time: **00:00 America/New_York on that calendar day** (Eastern Time, including daylight saving).

- In **production**, a post whose `date` is still in the future is hidden from the index, tag pages, RSS, sitemap, and the post route (the URL 404s) until that midnight. You do not need to redeploy when the date arrives.
- In **preview and local dev**, future-dated posts are visible and marked with a **Scheduled** badge.

The blog index, tag pages, post pages, RSS feed, and sitemap revalidate about every hour (`revalidate = 3600`) and check the date at request time. A post that was not prebuilt because its date had not arrived yet is generated on the first request after it becomes due (`dynamicParams = true`). Worst case, a post may appear up to about an hour after midnight Eastern. There is no daily rebuild hook and no cron to configure.

To hold a finished post for a planned morning, set `date` to that day and omit `draft` (or set `draft: false`). That is the right approach for posts planned for 14, 15, or 18 December 2026.

## Affiliate placeholders

Resolve at build time anywhere in the body, typically as a Markdown link href:

```markdown
[Shop BCW top loaders]({{AFFILIATE:BCW}})
[This exact product]({{AFFILIATE:BCW:https://www.bcwsupplies.com/toploaders}})
[Find this on eBay]({{EBAY:1998 KFC Pokemon Charizard}})
```

Forms:

- `{{AFFILIATE:PROGRAM}}` — the program's default landing page, affiliate-wrapped if that program is approved and its ID env var is set, otherwise a plain link.
- `{{AFFILIATE:PROGRAM:https://destination-url}}` — that specific `https` URL, wrapped or plain the same way. The destination must start with `https://`.
- `{{EBAY:search terms}}` — an eBay search for those terms, with the existing eBay Partner Network campaign ID when `NEXT_PUBLIC_EBAY_CAMPAIGN_ID` is set and eBay is approved (it is approved by default).

Program keys are case-insensitive: `EBAY`, `BCW`, `ULTRAPRO`, `TCGPLAYER`, `BUYEE`, `AMAZON`. An unknown key (or a malformed token) fails `npm run check` / `npm run build` with a clear error so typos are caught before deploy.

Networks and wrap formats (IDs come from env vars; never hardcoded):

- eBay — eBay Partner Network rover params (`campid`, plus `mkcid`, `mkrid`, `siteid`, `toolid`, `mkevt`) on the search or item URL.
- BCW — ShareASale deep link `https://www.shareasale.com/r.cfm?u={affiliateId}&m={merchantId}&urllink={destinationWithoutProtocol}`. Optional `b=` banner ID. Needs both `NEXT_PUBLIC_BCW_AFFILIATE_ID` (`u`) and `NEXT_PUBLIC_BCW_SHAREASALE_MERCHANT_ID` (`m`).
- Ultra PRO — Refersion deep link: the destination gets `rfsn=` from `NEXT_PUBLIC_ULTRAPRO_AFFILIATE_ID` (for example `https://ultrapro.com/...?rfsn=123456.abc123`).
- TCGplayer — Impact (`https://tcgplayer.pxf.io/c/...` with `u=`).
- Buyee — Indoleads (unchanged).
- Amazon — Amazon Associates `tag=` (unchanged).

A program is approved if `NEXT_PUBLIC_<PROGRAM>_AFFILIATE_APPROVED` is `true` (or `false` to force it off). Otherwise it is approved if its key appears in the comma-separated `NEXT_PUBLIC_AFFILIATE_APPROVED` list. eBay is approved by default. An unapproved program renders a plain link even if an ID is set.

Every affiliate link is rendered with `rel="sponsored nofollow noopener"` and `target="_blank"`. Plain fallbacks use `rel="noopener"`.

If a post has at least one real affiliate link, a short inline disclosure that links to `/affiliate-disclosure` is inserted immediately before the first of those links in the body — not at the top of the post. There is exactly one disclosure per post. Authors should not add that paragraph by hand.

Ordinary Markdown links (`[text](https://example.com)`) are unchanged.

## Gift guide posts

The `/gifts` landing page features published posts tagged **`Gift guide`**. The shorter tag `gifts` is also accepted. Content's Christmas guides should use `Gift guide` (already used in the kids' gift guide and last-minute gifts drafts).

Optional frontmatter places a gift-guide post into one or more age or budget sections on `/gifts`. Use only the IDs below; a typo fails `npm run check` and the build. Omit either key, or both, if the post should appear in the featured list only.

```yaml
tags: ["Gift guide", "Pokémon", "Parents"]
giftAges: ["young-kids", "tweens", "teens"]
giftBudgets: ["under-25", "under-50", "under-100"]
```

`giftAges` IDs:

- `young-kids` — Young kids (about 6+)
- `tweens` — Tweens
- `teens` — Teens
- `adults` — Adults
- `all-ages` — Any age

`giftBudgets` IDs:

- `under-25` — Under $25
- `under-50` — Under $50
- `under-100` — Under $100
- `100-plus` — $100 and up

A post can list more than one age or budget when the guide covers several. The landing page does not invent products or prices; those belong in the post, using affiliate placeholders.

During December in America/New_York, a Gift guide link appears in the header and a banner appears on the home page. Both hide automatically after December 31. You do not need a deploy.

## Links to other posts

You can link to another post with a root-relative path or the public URL, with an optional query string or hash:

```markdown
[Storage guide](/blog/how-to-store-vintage-pokemon-cards)
[The same post](https://www.satoshifinds.org/blog/how-to-store-vintage-pokemon-cards#sleeves)
```

If that post is still a draft or its `date` has not arrived yet, production readers see the link text as plain text plus a small muted "coming soon" label — not a link that 404s. About an hour after the target goes live (the same hourly revalidation as the rest of the blog), the text becomes a real link. In preview and local dev the link stays clickable and is marked **Scheduled** or **Draft**.

`npm run check` fails with a `broken internal link` error if `/blog/<slug>` (or the equivalent satoshifinds.org URL) points at a filename that does not exist. Link to the scheduled post's slug even if it is not public yet; do not invent slugs. External URLs that merely contain `/blog/` in the path are left alone. `/blog/tag/...` is a tag page, not a post.

The RSS feed at `/blog/rss.xml` uses each post's `description` only, not the body HTML, so this rewriting does not apply there.


## Buy on eBay boxes

Optional `ebayBuy` frontmatter adds a Buy on eBay box after the Short version / TL;DR, Shop this grade links on price-by-grade tables, and a mobile Shop on eBay bar. The feature stays off when the key is omitted. Full format, defaults, and examples: [docs/EBAY-BUY-FRONTMATTER.md](../../docs/EBAY-BUY-FRONTMATTER.md).

```yaml
ebayBuy:
  raw: "Umbreon VMAX 215/203"           # optional fallback
  graded: "Umbreon VMAX 215/203 PSA"    # optional fallback
  # buttons:                            # optional override / supplement
  #   - label: "PSA 10, listed now"
  #     query: "Umbreon VMAX 215/203 Evolving Skies PSA 10"
```

The box is filled from the article's `[label]({{EBAY:exact query}})` tokens by default (not `{{EBAY_SOLD:...}}`). Frontmatter `buttons` can override or add to them. `raw` and `graded` are optional fallbacks. A typo fails `npm run check` and the build. The box sits under the commission line and again after the main price table.

## Checklist for a new post


1. Add `content/blog/your-slug.md` with the frontmatter above.
2. Use placeholders for eBay searches and any affiliate destinations; do not hardcode tracking URLs.
3. Set `date` to the intended New York publish morning. Use `draft: true` only while the post is not ready to schedule.
4. For a gift guide, add the `Gift guide` tag. If it should also appear under an age or budget heading on `/gifts`, add `giftAges` and/or `giftBudgets` using only the IDs listed above.
5. Run `npm run check` (and `npm run build` before opening a PR). Both must pass.

The public index is newest `date` first. The RSS feed is at `/blog/rss.xml`. Each post ends with up to three related posts, ranked by shared tags, then the same `category`, then recency. If nothing shares a tag, the most recent other posts are shown instead.

## Sold comparisons and attribution

Use `{{EBAY_SOLD:exact card and grade}}` for sold-filter comparisons and `{{EBAY:exact card and grade}}` for available listings. Sold filters do not guarantee that an accepted Best Offer amount is visible. Explain that limitation in price comparisons. Approved eBay links include a static article placement in `customid`; no visitor identity or email is included.
