#!/usr/bin/env node
// Original explainer diagrams (schematic card layouts, NO card art, NO logos, NO third-party images).
//   node scripts/make-diagrams.mjs
// Facts shown must match the cited sources in the post; each diagram registers itself in data/image-rights.json.
import fs from "node:fs";
import path from "node:path";
import { PALETTE as C, svgDoc, text, esc } from "../src/lib/svg-charts.mjs";
import { BLOG_IMAGE_ROOT, upsertOriginal, svgToPng } from "../src/lib/image-ledger.mjs";

const pending = [];
// meta.png = true also writes a PNG copy for use as a heroImage (social cards cannot show SVG).
function write(post, name, svg, { png, ...meta }) {
  const out = path.join(BLOG_IMAGE_ROOT, post, `${name}.svg`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, svg);
  upsertOriginal(out, { post, ...meta });
  console.log("wrote", path.relative(process.cwd(), out));
  if (png) {
    const pngOut = out.replace(/\.svg$/, ".png");
    pending.push(svgToPng(svg, pngOut).then(() => { upsertOriginal(pngOut, { post, ...meta }); console.log("wrote", path.relative(process.cwd(), pngOut)); }));
  }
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

// ---- 3. Card, sleeve and top loader, to scale -------------------------------------------------
{
  const W = 1000, H = 560, k = 4; // 4 px per mm
  const box = (w, h, fill, stroke, dash = "") => ({ w: w * k, h: h * k, fill, stroke, dash });
  const layers = [
    { ...box(76.2, 103.2, "#e4ecf2", C.green, ""), label: "Top loader (BCW 3x4, exterior)", dims: "76.2 × 103.2 mm" },
    { ...box(66.7, 92.1, "#fbf6e4", C.accent, "6 4"), label: "Penny sleeve (BCW standard, exterior)", dims: "66.7 × 92.1 mm" },
    { ...box(63.5, 88.9, "#e9e3c9", C.ink, ""), label: "Standard card", dims: "63.5 × 88.9 mm (2½ × 3½ in)" },
  ];
  const cx = 230, cy = 300;
  let b = text(40, 46, "Card, sleeve and top loader, drawn to scale", { size: 26, weight: 700, fill: C.green });
  b += text(40, 74, "Each layer is a little larger than the one inside it. Sizes are the makers' stated exterior dimensions.", { size: 14, fill: C.muted });
  layers.forEach((l) => { b += `<rect x="${cx - l.w / 2}" y="${cy - l.h / 2}" width="${l.w}" height="${l.h}" rx="6" fill="${l.fill}" stroke="${l.stroke}" stroke-width="3"${l.dash ? ` stroke-dasharray="${l.dash}"` : ""}/>`; });
  b += text(cx, cy + 4, "(card)", { anchor: "middle", size: 13, fill: C.muted });
  layers.forEach((l, i) => {
    const y = 150 + i * 110;
    b += `<rect x="470" y="${y - 16}" width="22" height="22" rx="3" fill="${l.fill}" stroke="${l.stroke}" stroke-width="3"${l.dash ? ` stroke-dasharray="${l.dash}"` : ""}/>`;
    b += text(506, y, l.label, { size: 17, weight: 700 }) + text(506, y + 24, l.dims, { size: 15, fill: C.muted });
  });
  b += text(40, H - 40, "Card size: Ultra PRO toploader page. Sleeve and top loader: BCW product pages. Read December 2, 2026. Metric figures for BCW are our conversions.", { size: 12, fill: C.muted });
  b += text(W - 40, H - 14, "Satoshi Finds · satoshifinds.org", { size: 11, anchor: "end", fill: C.muted });
  write("best-card-sleeves-and-top-loaders-for-pokemon-cards", "card-sleeve-toploader-to-scale", svgDoc(W, H, "Card, sleeve and top loader, drawn to scale", "Three nested rectangles to scale: a standard card 63.5 by 88.9 mm inside a BCW penny sleeve 66.7 by 92.1 mm inside a BCW 3x4 top loader 76.2 by 103.2 mm.", b), {
    title: "Card, sleeve and top loader, to scale",
    alt: "Scale drawing of three nested rectangles: a standard 63.5 × 88.9 mm card inside a 66.7 × 92.1 mm BCW penny sleeve inside a 76.2 × 103.2 mm BCW 3x4 top loader.",
    caption: "Original diagram by Satoshi Finds, drawn to scale from the Ultra PRO and BCW dimensions quoted in this article.",
    data_sources: ["https://ultrapro.com/products/3-inch-x-4-inch-clear-regular-toploaders-25ct-for-standard-size-cards", "https://www.bcwsupplies.com/card-sleeves", "https://www.bcwsupplies.com/3x4-topload-card-holder"],
  });
}

// ---- 4. Side-loading vs top-loading binder pockets ---------------------------------------------
{
  const W = 1000, H = 470;
  const page = (x, title, side) => {
    let s = `<rect x="${x}" y="110" width="300" height="280" rx="6" fill="${C.cream}" stroke="${C.ink}" stroke-width="2"/>`;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const px = x + 14 + c * 94, py = 124 + r * 86;
      s += `<rect x="${px}" y="${py}" width="84" height="76" rx="3" fill="#e9e3c9" stroke="${C.muted}" stroke-width="1.5"/>`;
      if (side) s += `<line x1="${px + (c === 2 ? 84 : 0)}" y1="${py + 8}" x2="${px + (c === 2 ? 84 : 0)}" y2="${py + 68}" stroke="${C.accent}" stroke-width="5"/>`;
      else s += `<line x1="${px + 8}" y1="${py}" x2="${px + 76}" y2="${py}" stroke="${C.accent}" stroke-width="5"/>`;
    }
    s += text(x + 150, 420, title, { anchor: "middle", size: 17, weight: 700 });
    return s;
  };
  let b = text(40, 46, "Where the card goes in: side-loading vs top-loading pockets", { size: 26, weight: 700, fill: C.green });
  b += text(40, 74, "Orange marks the open edge of each pocket (schematic).", { size: 14, fill: C.muted });
  b += page(110, "Side-loading (e.g. Ultra PRO PRO-BINDER)", true) + page(590, "Top-loading (e.g. BCW LaserWeld 9-pocket)", false);
  b += text(W - 40, H - 14, "Satoshi Finds · satoshifinds.org", { size: 11, anchor: "end", fill: C.muted });
  write("best-binders-for-vintage-pokemon-cards", "side-vs-top-loading-pockets", svgDoc(W, H, "Side-loading vs top-loading binder pockets", "Two schematic 9-pocket pages. On the side-loading page each pocket opens on its side edge; on the top-loading page each pocket opens at the top.", b), {
    title: "Side-loading vs top-loading binder pockets (schematic)",
    alt: "Two schematic 9-pocket binder pages. Orange lines show the open edge: on the left, side-loading pockets open on the side; on the right, top-loading pockets open at the top.",
    caption: "Original diagram by Satoshi Finds. Schematic; pocket types as described on the Ultra PRO and BCW pages cited in this article.",
    data_sources: ["https://ultrapro.com/products/premium-9-pocket-pro-binder", "https://www.bcwsupplies.com/laserweld-pages-9-pocket-50-pack"],
  });
}

