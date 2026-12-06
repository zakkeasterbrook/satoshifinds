# Preferred workflow: one self-contained project folder

For new research collections and full reports, follow [DROP-IN-PROJECTS.md](DROP-IN-PROJECTS.md). Put the entire finished folder in `content/projects/` and redeploy. This supports the report, originals, catalog, sets, sources, and book together.

The instructions below remain supported for simpler legacy Markdown stories.

# A dedicated page for every documented find

Run this in the project folder:

```cmd
npm run new-story -- my-next-find
```

Open `content/reports/my-next-find.md`. Write your story and change `draft: true` to `draft: false` when ready. It gets its own page at `/stories/my-next-find` and automatically appears in the stories index, homepage, RSS feed and sitemap. Categories and topics are unrestricted: Pokémon, One Piece, SpongeBob, a toy, a game, or any other collectible.

## Add originals and research graphics

Put images in `public/stories/my-next-find/`. Refer to them with `/stories/my-next-find/filename.jpg`, without `public`. The filename must match exactly, including capitalization. The site does not have a browser-based upload editor; you edit these local files and redeploy.

Every story supports these fields. Empty arrays keep the section hidden until you add material. Your existing research infographics are not included in the public site.

```yaml
scans:
  - title: "The object"
    front: "/stories/my-next-find/front.jpg"
    back: "/stories/my-next-find/back.jpg"
    note: "Both photographs show the same physical item."
visuals:
  - src: "/stories/my-next-find/research-chart.png"
    alt: "Describe what the chart shows"
    caption: "Your source, date, and any limitations."
sources:
  - title: "The original announcement"
    url: "https://example.com/announcement"
    note: "What this source establishes."
```

`back` is optional. Single-image objects display normally. Scans flip when tapped or activated with the keyboard. Full-size links open the original files. You may also place images anywhere in your Markdown story using `![Description](/stories/my-next-find/photo.jpg)`.

## Connect a story to a card

Set `objects` to one or more references:

```yaml
objects: ["carddass:025", "pikachu:P006"]
```

Your story automatically appears under the matching object records. Carddass supports all 151 numbers and these special IDs: `venusaur-title`, `charizard-title`, `blastoise-title-ex`, `list-1`, `list-2`, `list-3`, `list-4`. For a folder-based project such as KFC, put object-specific writing in that project and reference it through the card's report field, as explained in DROP-IN-PROJECTS.md. A story does not need an object reference; it still gets its own dedicated URL.

## Useful fields

Keep dates quoted (`date: "2026-10-07"`). Set `image` and `imageAlt` for a story cover. Set `pdf` to an optional report URL. Set `affiliate: true` when affiliate disclosure is needed. `draft: true` keeps unfinished stories out of all public lists and routes. Complete collection reports now use the folder-based project system.

## Extend the Pikachu timeline

Add records to `src/data/pikachu/cards.json`, using the same fields as an existing record. Use a new unique ID and supply both scan and thumbnail files. Years are derived from the records, so future years appear without rewriting the archive UI. Enter unknown dates honestly; do not turn copyright dates or marketing images into confirmed public releases.

## Publishing

The blog index and collection hubs (`/one-piece`, `/spongebob`, and the others) stay out of search results and the sitemap until each has three published items. `/gifts` is a curated landing page and becomes indexable at two published gift guides. Those thresholds live in `src/lib/record-seo.mjs` as `INDEXABLE_ITEM_MINIMUM` and `INDEXABLE_ITEM_MINIMUM_BY_ROUTE`, and are checked at render time, so they lift on their own once enough posts or documented items are public.

Run `npm run build` to validate content and image paths, then deploy the updated project on Vercel. No website deployment has been performed for you. Configure `NEXT_PUBLIC_SITE_URL` and donation settings from `.env.local.example` in Vercel's environment settings before launch. BTC and SOL buttons appear only when your addresses are configured.

## Scan orientation

An optional `imageRotation: 180` field in a Pikachu record corrects upside-down source scans everywhere they appear in the archive, modal, record, and full-size viewer. This preserves original image bytes. The nine landscape Topps movie entries X21–X29 use this correction; upright stickers are unchanged.


## Blog posts

For `/blog` guides and notes, see [content/blog/README.md](../content/blog/README.md). Add a Markdown file in `content/blog/`, set the frontmatter (`title`, `description`, `date`, optional `tags`, `keywords`, `draft`, and the rest), and use `{{EBAY:...}}` or `{{AFFILIATE:PROGRAM}}` placeholders for affiliate links. To add a Buy on eBay box and Shop this grade links on a price guide, set `ebayBuy` as described in [EBAY-BUY-FRONTMATTER.md](./EBAY-BUY-FRONTMATTER.md). Future `date` values stay off the production site until 00:00 America/New_York on that day.
