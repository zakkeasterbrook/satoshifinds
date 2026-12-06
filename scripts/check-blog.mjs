import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { resolveAffiliatePlaceholders } from "../src/lib/affiliates-core.mjs";
import { parseBlogCategory } from "../src/lib/categories-core.mjs";
import { parseGiftAges, parseGiftBudgets } from "../src/lib/gifts.mjs";
import { parseEbayBuy } from "../src/lib/ebay-buy.mjs";
import { parseEbayItems } from "../src/lib/article-buy.mjs";
import { articleImageProblems } from "../src/lib/article-images.mjs";
import { findBrokenInternalBlogLinks } from "../src/lib/blog-links.mjs";
import { embedProblems, findEmbeds } from "../src/lib/blog-embeds.mjs";
import { giftCatalogueProblems, giftProductProblems } from "../src/lib/gift-products.mjs";
const imageLedgerMap = new Map(JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "image-rights.json"), "utf8")).images.map((entry) => [entry.file, entry]));

const directory = path.join(process.cwd(), "content", "blog");
if (!fs.existsSync(directory)) {
  console.log("Blog: no content/blog folder yet.");
  process.exit(0);
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const reserved = new Set(["tag", "rss", "feed", "readme"]);
const failures = [];
const giftCatalogue = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "gift-products.json"), "utf8"));
const imageLedger = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "image-rights.json"), "utf8"));
failures.push(...giftCatalogueProblems(giftCatalogue, imageLedger.images));
const warnings = [];
const videoLedgerPath = path.join(process.cwd(), "data", "videos.json");
const videoLedger = fs.existsSync(videoLedgerPath) ? JSON.parse(fs.readFileSync(videoLedgerPath, "utf8")) : { videos: [] };
const slugs = new Set();

function realDate(value) {
  if (typeof value !== "string" || !DATE.test(value) || Number.isNaN(Date.parse(`${value}T12:00:00Z`))) return false;
  const [year, month, day] = value.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day;
}

for (const name of fs.readdirSync(directory)) {
  if (!/\.(md|mdx)$/i.test(name) || name.toLowerCase() === "readme.md") continue;
  const file = path.join(directory, name);
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const slug = name.replace(/\.(md|mdx)$/i, "");
  if (reserved.has(slug) || !SLUG.test(slug)) failures.push(`${name}: invalid or reserved slug.`);
  if (slugs.has(slug)) failures.push(`${name}: duplicate slug ${slug}.`);
  slugs.add(slug);
  for (const key of ["title", "description", "date"]) {
    if (typeof data[key] !== "string" || !data[key].trim()) failures.push(`${name}: ${key} must be a nonempty quoted string.`);
  }
  if (data.date && !realDate(data.date)) failures.push(`${name}: date must be a real YYYY-MM-DD date.`);
  if (data.updated != null && data.updated !== "" && !realDate(data.updated)) failures.push(`${name}: updated must be a real YYYY-MM-DD date.`);
  for (const field of ["tags", "keywords"]) {
    if (data[field] != null && (!Array.isArray(data[field]) || data[field].some((item) => typeof item !== "string"))) {
      failures.push(`${name}: ${field} must be a list of strings.`);
    }
  }
  try {
    parseBlogCategory(data.category, name);
  } catch (error) {
    failures.push(error.message);
  }
  if (data.heroImage) {
    const src = data.heroImage;
    if (typeof src !== "string" || (!src.startsWith("/") && !src.startsWith("https://"))) {
      failures.push(`${name}: heroImage must be a /public path or an https URL.`);
    } else if (src.startsWith("/") && !src.startsWith("//")) {
      const hero = path.join(process.cwd(), "public", src.replace(/^\/+/, ""));
      if (!fs.existsSync(hero) || fs.statSync(hero).size === 0) failures.push(`${name}: missing heroImage ${src}`);
    }
  }
  try {
    resolveAffiliatePlaceholders(content, { source: name });
  } catch (error) {
    failures.push(error.message);
  }
  // Media: every post should carry a hero, inline images and at least one video (docs/NEWS-ARTICLES.md).
  failures.push(...embedProblems(content, videoLedger, name));
  failures.push(...giftProductProblems(content, giftCatalogue.products, name));
  if (!data.draft) {
    const inline = (content.match(/!\[[^\]]*\]\(/g) || []).length;
    const vids = findEmbeds(content).filter((e) => e.kind === "youtube").length;
    if (!data.heroImage) warnings.push(`${name}: no heroImage.`);
    if (inline < 2) warnings.push(`${name}: only ${inline} inline image(s); aim for 2-4 (photos via the licence pipeline, or charts/diagrams).`);
    if (!vids) warnings.push(`${name}: no YouTube video embedded.`);
  }
  try {
    parseGiftAges(data.giftAges, name);
    parseGiftBudgets(data.giftBudgets, name);
  } catch (error) {
    failures.push(error.message);
  }
  try {
    parseEbayBuy(data.ebayBuy, name);
  } catch (error) {
    failures.push(error.message);
  }
  try {
    for (const item of parseEbayItems(data.ebayItems, name)) {
      if (item.image && !fs.existsSync(path.join(process.cwd(), "public", item.image))) {
        failures.push(`${name}: ebayItems image ${item.image} does not exist under public/.`);
      }
    }
  } catch (error) {
    failures.push(error.message);
  }
  failures.push(...articleImageProblems(content, name, imageLedgerMap));
}


const posts = [];
for (const name of fs.readdirSync(directory)) {
  if (!/\.(md|mdx)$/i.test(name) || name.toLowerCase() === "readme.md") continue;
  const { content } = matter(fs.readFileSync(path.join(directory, name), "utf8"));
  posts.push({ name, content });
}
for (const post of posts) {
  failures.push(...findBrokenInternalBlogLinks(post.content, slugs, post.name));
}

if (warnings.length) console.warn("\nBlog media warnings (not blocking):\n" + warnings.map((w) => "  - " + w).join("\n") + "\n");

if (failures.length) {
  console.error("\nBlog content needs attention:\n" + failures.join("\n") + "\n");
  process.exit(1);
}

console.log(`Blog ready: ${slugs.size} post file${slugs.size === 1 ? "" : "s"} validated (drafts and scheduled posts included).`);