// ---- 5. Storage climate ranges (NEDCC) -------------------------------------------------------
{
  const W = 1000, H = 470, L = 330, R = 60, fMin = 40, fMax = 90;
  const X = (f) => L + ((f - fMin) / (fMax - fMin)) * (W - L - R);
  let b = text(40, 46, "Where to keep cards: NEDCC's temperature ranges", { size: 26, weight: 700, fill: C.green });
  b += text(40, 74, "Both settings: relative humidity 30%–60%. Steady conditions matter as much as the numbers.", { size: 14, fill: C.muted });
  for (let f = fMin; f <= fMax; f += 10) b += `<line x1="${X(f)}" y1="110" x2="${X(f)}" y2="330" stroke="${C.line}"/>` + text(X(f), 352, `${f}°F`, { anchor: "middle", size: 13, fill: C.muted });
  const rows = [["Collection storage, accessed regularly", "55–65°F (about 13–18°C)", 55, 65, C.green], ["Combined use area (storage + living space)", "64–72°F (68°F ± 4°F)", 64, 72, C.accent]];
  rows.forEach(([lab, sub, a, z, col], i) => {
    const y = 140 + i * 100;
    b += text(L - 14, y + 20, lab, { anchor: "end", size: 15, weight: 600 }) + text(L - 14, y + 40, sub, { anchor: "end", size: 12, fill: C.muted });
    b += `<rect x="${X(a)}" y="${y}" width="${X(z) - X(a)}" height="34" rx="4" fill="${col}"/>`;
  });
  b += text(40, H - 64, "NEDCC: storage near exterior walls follows the outside temperature. Our reading: avoid attics, garages and outside walls.", { size: 13 });
  b += text(40, H - 38, "Source: NEDCC Preservation Leaflet 2.1, as quoted in this article. Read December 2, 2026.", { size: 12, fill: C.muted });
  b += text(W - 40, H - 14, "Satoshi Finds · satoshifinds.org", { size: 11, anchor: "end", fill: C.muted });
  write("how-to-store-vintage-pokemon-cards", "nedcc-temperature-ranges", svgDoc(W, H, "NEDCC temperature ranges for storing paper", "Collection storage accessed regularly: 55 to 65 degrees Fahrenheit. Combined use area: 64 to 72 degrees Fahrenheit. Both at 30 to 60 percent relative humidity.", b), {
    title: "NEDCC temperature ranges for paper collections",
    alt: "Range chart: NEDCC's collection-storage range is 55 to 65°F and its combined-use-area range is 64 to 72°F, both at 30 to 60 percent relative humidity.",
    caption: "Original chart by Satoshi Finds, drawn from the NEDCC figures quoted in this article.",
    data_sources: ["https://nedcc.org/free-resources/preservation-leaflets/2.-the-environment/2.1-temperature,-relative-humidity,-light,-and-air-quality-basic-guidelines-for-preservation"],
  });
}

