// Generated sections for /llms.txt. Pure so node --test can cover it.
import { getPriceGuides, isPriceGuide } from "./price-guides.mjs";

const DESCRIPTION_MAX = 170;

function oneLine(text) {
  return String(text || "").replace(/\s+/g, " ").trim();
}

function clip(text, max = DESCRIPTION_MAX) {
  const value = oneLine(text);
  if (value.length <= max) return value;
  const cut = value.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length).replace(/[,;:.\s]+$/, "")}…`;
}

function line(post, origin) {
  const href = new URL(`/blog/${post.slug}`, origin).href;
  const date = post.updated || post.date;
  return `- [${oneLine(post.title)}](${href}): ${clip(post.description)}${date ? ` Updated ${date}.` : ""}`;
}

/** "## Price guides" and "## Guides and articles" sections, newest first. */
export function llmsGeneratedSections(posts, origin) {
  const guides = getPriceGuides(posts);
  const others = posts
    .filter((post) => !isPriceGuide(post))
    .sort((a, b) => (b.date || "").localeCompare(a.date || "") || (a.title || "").localeCompare(b.title || ""));
  const sections = [];
  if (guides.length) {
    sections.push(`## Price guides\n\nEvery guide below prices a specific card, set or product with dated sold prices, the source named beside each figure.\n\n${guides.map((post) => line(post, origin)).join("\n")}`);
  }
  if (others.length) {
    sections.push(`## Guides and articles\n\n${others.map((post) => line(post, origin)).join("\n")}`);
  }
  return sections.join("\n\n");
}

/** Hand-written intro (base) followed by the generated sections, ending with the site info block. */
export function buildLlmsTxt(base, posts, origin) {
  const marker = "## Site information";
  const index = base.indexOf(marker);
  const head = (index === -1 ? base : base.slice(0, index)).trimEnd();
  const tail = index === -1 ? "" : base.slice(index).trimEnd();
  const generated = llmsGeneratedSections(posts, origin);
  return [head, generated, tail].filter(Boolean).join("\n\n") + "\n";
}
