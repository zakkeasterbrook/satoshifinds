# Satoshi Finds editorial style guide

Owner: Content (Head of Editorial). Adopted December 5, 2026, on the owner's instruction (relayed by CEO) that every article should read like the best collectibles writing anywhere: **photos first, facts tight, buy box in reach.** Every new article follows this guide. Older articles are rebuilt to it in traffic order (queue: `satoshi-company/editorial/photo-rebuild-queue.md`, outside this repo).

Related rules that still apply in full:
- Fact-check standard: `satoshi-company/authority/standards.md` (outside this repo).
- Image rights: `docs/IMAGE-PLAYBOOK.md`, `data/image-rights.json` (build gate) and the team media-rights policy.
- eBay buy box: `docs/EBAY-BUY-FRONTMATTER.md`.
- Tags must match a hub in `src/lib/blog-topics.mjs`.

## 1. The picture-blog standard

| Element | Rule |
| --- | --- |
| **Hero** | A sharp photo of the **exact item** (the copy, slab or sealed product the article is about). If no rights-cleared photo exists yet, lead with the auction house's own X post of the exact item (it renders the house's photo), keep the original chart as `heroImage`, and file a photo request. Never a generic or wrong-item photo. |
| **A photo per major section** | Front/back, slab label, variants side by side, set or sealed shots, sale comps (an original chart of dated sales counts). Aim for 4 to 8 visuals per article. |
| **Short paragraphs** | 2 to 3 sentences. One idea per paragraph. Lists and tables beat long prose. |
| **Key facts box** | Right after the **Short version** paragraph. Set, number, year, artist or maker, grader population worded "PSA has graded X at 10 (as of DATE)", and one dated recent sale. Markdown table until Web Dev ships a component. |
| **Buy box high** | Set `ebayBuy` in frontmatter and put at least one live `{{EBAY:...}}` link in the article, so the Buy on eBay box renders right under the Short version and again after the price table. The site adds the affiliate disclosure. |
| **Headers as questions** | H2s answer what a searcher asks ("What did it sell for?", "How do you spot a fake?"). |
| **Byline** | `author: "Satoshi"` only. Never the owner's name or personal details. |

## 2. Image order of preference

1. **Owner photos** of items the owner holds (`owner-scan` in `data/image-rights.json`, EXIF stripped, cert numbers blurred when tied to a person).
2. **Free-licence photos of the exact item**: CC0, public domain, CC BY, CC BY-SA, with the full credit in the caption.
3. **The auction house's own X post** of the exact item, as an `x-post` block (allowed: embedding the house's own post). Quote the post text exactly; use `note_tweet` text for long posts.
4. **A credited auction-house sale photo** of the exact copy: only when 1 to 3 do not exist, at most 1 to 2 per article, captioned `Photo: <House>` with the lot link, logged in the rights log, removed on request. The image build gate does not accept this kind yet (Web Dev request filed), so use option 3 until it does.
5. **Original graphics** (charts of dated sales, side-by-side comparison cards, key-facts cards, made in our chart scripts or Canva Pro) with no card art unless the art comes from an image cleared under 1 to 4.

Never: scraped eBay/PSA/TCGplayer/Bulbapedia images, AI-made pictures of real items, decorative filler, placeholders. Every image needs alt text (what is in the picture, including any prices it shows), a caption, and a credit. If a needed photo is missing, list it in `satoshi-company/editorial/photo-requests.md` (page, section, exact item, shot type) and ship without it.

## 3. Facts

- Every price: venue, **sale date**, grade and grader, and an **access date** in Sources. Asks, open bids and unaccepted Best Offers are not sales; label open auctions "current bid, not a sale".
- Pops: "PSA has graded 123 at 10 (PSA Pop Report, as of 2026-12-05)". Never "only 123 exist".
- Records, six-figure prices and first/only/rarest claims need VERIFIED sources and Authority review. Attribute: "the highest public sale Goldin reports".
- LIKELY facts get hedged wording ("reported by ICv2"). UNVERIFIED rows stay out; keep them in "What we could not verify".
- No predictions or investment advice.

## 4. Copy-paste article skeleton

````markdown
---
title: "<Exact item>: <what the reader gets>"
description: "<1–2 sentences with the key dated number>"
seoTitle: "<≤60 chars>"
seoDescription: "<≤155 chars>"
date: "YYYY-MM-DD"
updated: "YYYY-MM-DD"
draft: false
author: "Satoshi"
category: "<pokemon | one-piece | other ...>"
tags: ["<must match src/lib/blog-topics.mjs>"]
keywords: ["...", "..."]
heroImage: "/images/blog/<slug>/<exact-item-photo-or-chart>.jpg"
heroAlt: "<what the picture shows, exact item, grade>"
ebayBuy:
  raw: "<exact item search>"
  graded: "<exact item search> PSA"
---
**Short version.** <2–3 sentences: what it is, the key dated sale, one caution.>

| Key facts | |
| --- | --- |
| Item | <name, set, number> |
| Year / maker | <year, publisher> |
| Artist | <artist, or "not credited"> |
| Population | PSA has graded <X> at 10 (PSA Pop Report, as of YYYY-MM-DD) |
| Recent sale | <$price, grade, venue, sale date> |
| Shop | [Live listings]({{EBAY:<exact search>}}) · [Sold prices]({{EBAY_SOLD:<exact search>}}) |

<Hero-quality photo or the house's x-post of the exact item>

## What is it?
<photo: front/back>
<2–3 sentence paragraphs>

## How do you tell the versions apart?
<photo: variants side by side>

## What has it sold for?
<chart of dated sales>
| Date | Grade | Venue | Price |
| --- | --- | --- | --- |

## How do you check one before buying?
<photo: slab label / tells>
1. ...

## FAQ
**Question?** Answer with a date and a source.

## What we could not verify
- ...

## Sources
All pages read YYYY-MM-DD.
1. <Source>, <title>: <URL>
````

## 5. Pre-ship checklist

- [ ] Hero is the exact item (or the house's x-post of it, with a photo request filed).
- [ ] A visual for every H2 that has one available; gaps filed in photo-requests.md.
- [ ] Key facts table right after the Short version; pop wording and a dated sale.
- [ ] `ebayBuy` set; at least one live `{{EBAY:...}}` link.
- [ ] No paragraph over 3 sentences.
- [ ] Every image: alt, caption, credit; ledgered in `data/image-rights.json`.
- [ ] Every price dated; Sources list access dates; nothing UNVERIFIED in the body.
- [ ] `npm run check`, `npm run typecheck`, `npm run test:content`, `npm run build`, `VERCEL_ENV=production npm run build` all pass.
