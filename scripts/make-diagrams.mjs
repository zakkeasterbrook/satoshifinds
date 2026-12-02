#!/usr/bin/env node
// Original explainer diagrams (schematic card layouts, NO card art, NO logos, NO third-party images).
//   node scripts/make-diagrams.mjs
// Facts shown must match the cited sources in the post; each diagram registers itself in data/image-rights.json.
import fs from "node:fs";
import path from "node:path";
import { PALETTE as C, svgDoc, text, esc } from "../src/lib/svg-charts.mjs";
import { BLOG_IMAGE_ROOT, upsertOriginal } from "../src/lib/image-ledger.mjs";

function write(post, name, svg, meta) {
  const out = path.join(BLOG_IMAGE_ROOT, post, `${name}.svg`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, svg);
  upsertOriginal(out, { post, ...meta });
  console.log("wrote", path.relative(process.cwd(), out));
}

// Schematic card: grey blocks only. x,y = top-left.
function card(x, y, o) {
  const w = 190, h = 266, ax = x + 16, ay = y + 44, aw = w - 32, ah = 108;
  let s = `<g>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${C.cream}" stroke="${C.ink}" stroke-width="2"/>`;
  s += `<rect x="${x + 8}" y="${y + 8}" width="${w - 16}" height="${h - 16}" rx="5" fill="#e9e3c9"/>`;
  s += `<rect x="${x + 16}" y="${y + 14}" width="70" height="9" rx="2" fill="#b9b79a"/>`; // name bar
  s += `<text x="${x + w - 16}" y="${y + 24}" font-size="13" text-anchor="end" fill="${C.ink}" font-weight="${o.hpWeight}">HP ##</text>`;
  if (o.shadow) s += `<rect x="${ax + aw}" y="${ay + 5}" width="6" height="${ah}" fill="#5b6358" opacity="0.75"/>`;
  s += `<rect x="${ax}" y="${ay}" width="${aw}" height="${ah}" fill="#cfd6c4" stroke="${C.ink}" stroke-width="1.5"/>`;
  s += `<text x="${ax + aw / 2}" y="${ay + ah / 2 + 4}" font-size="11" text-anchor="middle" fill="${C.muted}">(artwork box)</text>`;
  if (o.stamp) s += `<circle cx="${x + 24}" cy="${ay + ah + 17}" r="9" fill="${C.accent}"/>`;
  for (let i = 0; i < 4; i++) s += `<rect x="${x + 48}" y="${ay + ah + 12 + i * 14}" width="${i % 2 ? 88 : 104}" height="6" rx="2" fill="#b9b79a"/>`;
  s += `<text x="${x + w / 2}" y="${y + h - 14}" font-size="10" text-anchor="middle" fill="${C.ink}">${esc(o.copyright)}</text>`;
  s += `</g>`;
  return s;
}

// ---- 1. Four English Base Set prints ---------------------------------------------------------
{
  const prints = [
    { name: "1st Edition", stamp: true, shadow: false, hp: "Thinner", hpWeight: 300, copyright: "©1999" },
    { name: "Shadowless", stamp: false, shadow: false, hp: "Thinner", hpWeight: 300, copyright: "©1999" },
    { name: "Unlimited", stamp: false, shadow: true, hp: "Bolder", hpWeight: 800, copyright: "©1999" },
    { name: "Unlimited (1999–2000)", stamp: false, shadow: true, hp: "Bolder", hpWeight: 800, copyright: "©1999–2000" },
  ];
  const W = 1000, H = 640;
  let b = text(40, 46, "Four English Base Set prints, side by side", { size: 26, weight: 700, fill: C.green });
  b += text(40, 74, "Schematic layout only. Boxes stand in for artwork; no card art is shown.", { size: 14, fill: C.muted });
  prints.forEach((p, i) => {
    const x = 40 + i * 235, y = 110;
    b += card(x, y, p);
    b += text(x + 95, y + 296, p.name, { anchor: "middle", size: 16, weight: 700 });
    const rows = [["Edition 1 stamp", p.stamp ? "Yes" : "No"], ["Shadow right of art", p.shadow ? "Yes" : "No"], ["HP text", p.hp], ["Copyright line", p.copyright]];
    rows.forEach((r, k) => {
      b += text(x, y + 326 + k * 22, r[0], { size: 13, fill: C.muted });
      b += text(x + 190, y + 326 + k * 22, r[1], { size: 13, weight: 700, anchor: "end" });
    });
  });
  b += `<circle cx="52" cy="${H - 66}" r="7" fill="${C.accent}"/>` + text(68, H - 62, "= Edition 1 stamp position (left of the card, just under the artwork box)", { size: 13 });
  b += `<rect x="40" y="${H - 48}" width="10" height="16" fill="#5b6358" opacity="0.75"/>` + text(68, H - 35, "= drop shadow along the right edge of the artwork box", { size: 13 });
  b += text(40, H - 8, "Sources: CGC guide to Pokémon first editions (prints, stamp, shadow); CardLens (copyright column); Pokemon Card Price and Cardboard Terminal (HP text). Read Dec 2, 2026.", { size: 11, fill: C.muted });
  write("complete-guide-to-1st-edition-pokemon-cards", "four-english-base-set-prints", svgDoc(W, H, "Four English Base Set prints, side by side", "Schematic comparison of the 1st Edition, Shadowless, Unlimited and Unlimited 1999-2000 prints. 1st Edition: Edition 1 stamp yes, shadow no, thinner HP text, copyright 1999. Shadowless: no stamp, no shadow, thinner HP text, copyright 1999. Unlimited: no stamp, shadow, bolder HP text, copyright 1999. Unlimited 1999-2000: no stamp, shadow, bolder HP text, copyright 1999-2000.", b), {
    title: "Four English Base Set prints, side by side (schematic)",
    alt: "Schematic of four Base Set card layouts. Only the 1st Edition print has the Edition 1 stamp. 1st Edition and Shadowless have no drop shadow beside the artwork box; both Unlimited prints do. Unlimited prints have bolder HP text, and the last one carries a 1999 to 2000 copyright line.",
    caption: "Original diagram by Satoshi Finds. Facts follow the table in section 3 and its sources (CGC, CardLens, Pokemon Card Price, Cardboard Terminal). Schematic, not real card art.",
    data_sources: ["https://www.cgccards.com/news/article/10262/pokemon-first-editions/", "https://cardlens.app/learn/first-edition-shadowless-pokemon-cards"],
  });
}

