// Article image blocks for blog Markdown (docs/ARTICLE-IMAGES.md).
//
//   ```article-hero            one large lead image, loaded with priority
//   src: /images/blog/<slug>/lead.jpg
//   alt: What the photo shows, for screen readers.
//   caption: Optional sentence under the photo.
//   credit: Photo by Jane Doe, CC BY 4.0
//   source: https://commons.wikimedia.org/wiki/File:Example.jpg
//   width: 1600
//   height: 1067
//   ```
//
//   ```figure                  inline image with caption and required credit
//   (same keys as article-hero)
//   ```
//
//   ```gallery                 2 to 8 images in a responsive grid
//   title: Optional heading
//
//   src: /images/blog/<slug>/one.jpg
//   alt: ...
//   credit: ...
//
//   src: /images/blog/<slug>/two.jpg
//   alt: ...
//   credit: ...
//   ```
//
// width/height may be left out when the file is in data/image-rights.json
// (the ledger already records them). Images are local files only.

export const IMAGE_BLOCK_KINDS = ["article-hero", "figure", "gallery"];
export const GALLERY_MIN = 2;
export const GALLERY_MAX = 8;
const KEYS = new Set(["src", "alt", "caption", "credit", "source", "width", "height", "title"]);

function parseGroup(lines) {
  const out = {};
  let key = null;
  for (const raw of lines) {
    const m = raw.match(/^([a-z_]+):\s?(.*)$/);
    if (m) {
      key = m[1];
      out[key] = m[2].trim();
    } else if (key && raw.trim()) {
      out[key] += ` ${raw.trim()}`;
    }
  }
  return out;
}

/** { title?, images: [{ src, alt, caption?, credit, source?, width?, height? }], unknown: [] } */
export function parseImageBlock(kind, body) {
  const lines = String(body || "").split("\n");
  if (kind !== "gallery") {
    const group = parseGroup(lines);
    return { images: [toImage(group)], unknown: Object.keys(group).filter((k) => !KEYS.has(k) || k === "title") };
  }
  const groups = [];
  let current = [];
  for (const line of lines) {
    if (!line.trim()) {
      if (current.length) groups.push(current);
      current = [];
    } else current.push(line);
  }
  if (current.length) groups.push(current);
  const parsed = groups.map(parseGroup);
  let title;
  const images = [];
  const unknown = [];
  for (const group of parsed) {
    for (const k of Object.keys(group)) if (!KEYS.has(k)) unknown.push(k);
    if (!group.src && group.title !== undefined) {
      title = group.title;
      continue;
    }
    if (group.title !== undefined && !title) title = group.title;
    images.push(toImage(group));
  }
  return { title, images, unknown };
}

function toImage(group) {
  const num = (v) => (v && /^\d{2,5}$/.test(String(v).trim()) ? Number(v) : undefined);
  return {
    src: (group.src || "").trim(),
    alt: (group.alt || "").trim(),
    caption: (group.caption || "").trim() || undefined,
    credit: (group.credit || "").trim(),
    source: (group.source || "").trim() || undefined,
    width: num(group.width),
    height: num(group.height),
  };
}

/** Every image block in a Markdown string: [{ kind, title?, images, unknown }]. */
export function findImageBlocks(markdown) {
  const found = [];
  for (const m of String(markdown || "").matchAll(/^```(article-hero|figure|gallery)\s*\n([\s\S]*?)^```\s*$/gm)) {
    found.push({ kind: m[1], ...parseImageBlock(m[1], m[2]) });
  }
  return found;
}

/** Fill width/height from the image ledger (Map of file -> { width, height }). */
export function withLedgerSize(image, ledger) {
  const entry = ledger?.get?.(image.src);
  return {
    ...image,
    width: image.width || entry?.width,
    height: image.height || entry?.height,
  };
}

/** Build-time problems with a post's image blocks (empty list = fine). */
export function articleImageProblems(markdown, name = "post", ledger) {
  const problems = [];
  const blocks = findImageBlocks(markdown);
  const heroes = blocks.filter((b) => b.kind === "article-hero").length;
  if (heroes > 1) problems.push(`${name}: use at most one article-hero block.`);
  for (const block of blocks) {
    const label = `${name}: ${block.kind} block`;
    if (block.unknown.length) problems.push(`${label} has unknown key(s) ${[...new Set(block.unknown)].join(", ")}. Use src, alt, caption, credit, source, width and height${block.kind === "gallery" ? " (and title)" : ""}.`);
    if (block.kind === "gallery" && (block.images.length < GALLERY_MIN || block.images.length > GALLERY_MAX)) {
      problems.push(`${label} needs ${GALLERY_MIN} to ${GALLERY_MAX} images; it has ${block.images.length}.`);
    }
    for (const raw of block.images) {
      const image = withLedgerSize(raw, ledger);
      const id = image.src || "(no src)";
      if (!image.src) problems.push(`${label} is missing src.`);
      else if (!image.src.startsWith("/") || image.src.startsWith("//")) problems.push(`${label} ${id}: src must be a local file under /public (download a licensed copy; no hotlinking).`);
      else if (ledger && image.src.startsWith("/images/blog/") && !ledger.has(image.src)) problems.push(`${label} ${id} is not in the image ledger (data/image-rights.json).`);
      if (!image.alt) problems.push(`${label} ${id} needs alt text.`);
      if (!image.credit) problems.push(`${label} ${id} needs credit text (who made the image and its licence).`);
      if (image.source && !/^https:\/\//.test(image.source)) problems.push(`${label} ${id}: source must be an https URL.`);
      if (!image.width || !image.height) problems.push(`${label} ${id} needs width and height (or a ledger entry that records them) so the page does not shift.`);
    }
  }
  return problems;
}
