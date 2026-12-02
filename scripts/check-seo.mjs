// Source-level SEO gate for blog posts (runs in npm run check). Rules: docs/SEO-PLAYBOOK.md
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { searchTitle, searchDescription, TITLE_MAX, DESCRIPTION_MAX, plainText } from "../src/lib/blog-seo.mjs";
import { topicsForPost } from "../src/lib/blog-topics.mjs";

const fold = (text) => plainText(text).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ");
const dir = path.join(process.cwd(), "content", "blog");
const failures = [];
const warnings = [];
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.mdx?$/.test(f) && f.toLowerCase() !== "readme.md") : [];
const posts = files.map((f) => ({ slug: f.replace(/\.mdx?$/, ""), ...matter(fs.readFileSync(path.join(dir, f), "utf8")) })).filter((p) => p.data.draft !== true);
const slugs = new Set(posts.map((p) => p.slug));
const inbound = new Map(posts.map((p) => [p.slug, 0]));

for (const { slug, data, content } of posts) {
  const fail = (msg) => failures.push(`${slug}: ${msg}`);
  const post = { title: data.title || "", description: data.description || "", seoTitle: data.seoTitle, seoDescription: data.seoDescription, tags: data.tags || [] };
  const title = searchTitle(post);
  const desc = searchDescription(post);
  if (!data.seoTitle && data.title.length + 16 > TITLE_MAX) warnings.push(`${slug}: no seoTitle; search title auto-shortened to "${title}". Write a seoTitle aimed at the target query.`);
  if (!data.seoDescription && post.description.length > DESCRIPTION_MAX) warnings.push(`${slug}: no seoDescription; auto-shortened to ${desc.length} chars.`);
  if (title.length > TITLE_MAX) fail(`search title is ${title.length} chars (max ${TITLE_MAX}); add or shorten seoTitle.`);
  if (desc.length > DESCRIPTION_MAX) fail(`meta description is ${desc.length} chars (max ${DESCRIPTION_MAX}); add or shorten seoDescription.`);
  if (desc.length < 70) fail(`meta description is ${desc.length} chars (min 70).`);
  if (!Array.isArray(data.keywords) || !data.keywords.length) fail("needs keywords: the first is the target search query.");
  else if (!fold(`${title} ${desc} ${data.title}`).includes(fold(String(data.keywords[0]).split(" ").slice(0, 2).join(" "))))
    warnings.push(`${slug}: target query "${data.keywords[0]}" does not appear in the title or description.`);
  if (!data.heroImage) fail("needs a heroImage (social previews and image search).");
  else if (!data.heroAlt) fail("needs heroAlt text describing the hero image.");
  if (!topicsForPost(post).length) fail("is not in any topic hub (src/lib/blog-topics.mjs); add a hub tag so it is not an orphan.");
  for (const m of content.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)) if (!m[1].trim()) fail(`image ${m[2]} has no alt text.`);
  const h2 = (content.match(/^## /gm) || []).length;
  if (h2 < 2) warnings.push(`${slug}: only ${h2} H2 sections; long posts should be split into question-style sections.`);
  if (/^# /m.test(content.replace(/^```[\s\S]*?^```/gm, ""))) fail("uses a Markdown H1 (#); the page title is the only H1.");
  const outbound = new Set();
  for (const m of content.matchAll(/\]\((?:https:\/\/(?:www\.)?satoshifinds\.org)?\/blog\/([a-z0-9-]+)\/?(?:[#?][^)]*)?\)/g)) if (slugs.has(m[1]) && m[1] !== slug) outbound.add(m[1]);
  for (const target of outbound) inbound.set(target, inbound.get(target) + 1);
  if (!outbound.size) warnings.push(`${slug}: links to no other post; add 2+ contextual internal links.`);
}
for (const [slug, n] of inbound) if (!n) warnings.push(`${slug}: no other post links to it in body text (it is still reachable from /blog and its hub).`);

if (warnings.length) console.warn(`SEO warnings (${warnings.length}):\n  ${warnings.join("\n  ")}`);
if (failures.length) { console.error(`SEO check failed (${failures.length}):\n  ${failures.join("\n  ")}`); process.exit(1); }
console.log(`SEO: ${posts.length} published/scheduled posts pass title, description, hero, alt-text and hub checks.`);