// ---- shared: horizontal date timeline --------------------------------------------------------
function timeline({ post, name, title, subtitle, start, end, ticks, events, source, alt, caption, data_sources, H = 560 }) {
  const W = 1000, L = 70, R = 70, axisY = 150;
  const day = (d) => Date.parse(d + "T12:00:00Z");
  const X = (d) => L + ((day(d) - day(start)) / (day(end) - day(start))) * (W - L - R);
  let b = text(40, 46, title, { size: 26, weight: 700, fill: C.green }) + text(40, 74, subtitle, { size: 14, fill: C.muted });
  b += `<line x1="${L}" y1="${axisY}" x2="${W - R}" y2="${axisY}" stroke="${C.ink}" stroke-width="2"/>`;
  for (const [d, lab] of ticks) b += `<line x1="${X(d)}" y1="${axisY - 6}" x2="${X(d)}" y2="${axisY + 6}" stroke="${C.ink}"/>` + text(X(d), axisY - 14, lab, { anchor: "middle", size: 12, fill: C.muted });
  events.forEach((e, i) => {
    const x = X(e.date), y = axisY + 40 + i * 42;
    b += `<line x1="${x}" y1="${axisY}" x2="${x}" y2="${y - 6}" stroke="${e.color || C.green}" stroke-dasharray="3 3"/>`;
    b += `<circle cx="${x}" cy="${axisY}" r="6" fill="${e.color || C.green}"/>`;
    const anchor = x > W * 0.6 ? "end" : "start";
    b += text(x + (anchor === "end" ? -4 : 4), y + 6, `${e.label}: ${e.text}`, { size: 14, anchor, weight: e.bold ? 700 : 400 });
  });
  b += text(40, H - 38, source, { size: 12, fill: C.muted });
  b += text(W - 40, H - 14, "Satoshi Finds · satoshifinds.org", { size: 11, anchor: "end", fill: C.muted });
  const desc = events.map((e) => `${e.label}: ${e.text}`).join("; ");
  write(post, name, svgDoc(W, H, title, `${subtitle} ${desc}`, b), { title, alt, caption, data_sources });
}

