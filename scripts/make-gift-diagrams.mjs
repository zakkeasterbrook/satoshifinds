#!/usr/bin/env node
// Reproducible original gift-guide graphics. Contains no product photographs, logos or card artwork.
// Run from the repository root: node scripts/make-gift-diagrams.mjs
import fs from "node:fs";
import path from "node:path";
import { esc, text } from "../src/lib/svg-charts.mjs";
import { BLOG_IMAGE_ROOT, upsertOriginal } from "../src/lib/image-ledger.mjs";

const catalogue = JSON.parse(fs.readFileSync("data/gift-products.json", "utf8"));
const products = new Map(catalogue.products.map((product) => [product.id, product]));
const folder = "pokemon-30th-celebration-gift-guide-2026";
const C = { paper: "#f5f2e9", ink: "#193c2e", green: "#28513f", muted: "#4a5c49", line: "#cbd4c2", white: "#fffdf7", light: "#e6edde", accent: "#985336" };
const T = (x, y, value, options = {}) => text(x, y, value, { fill: C.ink, size: 32, ...options });
const box = (x, y, w, h, fill = C.white) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${C.line}"/>`;
function svg(title, alt, height, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="${height}" viewBox="0 0 720 ${height}" role="img" aria-labelledby="title desc" font-family="Arial, Helvetica, sans-serif"><title id="title">${esc(title)}</title><desc id="desc">${esc(alt)}</desc><rect width="720" height="${height}" fill="${C.paper}"/>${body}</svg>\n`;
}
function heading(title, subtitle) {
  return `<rect width="720" height="175" fill="${C.ink}"/>` +
    T(38, 43, "SATOSHI FINDS / GIFT GUIDES", { size: 21, fill: "#c8dbc5", weight: 700 }) +
    T(38, 99, title, { size: 45, fill: C.white, weight: 700 }) +
    T(38, 144, subtitle, { size: 28, fill: "#e3eddb" });
}
function write(name, title, alt, height, body, sources, caption) {
  const output = path.join(BLOG_IMAGE_ROOT, folder, `${name}.svg`);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, svg(title, alt, height, body));
  upsertOriginal(output, { post: folder, title, alt, caption, data_sources: [...new Set(sources)] });
  console.log(`Created ${folder}/${name}.svg`);
}

const items = [
  ["30th-mini-tin", "Mini Tin"],
  ["30th-sylveon-box", "Sylveon ex Box"],
  ["30th-greninja-box", "Greninja ex Box"],
  ["30th-binder-collection", "Binder Collection"],
  ["30th-booster-bundle", "Booster Bundle"],
  ["30th-elite-trainer-box", "Standard Elite Trainer Box"],
].map(([id, label]) => {
  const product = products.get(id);
  if (!product || !Number.isInteger(product.packCount) || product.packCount < 1) throw new Error(`Missing pack count for ${id}`);
  return { ...product, label };
});
const max = Math.max(...items.map((item) => item.packCount));
const countAlt = `Published booster-pack counts for six 30th Celebration products: ${items.map((item) => `${item.label}, ${item.packCount}`).join("; ")}. This compares pack counts, not prices or expected card values. The standard Elite Trainer Box is used, not the Pokémon Center edition.`;
let counts = heading("How many packs?", "30th Celebration · one complete product");
for (const [index, item] of items.entries()) {
  const y = 218 + index * 116;
  counts += T(38, y, item.label, { size: 33, weight: 700 });
  counts += `<rect x="38" y="${y + 18}" width="510" height="36" rx="3" fill="${C.light}"/>`;
  counts += `<rect x="38" y="${y + 18}" width="${(item.packCount / max * 510).toFixed(2)}" height="36" rx="3" fill="${C.green}"/>`;
  counts += T(678, y + 48, `${item.packCount} packs`, { size: 30, weight: 700, anchor: "end" });
}
counts += `<line x1="38" y1="910" x2="682" y2="910" stroke="${C.line}"/>`;
counts += T(38, 950, "Pack counts are not a value ranking.", { size: 29, weight: 700 });
counts += T(38, 991, "Compare the extras and full checkout total.", { size: 27, fill: C.muted });
counts += T(38, 1038, `Published contents · checked ${catalogue.checked}`, { size: 22, fill: C.muted });
write("pack-counts", "How many packs?", countAlt, 1070, counts,
  items.flatMap((item) => item.sourceUrls),
  "Original chart by Satoshi Finds, using the published product contents linked in this guide (checked December 2, 2026). Bars compare booster-pack counts only. They do not compare prices, stock, pull odds or expected value. The ETB shown is the standard nine-pack edition.");

const centerSource = "https://www.pokemon.com/uk/pokemon-tcg/product-gallery/30th-celebration-pokemon-center-elite-trainer-box";
const standard = products.get("30th-elite-trainer-box");
if (standard.packCount !== 9) throw new Error("Recheck the standard-versus-Pokémon-Center comparison before regenerating.");
const editionAlt = "Before buying a 30th Celebration gift, match the exact edition. The standard Elite Trainer Box has nine packs and one Nidorina promo. The Pokémon Center edition has eleven packs and two Nidorina promos, one stamped. Read the complete product name, character and language; check whether the offer is sealed, opened or an empty container and whether it supplies one product or a lot. A product photo is not authentication.";
let edition = heading("Match the exact gift.", "A listing checklist before checkout");
edition += T(38, 229, "Check the Elite Trainer Box edition", { size: 34, weight: 700 });
edition += box(38, 254, 310, 306) + box(372, 254, 310, 306);
edition += T(193, 298, "Standard", { size: 33, weight: 700, anchor: "middle" });
edition += T(527, 298, "Pokémon Center", { size: 30, weight: 700, anchor: "middle" });
edition += T(193, 384, String(standard.packCount), { size: 72, weight: 700, anchor: "middle" });
edition += T(527, 384, "11", { size: 72, weight: 700, anchor: "middle", fill: C.accent });
edition += T(193, 426, "booster packs", { size: 28, anchor: "middle" });
edition += T(527, 426, "booster packs", { size: 28, anchor: "middle" });
edition += T(193, 486, "1 Nidorina promo", { size: 28, anchor: "middle" });
edition += T(527, 486, "2 Nidorina promos", { size: 27, anchor: "middle" });
edition += T(527, 525, "One is stamped", { size: 26, anchor: "middle", fill: C.muted });
edition += box(38, 586, 644, 174);
edition += T(62, 634, "Read the whole product name", { size: 33, weight: 700 });
edition += T(62, 683, "Box, tin, bundle or deck?", { size: 31 });
edition += T(62, 726, "Match the character and language.", { size: 30 });
edition += box(38, 786, 644, 210);
edition += T(62, 834, "Check what the seller includes", { size: 33, weight: 700 });
edition += T(62, 883, "Sealed, opened or an empty container?", { size: 29 });
edition += T(62, 926, "One product or a multi-item lot?", { size: 30 });
edition += T(62, 969, "Read the written description.", { size: 30 });
edition += T(38, 1044, "A product photo is not authentication.", { size: 29, weight: 700 });
edition += T(38, 1090, `Original buying checklist · checked ${catalogue.checked}`, { size: 22, fill: C.muted });
write("edition-checklist", "Match the exact gift.", editionAlt, 1120, edition,
  [...standard.sourceUrls, centerSource, products.get("30th-sylveon-box").officialUrl],
  "Original diagram by Satoshi Finds. Standard and Pokémon Center ETB pack/promo counts follow the official product pages linked in this guide (checked December 2, 2026). The remaining prompts are an editorial listing checklist. No product photography or card artwork is reproduced.");