// ---- 2. No Rarity corner -----------------------------------------------------------------------
{
  const W = 1000, H = 470;
  const corner = (x, y, label, withSym) => {
    let s = `<rect x="${x}" y="${y}" width="360" height="190" rx="10" fill="${C.cream}" stroke="${C.ink}" stroke-width="2"/>`;
    s += `<rect x="${x + 14}" y="${y + 14}" width="332" height="162" rx="5" fill="#e9e3c9"/>`;
    for (let i = 0; i < 3; i++) s += `<rect x="${x + 30}" y="${y + 36 + i * 16}" width="${i === 1 ? 170 : 220}" height="6" rx="2" fill="#b9b79a"/>`;
    s += text(x + 250, y + 168, "No. ###", { size: 14, anchor: "start", weight: 700 }); // placeholder, not a real card number
    s += text(x + 160, y + 168, "(Pokédex no.)", { size: 11, anchor: "end", fill: C.muted });
    if (withSym) s += `<circle cx="${x + 322}" cy="${y + 160}" r="9" fill="none" stroke="${C.accent}" stroke-width="3"/><circle cx="${x + 322}" cy="${y + 160}" r="3" fill="${C.accent}"/>`;
    else s += `<circle cx="${x + 322}" cy="${y + 160}" r="9" fill="none" stroke="${C.muted}" stroke-width="2" stroke-dasharray="3 3"/>`;
    s += text(x + 180, y + 218, label, { anchor: "middle", size: 16, weight: 700 });
    return s;
  };
  let b = text(40, 46, "No Rarity vs regular Japanese Base Set: the bottom-right corner", { size: 26, weight: 700, fill: C.green });
  b += text(40, 74, "Schematic of the bottom edge of a card. Real rarity symbols are a circle, diamond or star.", { size: 14, fill: C.muted });
  b += corner(60, 110, "Regular print: rarity symbol present", true);
  b += corner(580, 110, "No Rarity print: nothing in that spot", false);
  b += text(40, H - 64, "The Pokédex number is still there on a Pokémon card. Only the rarity symbol beside it is missing. Basic Energy cards never had one.", { size: 13 });
  b += text(40, H - 40, "The dashed ring only marks the empty spot; nothing is printed there.", { size: 13 });
  b += text(40, H - 14, "Sources: the article's identification checklist; Goldin lot descriptions and Elite Fourum research cited there. Read Dec 2, 2026.", { size: 11, fill: C.muted });
  write("no-rarity-japanese-base-set-pokemon-cards", "no-rarity-corner", svgDoc(W, H, "No Rarity versus regular Japanese Base Set: the bottom-right corner", "Two schematic card corners. The regular print has a rarity symbol next to the Pokedex number at bottom right. The No Rarity print has no symbol in that spot.", b), {
    title: "No Rarity vs regular Japanese Base Set: bottom-right corner (schematic)",
    alt: "Two schematic card corners side by side. The regular Japanese Base Set print shows a rarity symbol beside the Pokédex number at bottom right; the No Rarity print has an empty space there.",
    caption: "Original diagram by Satoshi Finds. Schematic, not real card art. Based on the identification checklist in this article.",
    data_sources: ["https://goldin.co/item/1996-pokemon-japanese-base-set-no-rarity-symbol-holo-6-charizard-cgc-nv4nxb"],
  });
}
