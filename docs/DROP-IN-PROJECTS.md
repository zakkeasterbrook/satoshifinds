# One finished folder. A complete research project.

Drop a finished project folder into **`content/projects/`**, then redeploy the site.

For example, a folder named `1999-bandai-one-piece` becomes:

- `/research/1999-bandai-one-piece` — its own report and collection page
- `/research/1999-bandai-one-piece/cards/001` — each catalog object's own page
- `/research/1999-bandai-one-piece/read` — an optional book reader

The homepage, collections, stories search, topic filters, RSS feed, and sitemap discover published folders automatically. The homepage features the six most recently dated projects; the collections and stories indexes include all published work. You do not edit `page.tsx`, navigation arrays, imports, or a registration list.

The example name illustrates the workflow. The included One Piece scaffold is unpublished and contains no researched historical claims or invented scans.

## Starting from scratch

Double-click **`NEW_RESEARCH.cmd`**, or run:

```cmd
npm run new-project -- 1999-bandai-one-piece
```

The command copies the complete reusable template into `content/projects/1999-bandai-one-piece/`. It refuses to overwrite an existing folder.

A project contains:

| File or folder | Purpose |
| --- | --- |
| `project.json` | Title, summary, topics, publication state, sources, optional sections |
| `report.md` | Your complete report, written in Markdown |
| `cards.json` | Optional catalog; leave it as `[]` for a report without cards |
| `assets/` | The project's scans, photographs, set images, PDFs, and downloads |
| `cards/001.md` | Optional longer research text for a particular object |
| `book-pages.json` | Optional page images and searchable text for the book reader |

Everything travels with that folder. When someone prepares your next report for this site, ask them to deliver it in this format.

## The publishing switch

Projects start with `"draft": true`. Their pages, search results, feed items, and public assets are excluded.

When the report and its files are ready, change that to:

```json
"draft": false
```

Run `npm run build`, then redeploy. A missing scan, misspelled filename, unknown part, duplicate object ID, or invalid date stops the build with a specific message. Windows filename capitalization is checked so it also works on Vercel.

During `npm run dev`, saves to `content/projects/` refresh the generated content automatically. Refresh your browser to see the changes. The launcher and normal Vercel `npm run build` both run the preparation step.

Do not place draft images in `public/`. Keep them inside their project folder until publication. All files inside a published project's `assets/` folder are public. Removing a project or setting it back to draft removes its generated files on the next build; it cannot retract files already downloaded by someone.

## A complete project.json example

This is a format example. Replace every example title, description, date, path, and source with your actual research. The files it names must exist before you publish.

```json
{
  "schemaVersion": 1,
  "draft": true,
  "title": "Your completed research report",
  "excerpt": "What you documented, what the evidence establishes, and why it matters.",
  "date": "2026-10-07",
  "updated": "2026-10-07",
  "category": "One Piece",
  "topics": ["One Piece", "Bandai", "Trading cards"],
  "kind": "Collection study",
  "version": "Version 1",
  "cover": "assets/cover.jpg",
  "coverAlt": "Describe the actual cover photograph",
  "report": "report.md",
  "cards": "cards.json",
  "parts": [
    {"id": "part-1", "title": "Part 1", "description": "Describe this release"},
    {"id": "part-2", "title": "Part 2", "description": "Describe this release"}
  ],
  "setImages": [
    {
      "title": "Part 1 complete set",
      "part": "part-1",
      "src": "assets/part-1.svg",
      "thumbnail": "assets/part-1-preview.webp",
      "download": "assets/part-1.png",
      "alt": "All documented Part 1 fronts together",
      "caption": "State the exact scope and image credits."
    },
    {
      "title": "Part 2 complete set",
      "part": "part-2",
      "src": "assets/part-2.svg",
      "thumbnail": "assets/part-2-preview.webp",
      "download": "assets/part-2.png",
      "alt": "All documented Part 2 fronts together",
      "caption": "State the exact scope and image credits."
    }
  ],
  "visuals": [],
  "sources": [
    {
      "title": "Original announcement",
      "url": "https://example.com/replace-with-real-source",
      "note": "Explain exactly what this source establishes."
    }
  ],
  "downloads": [
    {"title": "Download the report", "file": "assets/report.pdf"}
  ],
  "timeline": [],
  "book": {"title": "The complete reference", "pdf": "assets/report.pdf", "pages": "book-pages.json"},
  "affiliate": false
}
```

Required fields: `schemaVersion`, `draft`, `title`, `excerpt`, `date`, and `category`. A published project also needs its `report.md` file unless `report` names another file.

The folder name determines the URL. Keep it lowercase with hyphens and keep it stable after publishing. `date` is the report's publication date, not automatically the object's release date. `updated` is optional; it moves updated work appropriately in the indexes.

