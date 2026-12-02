// Pure helpers for blog search metadata, headings/TOC and FAQ schema.
// Shared by the post page, BlogMarkdown and scripts/check-seo.mjs.

export const BRAND_SUFFIX = " | Satoshi Finds";
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 155;

/** Shortens a headline to fit: cut at ":", "—", "(" or "?" first, then at a word boundary. */
export function shortTitle(title, max = TITLE_MAX) {
  if (title.length <= max) return title;
  for (const sep of [":", " — ", " – ", " (", "?"]) {
    const i = title.indexOf(sep);
    if (i >= 20 && i + (sep === "?" ? 1 : 0) <= max) return title.slice(0, i + (sep === "?" ? 1 : 0)).trim();
  }
  return `${title.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/** Shortens a description to fit: whole sentences first, then a word boundary. */
export function shortDescription(text, max = DESCRIPTION_MAX) {
  if (text.length <= max) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) || [];
  let out = "";
  for (const sentence of sentences) {
    if ((out + sentence).trim().length > max) break;
    out += sentence;
  }
  if (out.trim().length >= 70) return out.trim();
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[,;:]$/, "")}…`;
}

/** The <title> for a post: seoTitle (or a shortened title) plus the brand when it still fits in 60 chars. */
export function searchTitle(post) {
  const base = post.seoTitle || shortTitle(post.title);
  return base.length + BRAND_SUFFIX.length <= TITLE_MAX ? `${base}${BRAND_SUFFIX}` : base;
}

export function searchDescription(post) {
  return post.seoDescription || shortDescription(post.description);
}

/** Plain text of a Markdown inline string (links, emphasis, code removed). */
export function plainText(markdown) {
  return String(markdown)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`~]/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function headingSlug(text) {
  return plainText(text)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "section";
}

/** Returns a function that hands out unique ids in document order (same order the renderer sees). */
export function headingIdFactory() {
  const used = new Map();
  return (text) => {
    const base = headingSlug(text);
    const n = used.get(base) || 0;
    used.set(base, n + 1);
    return n ? `${base}-${n + 1}` : base;
  };
}

/** H2/H3 headings outside code fences, with the ids the renderer gives them. */
export function extractHeadings(markdown) {
  const nextId = headingIdFactory();
  const out = [];
  let fenced = false;
  for (const line of String(markdown).split("\n")) {
    if (/^```/.test(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    const m = line.match(/^(#{2,6})\s+(.+?)\s*#*\s*$/);
    if (!m) continue;
    const text = plainText(m[2]);
    const id = nextId(m[2]);
    if (m[1].length <= 3) out.push({ level: m[1].length, text, id });
  }
  return out;
}

/** Long posts get a table of contents: at least this many H2 sections. */
export const TOC_MIN_SECTIONS = 4;
export function tocHeadings(markdown) {
  const all = extractHeadings(markdown);
  return all.filter((h) => h.level === 2).length >= TOC_MIN_SECTIONS ? all.filter((h) => h.level === 2) : [];
}

/**
 * Question headings (H2/H3 ending in "?") and the prose under them, as FAQ entries.
 * Only text already on the page is used. Returns [] when there are fewer than two.
 */
export function faqFromMarkdown(markdown) {
  const lines = String(markdown).split("\n");
  const faqs = [];
  let fenced = false;
  for (let i = 0; i < lines.length; i += 1) {
    if (/^```/.test(lines[i])) { fenced = !fenced; continue; }
    if (fenced) continue;
    const m = lines[i].match(/^#{2,3}\s+(.+\?)\s*$/);
    if (!m) continue;
    const answer = [];
    let inFence = false;
    for (let j = i + 1; j < lines.length && !/^#{1,3}\s/.test(lines[j]); j += 1) {
      if (/^```/.test(lines[j])) { inFence = !inFence; continue; }
      if (inFence || /^\s*\|/.test(lines[j]) || /^!\[/.test(lines[j].trim())) continue;
      if (lines[j].trim()) answer.push(lines[j].replace(/^\s*(?:[-*]|\d+\.)\s+/, ""));
      else if (answer.length && answer.join(" ").length > 200) break;
    }
    const text = plainText(answer.join(" "));
    if (text.length >= 40) faqs.push({ question: plainText(m[1]), answer: text.length > 1200 ? `${text.slice(0, 1197).replace(/\s+\S*$/, "")}…` : text });
  }
  return faqs.length >= 2 ? faqs : [];
}

export function wordCount(markdown) {
  return plainText(String(markdown).replace(/^```[\s\S]*?^```\s*$/gm, "")).split(/\s+/).filter(Boolean).length;
}
