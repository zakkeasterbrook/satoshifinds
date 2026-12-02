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

Optional: `updated` (also `YYYY-MM-DD`), `author`, `tags`, `category`, `keywords`, `heroImage`, `heroAlt`, `draft`.

`tags` and `keywords` are YAML lists of strings. Tags become `/blog/tag/...` pages (accents and apostrophes are folded, so `Pokémon` is `/blog/tag/pokemon` and `Collector's guide` is `/blog/tag/collectors-guide`). `keywords` are used in the page `<meta>` tags and in BlogPosting JSON-LD. Extra frontmatter keys are ignored.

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

Drafts and future-dated posts stay off the hubs on the live site until they are publicly visible, same as the blog index. An empty hub is hidden from the main navigation, omitted from the sitemap, and marked `noindex` until it has at least one published story, research project, card, or blog post.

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

- `{{AFFILIATE:PROGRAM}}` — the program's default landing page, affiliate-wrapped if that program's ID env var is set, otherwise a plain link.
- `{{AFFILIATE:PROGRAM:https://destination-url}}` — that specific `https` URL, wrapped or plain the same way. The destination must start with `https://`.
- `{{EBAY:search terms}}` — an eBay search for those terms, with the existing eBay Partner Network campaign ID when `NEXT_PUBLIC_EBAY_CAMPAIGN_ID` is set.

Program keys are case-insensitive: `EBAY`, `BCW`, `ULTRAPRO`, `TCGPLAYER`, `BUYEE`, `AMAZON`. An unknown key (or a malformed token) fails `npm run check` / `npm run build` with a clear error so typos are caught before deploy.

Any link whose href came from a placeholder is rendered with `rel="sponsored nofollow noopener"` and `target="_blank"`.

If the post body contains at least one placeholder, a short affiliate disclosure that links to `/affiliate-disclosure` is inserted at the top of the post automatically. Authors should not add that paragraph by hand.

Ordinary Markdown links (`[text](https://example.com)`) are unchanged.

## Checklist for a new post

1. Add `content/blog/your-slug.md` with the frontmatter above.
2. Use placeholders for eBay searches and any affiliate destinations; do not hardcode tracking URLs.
3. Set `date` to the intended New York publish morning. Use `draft: true` only while the post is not ready to schedule.
4. Run `npm run check` (and `npm run build` before opening a PR). Both must pass.

The public index is newest `date` first. The RSS feed is at `/blog/rss.xml`.
