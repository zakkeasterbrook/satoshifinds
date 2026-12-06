#!/usr/bin/env node
// Build gate: every image under public/images/blog must have a complete entry in data/image-rights.json,
// the file hash must match, third-party images must carry an allowed commercial-use licence, and
// every blog post that embeds an image from /images/blog/ must use a ledgered file.
import fs from "node:fs";
import path from "node:path";
import {
  readLedger,
  walkImages,
  toPublicPath,
  sha256,
  entryProblems,
  auctionCreditedCountProblems,
  isOfficialPokemonTcgImageSrc,
  isRemoteOfficialCardFile,
  officialProductPageProblems,
  officialProductUseProblems,
} from "../src/lib/image-ledger.mjs";

const failures = [];
const ledger = readLedger();
const byFile = new Map();
const bySrc = new Map();
for (const e of ledger.images) {
  if (byFile.has(e.file)) failures.push(`${e.file}: duplicate ledger entry.`);
  byFile.set(e.file, e);
  if (e.src) bySrc.set(e.src, e);
}

const lookup = (ref) => byFile.get(ref) || bySrc.get(ref);
const validated = new Set();

for (const abs of walkImages()) {
  const file = toPublicPath(abs);
  const e = byFile.get(file);
  if (!e) { failures.push(`${file}: NOT in data/image-rights.json. Add it with scripts/find-images.mjs promote (third-party) or scripts/make-charts.mjs / make-diagrams.mjs (original). See docs/IMAGE-PLAYBOOK.md.`); continue; }
  failures.push(...entryProblems(e));
  validated.add(e);
  if (e.sha256 && e.sha256 !== sha256(abs)) failures.push(`${file}: file changed since it was ledgered (sha256 mismatch). Re-verify the licence and update the entry.`);
}

for (const e of ledger.images) {
  if (validated.has(e)) continue;
  failures.push(...entryProblems(e));
  validated.add(e);
  // Official identification images may live only at images.pokemontcg.io.
  // Any other ledger entry must have a file under public/.
  if (!isRemoteOfficialCardFile(e) || (e.file && String(e.file).startsWith("/") && !isOfficialPokemonTcgImageSrc(e.file))) {
    if (!fs.existsSync(path.join(process.cwd(), "public", e.file || ""))) {
      failures.push(`${e.file}: ledger entry has no file in public/.`);
    }
  }
}

failures.push(...auctionCreditedCountProblems(ledger.images));

// Posts may only embed ledgered images from /images/blog/, or a ledgered official pokemontcg.io card image.
const blogDir = path.join(process.cwd(), "content", "blog");
if (fs.existsSync(blogDir)) {
  for (const name of fs.readdirSync(blogDir).filter((n) => /\.(md|mdx)$/i.test(n))) {
    const src = fs.readFileSync(path.join(blogDir, name), "utf8");
    for (const m of src.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)) {
      const ref = m[1];
      if (/^https?:/i.test(ref)) {
        const official = isOfficialPokemonTcgImageSrc(ref) ? lookup(ref) : undefined;
        if (!official || official.kind !== "official-card-image") {
          failures.push(`${name}: embeds remote image ${ref}. Download a licensed copy instead (no hotlinking).`);
        }
      } else {
        const entry = lookup(ref);
        if (!entry) failures.push(`${name}: embeds ${ref} which is not in the image ledger.`);
        else if (entry.kind === "official-product-render") failures.push(...officialProductUseProblems(entry, name));
      }
    }
    for (const gallery of src.matchAll(/^```photo-gallery\s*\n([\s\S]*?)^```\s*$/gm)) {
      const files = gallery[1].match(/^files:\s*(.+)$/m)?.[1].split(/[,\s]+/).filter(Boolean) || [];
      if (!files.length) failures.push(`${name}: photo-gallery needs ledgered files.`);
      for (const file of files) {
        const entry = lookup(file);
        if (!entry) failures.push(`${name}: photo-gallery image ${file} is not in the image ledger.`);
        else if (entry.kind === "official-product-render") failures.push(...officialProductUseProblems(entry, name));
      }
    }
    const hero = src.match(/^heroImage:\s*["']?([^"'\n]+)/m);
    if (hero) {
      const heroRef = hero[1].trim();
      const entry = lookup(heroRef);
      if (heroRef.startsWith("/images/blog/") && !entry) failures.push(`${name}: heroImage ${heroRef} is not in the image ledger.`);
      if (entry?.kind === "official-card-image") failures.push(`${name}: heroImage ${heroRef} is an official-card-image. Official card art is only for identifying the card discussed, never the hero.`);
      if (entry?.kind === "official-product-render") failures.push(...officialProductUseProblems(entry, name));
    }
  }
}

// official-product-render must be attached to the post whose frontmatter product matches exactly.
const postSource = new Map();
if (fs.existsSync(blogDir)) {
  for (const name of fs.readdirSync(blogDir).filter((n) => /\.(md|mdx)$/i.test(n))) {
    postSource.set(name.replace(/\.(md|mdx)$/i, ""), fs.readFileSync(path.join(blogDir, name), "utf8"));
  }
}
for (const e of ledger.images) {
  if (e.kind !== "official-product-render") continue;
  const slug = e.post && String(e.post).trim();
  failures.push(...officialProductPageProblems(e, slug && postSource.has(slug) ? postSource.get(slug) : null));
}

if (failures.length) {
  console.error("Image rights check failed:\n" + failures.map((f) => "  - " + f).join("\n"));
  process.exit(1);
}
console.log(`Image rights: ${byFile.size} ledgered image(s) OK.`);
