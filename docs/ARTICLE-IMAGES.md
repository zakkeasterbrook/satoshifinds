# Article images: hero, figures and galleries

Drop 4 to 8 photos into a blog post with three fenced blocks. They render with
`next/image`, reserve their space (no layout shift), lazy-load below the fold
and always print a credit line.

Rules that the build enforces (`npm run check` → `scripts/check-blog.mjs`):

- `src` is a **local file** under `public/` (download a licensed copy, no hotlinking).
  Files under `/images/blog/` must be in `data/image-rights.json`
  (see `docs/IMAGE-PLAYBOOK.md`).
- `alt` is required (what the image shows, for screen readers).
- `credit` is required: who made the photo and its licence, e.g.
  `Photo by Jane Doe, CC BY 4.0, via Wikimedia Commons` or `Photo: Satoshi Finds`.
- `width` and `height` (pixels of the file) are required unless the ledger
  already records them; ledgered files can leave them out.
- `caption` and `source` (an https page for the original) are optional.
- At most one `article-hero` per post. A `gallery` holds 2 to 8 images.

## Hero image

Use once, near the top of the body. It loads with priority (it is usually the
largest thing on screen). Posts that already set `heroImage` in frontmatter do
not need it; use it when you want a different lead photo at the top of the body.

```article-hero
src: /images/blog/<slug>/lead-photo.jpg
alt: A PSA 10 Umbreon VMAX 215/203 slab on a dark desk
caption: The card collectors call Moonbreon.
credit: Photo: Satoshi Finds
width: 1600
height: 1067
```

## Inline figure

Place it between paragraphs. Clicking it opens the full-size file.

```figure
src: /images/blog/<slug>/back-of-card.jpg
alt: The back of a Base Set Charizard showing light edge wear
caption: Edge wear like this caps a raw copy around PSA 6.
credit: Photo by Jane Doe, CC BY 4.0, via Wikimedia Commons
source: https://commons.wikimedia.org/wiki/File:Example.jpg
width: 1200
height: 900
```

## Gallery (2 to 8 images)

Separate images with a blank line. An optional `title` goes first. The grid is
three columns on desktop, two on tablets and one on phones. Each image opens
full size in a new tab (a no-JavaScript lightbox).

```gallery
title: Three graded copies we compared

src: /images/blog/<slug>/psa-10.jpg
alt: PSA 10 slab, front
credit: Photo: Satoshi Finds
width: 1200
height: 900

src: /images/blog/<slug>/cgc-10.jpg
alt: CGC 10 slab, front
caption: CGC's Pristine label is gold.
credit: Photo: Satoshi Finds
width: 1200
height: 900

src: /images/blog/<slug>/bgs-95.jpg
alt: BGS 9.5 slab with subgrades
credit: Photo: Satoshi Finds
width: 1200
height: 900
```

## Tips

- Aim for 4 to 8 images per article: one hero, two or three figures, one gallery.
- Keep files under about 400 KB; JPEG or WebP at 1200 to 1600 px wide is plenty.
- Product photos for buy boxes go in `ebayItems[].image` instead
  (see `docs/EBAY-BUY-FRONTMATTER.md`).