Empty optional sections stay hidden. `cover` may be empty. `parts`, `setImages`, `visuals`, `sources`, `downloads`, and `timeline` can be empty arrays. `book` can be `null`. No unfinished placeholder sections are shown to readers.

## A complete cards.json example

```json
[
  {
    "id": "001",
    "title": "The first documented object",
    "number": "001",
    "part": "part-1",
    "front": "assets/scans/001-front.jpg",
    "back": "assets/scans/001-back.jpg",
    "note": "State the variant, date evidence, and any specimen limitations.",
    "tags": ["Regular", "Green"],
    "report": "cards/001.md",
    "sources": [
      {"title": "Original source", "url": "https://example.com/replace-with-real-source", "note": "What the source proves."}
    ]
  },
  {
    "id": "002",
    "title": "The second documented object",
    "number": "002",
    "part": "part-2",
    "front": "assets/scans/002-front.jpg",
    "back": "",
    "note": "A reverse has not been obtained.",
    "tags": ["Foil"],
    "sources": []
  }
]
```

Only `id`, `title`, and `front` are always required. If the project defines parts, each object needs a matching `part`. Without parts, omit that field. Back scans and object-specific writing are optional. A missing back does not produce a fake reverse or a broken flip button.

The catalog automatically gets part selectors, text search, tag filters, front/back flipping, pagination, and a separate page for every record. Use any kind of object: cards, figures, packaging, game cartridges, magazines, or other collectibles. This system does not invent historical claims or card lists.

## Images, links, and writing

Use paths relative to the project folder, starting with `assets/`. Use forward slashes, even on Windows. Actual filenames and capitalization must match.

In `report.md` or an object's Markdown file:

```markdown
## The original object

Explain the evidence in your own words.

![Original front scan](assets/scans/001-front.jpg)

[Read the primary source](https://example.com/replace-with-real-source)

[Download the research PDF](assets/report.pdf)
```

Those asset links are rewritten automatically to the project's public location. Markdown supports headings, lists, tables, links, and images. It does not execute custom JavaScript or JSX. External source links may use HTTP or HTTPS. Other site pages can be linked with paths such as `/pikachu/P054`.

## Research graphics, when you choose to add them

Existing standalone research graphics are still withheld. Each project's `visuals` list is its reserved space for future completed material:

```json
"visuals": [
  {
    "title": "Variant comparison",
    "src": "assets/variant-comparison.png",
    "alt": "Describe the differences shown in the comparison",
    "caption": "Source, research date, and limitations."
  }
]
```

Set images are supplied by you as finished PNG, SVG, WebP, or other browser-supported images. The site displays and organizes them; it does not automatically create a historically verified montage from a checklist. Optional thumbnails keep large SVG or PNG originals from slowing down normal browsing.

## A full book reader

A PDF alone is enough:

```json
"book": {"title": "Your reference book", "pdf": "assets/report.pdf"}
```

The site provides an embedded PDF and an original-file link. PDF display depends on the browser; the original-file link remains available.

For a searchable page-by-page reader like the Carddass book, include `book-pages.json` and the actual page images:

```json
[
  {"title": "Introduction", "image": "assets/pages/001.webp", "text": "The complete text for this page."},
  {"title": "The first release", "image": "assets/pages/002.webp", "text": "The complete text for the next page."}
]
```

Set `"pages": "book-pages.json"` inside `book`. Array order determines page numbers. Page images, extracted text, and the PDF should be prepared with the finished report; no PDF conversion or OCR runs during deployment. This keeps Vercel builds portable without extra system software.

## Timeline entries

The timeline accepts honest date labels, including approximate or unresolved dates:

```json
"timeline": [
  {"date": "Date supported by the source", "title": "What happened", "text": "Evidence and any dating limits."}
]
```

## Commands and generated files

| Command | What it does |
| --- | --- |
| `npm run new-project -- your-project-name` | Creates a complete unpublished folder |
| `npm run dev` | Prepares projects, validates the site, starts the development server, watches project edits |
| `npm run check` | Validates projects, their files, and the existing archives |
| `npm run build` | Prepares everything and makes the production build |
| `npm run start` | Serves the already-built site |
| `npm run test:content` | Runs content-publishing behavior tests |

`public/_projects/` and `src/data/projects.generated.json` are generated by the site. Do not edit either to add a report. The single source of truth is your folder under `content/projects/`.

The original Pikachu and Carddass archives remain available. Existing Markdown stories under `content/reports/` also still work. KFC has been migrated into `content/projects/1998-kfc-pokemon/` as a real working example. Its old URLs redirect to its new project and object pages.
