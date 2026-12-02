# SEO playbook

How satoshifinds.org earns search and social traffic, and the rules every page follows.
The build enforces most of this: `npm run check` runs `scripts/check-seo.mjs` (post sources) and
`npm run build` ends with `scripts/check-seo-html.mjs` (every prerendered indexable page).

## 1. Site-level setup (done)

| Area | How it works |
| --- | --- |
| Canonical host | `https://www.satoshifinds.org` (`siteOrigin()` in `src/lib/site.ts`). The apex domain 308-redirects to www (Vercel domain setting). Trailing slashes 308 to the slashless URL. Every page sets `alternates.canonical`. |
| robots.txt | `src/app/robots.ts`: allow all, points to the sitemap. Do not block `/share/*` or `/share-image`: X and Facebook crawlers obey robots.txt and would lose previews. |
| sitemap.xml | `src/app/sitemap.ts`. `lastmod` comes from post `updated`/`date` or git history of the data file. Blog posts carry `image:` entries (only files in `data/image-rights.json`) and `video:` entries for every ` ```youtube ` embed in `data/videos.json`. Tag pages with one post are left out (and are `noindex, follow`). Topic hubs are listed. |
| RSS | `/feed.xml` (every page links it in `<head>`): blog posts + stories. `/blog/rss.xml`: blog only. |
| Structured data | Sitewide `Organization` + `WebSite`. Posts: `BlogPosting` (author Satoshi, dates, all ledger images, wordCount, section), `BreadcrumbList` (Home > Blog > Topic > Post), `FAQPage` only when the post has 2+ question headings with answers on the page. Hubs: `CollectionPage` + `ItemList`. No `SearchAction` (no crawlable search URL; Google retired the sitelinks search box anyway). No `Product`/`Offer` unless we really sell the item. No `VideoObject` (YouTube does not give us an honest upload date without scraping; the video sitemap covers embeds). |
| IndexNow | Key file `public/5f621cb5defe887cb92a31a32beffa72.txt`. `.github/workflows/indexnow.yml` runs after each push to main that touches content/src/data/public, waits 6 minutes for the Vercel deploy, then submits URLs whose sitemap `lastmod` is within 3 days (`node scripts/indexnow.mjs`, `--all` to resubmit everything, `--dry-run` to preview). Bing, Yandex, Seznam and Naver share it. Google does not use IndexNow; it reads the sitemap. |
| Verification tags | Set Vercel env vars `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and `NEXT_PUBLIC_BING_SITE_VERIFICATION`; `src/app/layout.tsx` renders the meta tags only when set. |
| Sharing | Every post has plain-link share buttons (X, Facebook, Reddit, Pinterest), Copy link, native Share on phones, and an end-of-post "Follow @satoshifinds" block. Social preview images are owned by the share-card system (`docs/NEWS-ARTICLES.md`), not this playbook. |

## 2. Picking the target query (per post)

1. Write down the question a collector or parent would type. Prefer questions with a clear answer we can source: "what size one touch for pokemon cards", "how to spot fake pokemon cards", "no rarity base set", "psa vs cgc vs tag".
2. Check it is real demand without paid tools: Google autocomplete and "People also ask" for the phrase, Reddit (r/PokemonTCG, r/pkmntcgcollections, r/PokeInvesting) thread titles, YouTube search suggestions, and Bing Webmaster "Keyword research" once verified. Search Console "Queries" (after verification) is the best source: look for queries where we rank 8–30 and write or expand the page that matches.
3. Put the query first in `keywords:`. The checker warns when its first two words are not in the title or description.
4. One page per query. Before writing, search `content/blog` for the query; if a post already covers it, expand that post and set `updated:` instead of writing a second one.

## 3. Title and description rules

- `title:` is the on-page H1 and the social title. It can be long and descriptive.
- `seoTitle:` is the search-result title: **max 60 characters including " | Satoshi Finds"** (the brand is added only if it fits). Lead with the query wording, then the hook: `What Size ONE-TOUCH for Pokémon Cards? 35pt vs 23pt`. Use a year only for time-bound pages (gift guides, release news, populations).
- `seoDescription:` **70–155 characters**, a direct answer or the specific payoff (a number, a date, what is compared). No "In this article".
- Without `seoTitle`/`seoDescription` the site shortens the title at the first colon/dash and the description at a sentence boundary, and the checker warns. Write them anyway.
- Hubs and fixed pages set titles in their `generateMetadata`; same limits.

## 4. On-page rules