// ---- 6. Holiday shipping cutoffs 2026 --------------------------------------------------------
timeline({
  post: "last-minute-pokemon-gifts-2026", name: "holiday-shipping-cutoffs-2026",
  title: "Last days to ship for Christmas 2026", subtitle: "USPS: lower 48, arrival before Dec 25. FedEx: arrival by Dec 24. Rechecked December 4, 2026.",
  start: "2026-12-15", end: "2026-12-26",
  ticks: [["2026-12-15", "Dec 15"], ["2026-12-17", "Dec 17"], ["2026-12-19", "Dec 19"], ["2026-12-21", "Dec 21"], ["2026-12-23", "Dec 23"], ["2026-12-25", "Dec 25"]],
  events: [
    { date: "2026-12-17", label: "Dec 17", text: "USPS Ground Advantage and First-Class Mail", color: C.green },
    { date: "2026-12-18", label: "Dec 18", text: "USPS Priority Mail", color: C.green },
    { date: "2026-12-19", label: "Dec 19", text: "USPS Priority Mail Express", color: C.green },
    { date: "2026-12-21", label: "Dec 21", text: "FedEx Express Saver", color: C.accent },
    { date: "2026-12-22", label: "Dec 22", text: "FedEx 2Day", color: C.accent },
    { date: "2026-12-23", label: "Dec 23", text: "FedEx Priority and Standard Overnight", color: C.accent },
    { date: "2026-12-25", label: "Dec 25", text: "UPS closed", color: C.muted },
  ],
  source: "Sources: USPS holiday shipping dates, FedEx 2026 peak last-day-to-ship PDF, UPS holiday schedule, as linked in this article.",
  alt: "Timeline of 2026 holiday shipping cutoffs: USPS Ground Advantage and First-Class Dec 17, Priority Mail Dec 18, Priority Mail Express Dec 19; FedEx Express Saver Dec 21, 2Day Dec 22, Priority and Standard Overnight Dec 23; UPS closed Dec 25.",
  caption: "Original timeline by Satoshi Finds, drawn from the carrier pages linked in this article (rechecked December 4, 2026). Check the carrier before you ship.",
  data_sources: ["https://www.usps.com/holiday/holiday-shipping-dates.htm", "https://www.fedex.com/content/dam/fedex/us-united-states/services/2026_Peak_Last_Day_to_ship.pdf", "https://www.ups.com/us/en/support/shipping-support/shipping-services/holiday-shipping-schedule"],
});

