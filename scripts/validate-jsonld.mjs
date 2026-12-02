#!/usr/bin/env node
/**
 * Parse application/ld+json from sampled built HTML and check the shapes
 * changed in the SEO structured-data work.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(process.cwd(), ".next/server/app");

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (entry.name.endsWith(".html")) files.push(full);
  }
  return files;
}

function extractJsonLd(html) {
  const blocks = [];
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  for (const match of html.matchAll(re)) {
    try {
      blocks.push(JSON.parse(match[1].replace(/\\u003c/g, "<")));
    } catch (error) {
      blocks.push({ __parseError: String(error), raw: match[1].slice(0, 200) });
    }
  }
  return blocks;
}

function typesIn(value, found = new Set()) {
  if (!value || typeof value !== "object") return found;
  if (Array.isArray(value)) {
    for (const item of value) typesIn(item, found);
    return found;
  }
  if (typeof value["@type"] === "string") found.add(value["@type"]);
  if (Array.isArray(value["@type"])) for (const item of value["@type"]) found.add(item);
  if (Array.isArray(value["@graph"])) for (const item of value["@graph"]) typesIn(item, found);
  for (const nested of Object.values(value)) {
    if (nested && typeof nested === "object") typesIn(nested, found);
  }
  return found;
}

function hasLogo(block) {
  const nodes = block["@graph"] ? block["@graph"] : [block];
  return nodes.some((node) => {
    if (!node || typeof node !== "object") return false;
    if (node["@type"] === "Organization" && node.logo?.url) return true;
    if (node.publisher?.logo?.url || node.publisher?.logo?.["@type"] === "ImageObject") return true;
    return false;
  });
}

function posix(rel) {
  return rel.split(path.sep).join("/");
}

const errors = [];
const summary = {
  files: 0,
  withJsonLd: 0,
  blocks: 0,
  product: [],
  creativeWork: 0,
  organization: 0,
  website: 0,
  searchAction: 0,
  breadcrumb: 0,
  articleLogo: 0,
  articleMissingLogo: [],
  pikachuP004: false,
  carddassCharizard: false,
  parseErrors: [],
};

const files = await walk(ROOT);
summary.files = files.length;

for (const file of files) {
  const html = await readFile(file, "utf8");
  const rel = posix(path.relative(ROOT, file));
  const blocks = extractJsonLd(html);
  if (blocks.length) summary.withJsonLd += 1;
  summary.blocks += blocks.length;
  for (const block of blocks) {
    if (block.__parseError) {
      summary.parseErrors.push({ file: rel, error: block.__parseError });
      errors.push(`Parse error in ${rel}: ${block.__parseError}`);
      continue;
    }
    const types = typesIn(block);
    if (types.has("Product")) summary.product.push(rel);
    if (types.has("CreativeWork")) summary.creativeWork += 1;
    if (types.has("Organization")) summary.organization += 1;
    if (types.has("WebSite")) {
      summary.website += 1;
      const nodes = block["@graph"] ? block["@graph"] : [block];
      if (nodes.some((node) => typesIn(node).has("SearchAction"))) {
        summary.searchAction += 1;
      }
    }
    if (types.has("BreadcrumbList")) summary.breadcrumb += 1;
    if (types.has("Article") || types.has("BlogPosting")) {
      if (hasLogo(block)) summary.articleLogo += 1;
      else summary.articleMissingLogo.push(rel);
    }
    const text = JSON.stringify(block);
    if (text.includes("/pikachu/P004")) summary.pikachuP004 = true;
    if (text.includes("/carddass/charizard-title")) summary.carddassCharizard = true;
  }

  if ((rel === "pikachu.html" || rel.endsWith("/pikachu.html")) && !rel.includes("blog/")) {
    if (!html.includes("/pikachu/P004")) {
      errors.push("Pikachu hub HTML is missing an inlink to /pikachu/P004");
    }
  }
  if (rel.includes("carddass/catalog") && !html.includes("/carddass/charizard-title")) {
    errors.push("Carddass catalog HTML is missing an inlink to /carddass/charizard-title");
  }
}

if (summary.product.length) {
  errors.push(`Product JSON-LD still present on: ${summary.product.join(", ")}`);
}
if (summary.parseErrors.length) {
  errors.push(`${summary.parseErrors.length} JSON-LD blocks failed to parse`);
}
if (!summary.organization || !summary.website) {
  errors.push("Missing sitewide Organization or WebSite JSON-LD in built HTML");
}
if (summary.searchAction) {
  errors.push("WebSite JSON-LD unexpectedly includes SearchAction");
}
if (summary.articleMissingLogo.length) {
  errors.push(`Article/BlogPosting publisher is missing a logo on: ${summary.articleMissingLogo.join(", ")}`);
}

console.log(JSON.stringify(summary, null, 2));
if (errors.length) {
  console.error(errors.map((item) => `ERROR: ${item}`).join("\n"));
  process.exit(1);
}
console.log("JSON-LD validation passed.");