- One H1 (the page title). Body sections start at `##`; phrase sections as the questions people ask ("How thick is a Pokémon card?"). Question headings followed by a direct answer become FAQ schema automatically.
- Open with a **Short version** paragraph that answers the query in 2–4 sentences.
- Posts with 4+ `##` sections get a table of contents automatically; keep headings short so it reads well.
- Every image needs real alt text describing what is shown (the checker fails on empty alt). `heroImage` + `heroAlt` are required.
- Dates: set `updated:` whenever prices, populations or fees change. The page shows "Updated", schema `dateModified` and sitemap `lastmod` follow it, and IndexNow resubmits it.
- Every figure has a source link and a date. No invented numbers.
- Shareable stat: put the headline number in bold in the first paragraph and in `shareStat:` (share card).

## 5. Internal linking rules

- Every post must belong to at least one topic hub (`src/lib/blog-topics.mjs`): vintage-pokemon, japanese, grading, storage-supplies, gift-guide, market-news. Hub membership comes from tags; the checker fails on a post with no hub.
- Link to **2+ other posts** in the body where they genuinely help (e.g. a fakes guide links the 1st Edition guide). The checker warns on posts with no outbound or no inbound body links.
- When a new post ships, add a link to it from the 1–2 older posts that best match (update their `updated:` only if content changed meaningfully).
- Use descriptive anchor text ("our ONE-TOUCH size guide"), never "click here".
- Related posts, breadcrumbs and "More in" topic links are automatic.
- New hub: add it to `TOPICS` with a 40–60 char `title`, a ≤155 char `description` and a one-line `intro`. A hub is indexed once it has 2 posts.

## 6. Per-post checklist (before merging)

- [ ] Target query chosen and first in `keywords`; no other post targets it.
- [ ] `seoTitle` ≤ 60 with brand, `seoDescription` 70–155.
- [ ] Short-version answer at the top; question-style `##` headings.
- [ ] `heroImage` + `heroAlt`; every inline image in `data/image-rights.json` with alt text.
- [ ] 1–3 YouTube embeds (in `data/videos.json`) and links to primary sources.
- [ ] Tags put it in at least one hub; 2+ internal links out; 1–2 older posts link in.
- [ ] Every number sourced and dated.
- [ ] `npm run build` passes (runs both SEO checks).
- [ ] After deploy: IndexNow runs automatically; for an important post also use Search Console "URL inspection" → "Request indexing".

## 7. Owner steps: Google Search Console and Bing Webmaster Tools

These need the owner's own Google/Microsoft sign-in, so the bots cannot do them.

**Google Search Console (about 5 minutes)**
1. Go to https://search.google.com/search-console and sign in with the Google account you want to own the site data.
2. Click **Add property**. Choose **Domain** and type `satoshifinds.org` (this covers www and apex).
3. Google shows a TXT record like `google-site-verification=abc123…`. Copy it.
4. Add it where the domain's DNS lives (Vercel → Project → Settings → Domains, or Vercel dashboard → Domains → satoshifinds.org → DNS Records → Add: type `TXT`, name `@`, value = the copied text). Click **Verify** in Search Console. DNS can take a few minutes.
   - Alternative (URL-prefix property `https://www.satoshifinds.org/`): choose **HTML tag**, copy only the `content="…"` value, add it in Vercel → Project → Settings → Environment Variables as `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` (Production), redeploy, then click Verify.
5. In Search Console open **Sitemaps**, enter `sitemap.xml`, click **Submit**.
6. Optional: **URL inspection** → paste a new post URL → **Request indexing**.

**Bing Webmaster Tools (about 2 minutes)**
1. Go to https://www.bing.com/webmasters and sign in (Microsoft, Google or Facebook account).
2. Choose **Import from Google Search Console** (easiest, after the Google steps) — it copies the site and sitemap.
   - Or add `https://www.satoshifinds.org` manually, pick **HTML Meta Tag**, copy the `content` value into Vercel env var `NEXT_PUBLIC_BING_SITE_VERIFICATION`, redeploy, Verify; then **Sitemaps** → submit `https://www.satoshifinds.org/sitemap.xml`.
3. IndexNow is already wired up; Bing will show submissions under **IndexNow** once verified.

## 8. Measuring

- Weekly: Search Console Performance (queries, CTR by page), Vercel Web Analytics (referrers), X analytics for shared links.
- Rewrite `seoTitle`/`seoDescription` for pages with impressions but CTR under ~2%.
- Expand pages ranking 8–20 with the questions shown in "People also ask".
