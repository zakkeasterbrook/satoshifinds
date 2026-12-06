# Set-guide editorial files

Optional editorial layer for `/sets/<slug>` pages. Web Dev generates the checklist, prices, and buy buttons from the snapshot in `src/data/sets/`. Content adds a Markdown file here when a set is ready for a written intro.

## Filename and frontmatter

Name the file after the pokemontcg.io set id, not the URL slug:

```
content/sets/sv8pt5.md
content/sets/sv3pt5.md
```

```md
---
setId: sv8pt5
title: Prismatic Evolutions
seoTitle: Prismatic Evolutions Card List & Prices 2026
description: Prismatic Evolutions (131/180 cards): TCGplayer market, via tcgcsv.com, Dec 5, 2026 ETB $128.21. Top chase: Umbreon ex 161/131. Full checklist.
---

## Intro

## Chase cards

## ETB and booster box verdict

## Sources
```

Leave a section blank rather than guessing. The page still ships without this file. Do not put the owner's real name in the file. The public brand is Satoshi Finds.
