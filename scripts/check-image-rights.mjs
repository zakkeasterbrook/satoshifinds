#!/usr/bin/env node
// Build gate: every image under public/images/blog must have a complete entry in data/image-rights.json,
// the file hash must match, third-party images must carry an allowed commercial-use licence, and
// every blog post that embeds an image from /images/blog/ must use a ledgered file.
import fs from "node:fs";
import path from "node:path";
import { readLedger, walkImages, toPublicPath, sha256, ALLOWED_LICENSES, ORIGINAL_LICENSE } from "../src/lib/image-ledger.mjs";

const failures = [];
const ledger = readLedger();
const byFile = new Map();
for (const e of ledger.images) {
  if (byFile.has(e.file)) failures.push(`${e.file}: duplicate ledger entry.`);
  byFile.set(e.file, e);
}
const need = (e, keys) => keys.forEach((k) => { if (!e[k] || !String(e[k]).trim()) failures.push(`${e.file}: ledger field "${k}" is empty.`); });

for (const abs of walkImages()) {
  const file = toPublicPath(abs);
  const e = byFile.get(file);
  if (!e) { failures.push(`${file}: NOT in data/image-rights.json. Add it with scripts/find-images.mjs promote (third-party) or scripts/make-charts.mjs / make-diagrams.mjs (original). See docs/IMAGE-PLAYBOOK.md.`); continue; }
  need(e, ["kind", "post", "title", "author", "license", "checked", "sha256", "caption", "alt"]);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.checked || "")) failures.push(`${file}: "checked" must be YYYY-MM-DD.`);
  if (e.sha256 && e.sha256 !== sha256(abs)) failures.push(`${file}: file changed since it was ledgered (sha256 mismatch). Re-verify the licence and update the entry.`);
  if (e.kind === "third-party") {
    need(e, ["source_url", "license_url"]);
    if (!ALLOWED_LICENSES.some((re) => re.test(e.license || ""))) failures.push(`${file}: licence "${e.license}" is not allowed (only CC0, Public Domain, CC BY, CC BY-SA).`);
    if (!/^https:\/\//.test(e.source_url || "")) failures.push(`${file}: source_url must be an https page.`);
    if (!String(e.caption || "").includes(e.license || "\0")) failures.push(`${file}: caption must name the licence (attribution).`);
    if (e.author && !String(e.caption).includes(e.author.slice(0, 20))) failures.push(`${file}: caption must credit the author "${e.author}".`);
    if (/bulbapedia|bulbagarden|ebay|goldin|psacard|heritage|pricecharting|tcdb|elitefourum/i.test(e.source_url || "")) failures.push(`${file}: source ${e.source_url} is on the never-use list.`);
  } else if (e.kind === "original") {
    if (e.license !== ORIGINAL_LICENSE) failures.push(`${file}: original images must use licence "${ORIGINAL_LICENSE}".`);
  } else if (e.kind === "owner-scan") {
    need(e, ["captured"]);
    if (e.owner_approved !== true) failures.push(`${file}: owner-scan entries need "owner_approved": true.`);
  } else failures.push(`${file}: unknown kind "${e.kind}" (third-party | original | owner-scan).`);
}
for (const f of byFile.keys()) if (!fs.existsSync(path.join(process.cwd(), "public", f))) failures.push(`${f}: ledger entry has no file in public/.`);

// Posts may only embed ledgered images from /images/blog/.
const blogDir = path.join(process.cwd(), "content", "blog");
if (fs.existsSync(blogDir)) {
  for (const name of fs.readdirSync(blogDir).filter((n) => /\.(md|mdx)$/i.test(n))) {
    const src = fs.readFileSync(path.join(blogDir, name), "utf8");
    for (const m of src.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)) {
      if (/^https?:/i.test(m[1])) failures.push(`${name}: embeds remote image ${m[1]}. Download a licensed copy instead (no hotlinking).`);
      else if (!byFile.has(m[1])) failures.push(`${name}: embeds ${m[1]} which is not in the image ledger.`);
    }
    for (const gallery of src.matchAll(/^```photo-gallery\s*\n([\s\S]*?)^```\s*$/gm)) {
      const files = gallery[1].match(/^files:\s*(.+)$/m)?.[1].split(/[,\s]+/).filter(Boolean) || [];
      if (!files.length) failures.push(`${name}: photo-gallery needs ledgered files.`);
      for (const file of files) if (!byFile.has(file)) failures.push(`${name}: photo-gallery image ${file} is not in the image ledger.`);
    }
    const hero = src.match(/^heroImage:\s*["']?([^"'\n]+)/m);
    if (hero && hero[1].startsWith("/images/blog/") && !byFile.has(hero[1].trim())) failures.push(`${name}: heroImage ${hero[1]} is not in the image ledger.`);
  }
}

if (failures.length) {
  console.error("Image rights check failed:\n" + failures.map((f) => "  - " + f).join("\n"));
  process.exit(1);
}
console.log(`Image rights: ${byFile.size} ledgered image(s) OK.`);
