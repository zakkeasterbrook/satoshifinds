#!/usr/bin/env node
// Validate the narrow EPN product-photo exception; ordinary editorial image rules are unchanged.
import fs from "node:fs";
import path from "node:path";
import { parseBlock } from "../src/lib/blog-embeds.mjs";
import { productPhotoRegistryProblems } from "../src/lib/product-photos-core.mjs";

const registryPath = path.join(process.cwd(), "data", "product-photos.json");
let registry;
try {
  registry = JSON.parse(fs.readFileSync(registryPath, "utf8"));
} catch (error) {
  console.error(`Product photos: cannot read data/product-photos.json: ${error.message}`);
  process.exit(1);
}

const failures = productPhotoRegistryProblems(registry);
const known = new Map();
for (const photo of Array.isArray(registry.photos) ? registry.photos : []) {
  if (!photo || typeof photo !== "object") continue;
  for (const id of [photo.id, ...(Array.isArray(photo.aliases) ? photo.aliases : [])]) {
    if (typeof id === "string") known.set(id, photo.id);
  }
}

let galleries = 0;
const blogDirectory = path.join(process.cwd(), "content", "blog");
if (fs.existsSync(blogDirectory)) {
  for (const name of fs.readdirSync(blogDirectory).filter((file) => /\.(?:md|mdx)$/i.test(file) && file.toLowerCase() !== "readme.md")) {
    const content = fs.readFileSync(path.join(blogDirectory, name), "utf8");
    for (const match of content.matchAll(/^```product-gallery\s*\n([\s\S]*?)^```\s*$/gm)) {
      galleries += 1;
      const data = parseBlock(match[1]);
      const ids = (data.ids || data.id || "").split(/[,\s]+/).filter(Boolean);
      if (ids.length === 0) failures.push(`${name}: product-gallery needs at least one registered product id.`);
      const seen = new Set();
      for (const id of ids) {
        if (!known.has(id)) {
          failures.push(`${name}: product-gallery references unknown product-photo id "${id}".`);
          continue;
        }
        const canonical = known.get(id);
        if (seen.has(canonical)) failures.push(`${name}: product-gallery repeats ${canonical} through an id or alias.`);
        seen.add(canonical);
      }
    }
  }
}

if (failures.length) {
  console.error("Product-photo check failed:\n" + failures.map((failure) => `  - ${failure}`).join("\n"));
  process.exit(1);
}

const counts = registry.photos.reduce((result, photo) => {
  const kind = photo.sourceKind || "ebay-catalog";
  result[kind] = (result[kind] || 0) + 1;
  return result;
}, {});
console.log(`Product photos: ${registry.photos.length} approved record(s), ${counts["ebay-catalog"] || 0} catalog and ${counts["ebay-tool-listing"] || 0} tool-listing; ${galleries} article gallery block(s) validated.`);