// ---- 7. Release calendar Dec 2026 - Apr 2027 -------------------------------------------------
timeline({
  post: "tcg-release-news-december-2026", name: "release-calendar-dec-2026-apr-2027",
  title: "Pokémon and One Piece: dated releases, Dec 2026 to Apr 2027", subtitle: "English releases. Green = Pokémon TCG, orange = One Piece Card Game.",
  start: "2026-12-01", end: "2027-04-30", H: 680,
  ticks: [["2026-12-01", "Dec"], ["2027-01-01", "Jan"], ["2027-02-01", "Feb"], ["2027-03-01", "Mar"], ["2027-04-01", "Apr"]],
  events: [
    { date: "2026-12-04", label: "Dec 4", text: "30th Celebration ex Tins and Binder Collection", color: C.green, bold: true },
    { date: "2026-12-11", label: "Dec 11", text: "Mega Greninja ex League Battle Deck", color: C.green, bold: true },
    { date: "2026-12-18", label: "Dec 18", text: "Starter Decks ST-37 and ST-38; Official Card Sleeves 17", color: C.accent },
    { date: "2027-01-23", label: "Jan 23", text: "Flowing Fists prerelease events begin", color: C.green },
    { date: "2027-01-29", label: "Jan 29", text: "Extra Booster East Blue (EB-06)", color: C.accent },
    { date: "2027-02-04", label: "Feb 4", text: "Flowing Fists in Pokémon TCG Live", color: C.green },
    { date: "2027-02-06", label: "Feb 6", text: "Mega Evolution—Flowing Fists retail release", color: C.green, bold: true },
    { date: "2027-03-05", label: "Mar 5", text: "Booster Pack Come In, World (OP-19)", color: C.accent, bold: true },
    { date: "2027-04-23", label: "Apr 23", text: "Premium Extra Booster (PEB-01)", color: C.accent },
  ],
  source: "Sources: Pokémon US product pages, press release and ICv2 (Pokémon); Bandai's English One Piece Card Game products page (One Piece). Mega Greninja ex League Battle Deck date rechecked Dec 4, 2026; other dates read Dec 2, 2026.",
  alt: "Timeline from December 2026 to April 2027: Dec 4 30th Celebration ex Tins and Binder Collection; Dec 11 Mega Greninja ex League Battle Deck; Dec 18 One Piece ST-37, ST-38 and sleeves; Jan 23 Flowing Fists prereleases; Jan 29 EB-06; Feb 4 Flowing Fists in TCG Live; Feb 6 Flowing Fists retail; Mar 5 OP-19; Apr 23 PEB-01.",
  caption: "Original timeline by Satoshi Finds, drawn from the release dates and sources in this article. Dates can move; check the publisher's page.",
  data_sources: ["https://www.pokemon.com/us/pokemon-tcg/product-gallery/mega-greninja-ex-league-battle-deck", "https://en.onepiece-cardgame.com/products/"],
});

// ---- 8. Fake-card red flags (also used as the post's hero, so it gets a PNG) ------------------
{
  const W = 1000, H = 600;
  const flags = [
    "Price far below recent sold prices for the same card and grade",
    "Stock, cropped or blurry photos that hide corners and edges",
    "Seller won't show the back or the edge",
    "Cert number missing, or it doesn't match PSA's or CGC's lookup",
    "A \"raw find\" of a card that is normally slabbed for its value",
    "Packs or boxes well under retail, or from flea markets",
    "Anyone saying one test (a flashlight) proves it's real",
  ];
  let b = text(40, 50, "Seven red flags before you buy a vintage Pokémon card", { size: 28, weight: 700, fill: C.green });
  b += text(40, 80, "Any one of these is a reason to slow down and check before you pay.", { size: 15, fill: C.muted });
  flags.forEach((f, i) => {
    const y = 125 + i * 60;
    b += `<rect x="40" y="${y}" width="${W - 80}" height="48" rx="6" fill="${i % 2 ? C.cream : "#efe9d6"}" stroke="${C.line}"/>`;
    b += `<circle cx="72" cy="${y + 24}" r="15" fill="${C.accent}"/>` + text(72, y + 30, String(i + 1), { anchor: "middle", size: 16, weight: 700, fill: "#fff" });
    b += text(102, y + 30, f, { size: 18 });
  });
  b += text(40, H - 14, "From the checklist in this article.", { size: 12, fill: C.muted });
  b += text(W - 40, H - 14, "Satoshi Finds · satoshifinds.org", { size: 11, anchor: "end", fill: C.muted });
  write("how-to-spot-fake-vintage-pokemon-cards", "seven-red-flags", svgDoc(W, H, "Seven red flags before you buy a vintage Pokémon card", flags.join(". "), b), {
    png: true,
    title: "Seven red flags before you buy a vintage Pokémon card",
    alt: "Checklist graphic of seven red flags: a price far below sold prices; stock or cropped photos; no photos of the back or edge; a missing or mismatched cert number; a raw find of a normally slabbed card; packs under retail or from flea markets; a claim that one flashlight test proves a card real.",
    caption: "Original graphic by Satoshi Finds, summarising the red-flags checklist in this article.",
  });
}

await Promise.all(pending);
