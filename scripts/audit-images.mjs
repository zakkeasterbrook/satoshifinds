#!/usr/bin/env node
// Audits every image-like file under public/ and content/projects, matches it to its recorded source
// (from the site's own data files) and proposes a rights action. Read-only: never deletes or edits images.
// Output (git-ignored on purpose; the audit is an internal working document, not for the public repo):
//   image-audit-out/image-audit.csv (one row per file) and image-audit-out/IMAGE-AUDIT.md (summary).
// Run: npm run images:audit   (copy the results to /workspace/satoshi-company/image-audit/ for the team)
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const J = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const IMG = /\.(png|jpe?g|webp|gif|avif|svg|ico)$/i;

function walk(dir) {
  const out = [];
  if (!fs.existsSync(path.join(root, dir))) return out;
  for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = path.posix.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(rel));
    else out.push(rel);
  }
  return out;
}

// ---- source knowledge --------------------------------------------------------------------
const records = J("public/archive/pikachu/records.json").records;
const cards = J("src/data/pikachu/cards.json");
const details = J("src/data/pikachu/details.json");
const catalog = J("src/data/carddass/catalog.json");

// hash image -> {ids, hosts, urls, matches}
const byImage = new Map();
for (const r of records) for (const p of r.photos) {
  for (const key of [p.image, p.thumbnail]) {
    const e = byImage.get(key) || { ids: new Set(), hosts: new Set(), pages: new Set(), originals: new Set(), notes: new Set() };
    e.ids.add(r.id); if (p.source) { e.hosts.add(host(p.source)); e.pages.add(p.source); }
    if (p.original_url) { e.hosts.add(host(p.original_url)); e.originals.add(p.original_url); }
    e.notes.add(p.match); byImage.set(key, e);
  }
}
const cardById = new Map(cards.map((c) => [c.id, c]));
const backsByFile = new Map();
for (const [id, d] of Object.entries(details)) if (d.back?.image) {
  const f = path.posix.basename(d.back.image);
  const e = backsByFile.get(f) || { ids: new Set(), srcs: new Set() };
  e.ids.add(id); (d.back.sources || []).forEach((s) => e.srcs.add(s)); backsByFile.set(f, e);
}

// ---- classification ----------------------------------------------------------------------
const HOST_NOTES = {
  "bulbagarden.net": ["Bulbapedia / Bulbagarden Archives", "CC BY-NC-SA 2.5 at best (non-commercial), and many files are uploaded as non-free card art. Not reusable on a monetized site."],
  "tcdb.com": ["Trading Card Database user uploads", "No reuse licence. Uploader-owned photos."],
  "psacard.com": ["PSA cert / set registry photos", "Grader-owned photos; no licence."],
  "collectors.com": ["PSA / Collectors set registry photos", "Grader-owned photos; no licence."],
  "cloudfront.net": ["PSA cert-photo CDN", "Grader-owned photos; no licence."],
  "ebay.com": ["eBay seller listing photos", "Seller-owned photos; no licence."],
  "ebayimg.com": ["eBay seller listing photos", "Seller-owned photos; no licence."],
  "elitefourum.com": ["Elite Fourum member uploads", "Forum member photos; no licence."],
  "b-cdn.net": ["Elite Fourum member uploads (CDN)", "Forum member photos; no licence."],
  "imgur.com": ["Forum member uploads (Imgur)", "Forum member photos; no licence."],
  "japanesepokecard.com": ["japanesepokecard.com catalogue images", "Site-owned scans; no licence."],
  "r2.dev": ["japanesepokecard.com / PSA mirrored via R2", "Third-party scans; no licence."],
  "laststicker.com": ["Laststicker catalogue images", "Site-owned scans; no licence."],
  "fanaticscollect.com": ["Fanatics Collect auction photos", "Auction-house photos; no licence."],
  "hiddentemplecollectibles.com": ["Hidden Temple Collectibles shop photos", "Retailer photos; no licence."],
  "pokemonstickerpedia.com": ["Pokémon Stickerpedia", "Site-owned photos; no licence."],
  "wixstatic.com": ["Pokémon Stickerpedia (Wix CDN)", "Site-owned photos; no licence."],
  "yahoo.co.jp": ["Yahoo Japan flea-market listing photos", "Seller-owned photos; no licence."],
  "yimg.jp": ["Yahoo Japan auction photos", "Seller-owned photos; no licence."],
  "cgccards.ae": ["CGC marketing photo", "Grader-owned; no licence."],
  "amazonaws.com": ["CGC marketing photo (S3)", "Grader-owned; no licence."],
  "pkmncards.com": ["PkmnCards scans", "Site-owned scans; no licence."],
  "supabase.co": ["Figoca news photo", "Publisher-owned photo; no licence."],
  "figoca.com": ["Figoca news photo", "Publisher-owned photo; no licence."],
  "pokemonaaah.net": ["PokemonAAAH research photo", "Site-owned photo; no licence."],
  "pokumon.com": ["pokumon.com", "Site-owned; no licence."],
  "dittodan.neocities.org": ["dittodan.neocities.org", "Hobbyist site; no licence."],
  "satoshifinds.org": ["Earlier satoshifinds.org archive (origin not recorded in the file)", "Origin must be traced via the P-number's recorded sources (see sources column)."],
};
const classify = (hosts) => {
  const found = [];
  for (const h of hosts) { const k = Object.keys(HOST_NOTES).find((x) => h === x || h.endsWith("." + x) || h.endsWith(x)); if (k) found.push(k); }
  return [...new Set(found)];
};
const ACTION_THIRD = "REMOVE from public site (or hide behind a text link to the source); replace with owner scan, an original diagram, or a licensed photo. Do not re-host.";

const OUT = path.join(root, "image-audit-out");
fs.mkdirSync(OUT, { recursive: true });
const rows = [];
const add = (file, category, ids, hosts, urls, evidence, rights, action, risk) =>
  rows.push({ file, bytes: fs.statSync(path.join(root, file)).size, category, linked_ids: [...ids].join(" "), likely_source: hosts.join("; "), source_urls: [...urls].slice(0, 3).join(" | "), evidence, rights_status: rights, proposed_action: action, risk });

const files = [...walk("public"), ...walk("content/projects"), ...fs.readdirSync(root).filter((f) => /^PREVIEW.*\.png$/.test(f))]
  .filter((f) => IMG.test(f));

for (const f of files) {
  const p = f.replace(/\\/g, "/");
  if (p.startsWith("public/archive/pikachu/images/") || p.startsWith("public/archive/pikachu/thumbs/")) {
    const sub = p.includes("/thumbs/") ? "thumbs/" : "images/";
    const name = path.posix.basename(p);
    let e = byImage.get(sub + name);
    if (!e && sub === "thumbs/") { const id = name.replace(/\.webp$/, ""); const c = cardById.get(id); if (c) e = { ids: new Set([id]), hosts: new Set((c.sources || []).map(host)), pages: new Set(c.sources || []), originals: new Set(), notes: new Set(["cards.json"]) }; }
    if (!e) { add(p, sub === "thumbs/" ? "pikachu-thumb" : "pikachu-image", [], ["(unreferenced)"], [], "File is not referenced by records.json", "Unknown", "REMOVE (orphan file)", "high"); continue; }
    const cls = classify([...e.hosts]);
    const names = cls.map((k) => HOST_NOTES[k][0]);
    const inherited = e.hosts.size === 1 && e.hosts.has("satoshifinds.org");
    let trace = [];
    if (inherited) for (const id of e.ids) { const c = cardById.get(id); if (c) { trace.push(...(c.sources || [])); classify((c.sources || []).map(host)).forEach((k) => names.push(HOST_NOTES[k][0] + " (via earlier P-record)")); } }
    add(p, sub === "thumbs/" ? "pikachu-thumb" : "pikachu-image", e.ids, [...new Set(names)], [...e.originals, ...e.pages, ...trace], [...e.notes].join(","), "No reuse licence found; third-party photo or scan", ACTION_THIRD, "high");
  } else if (p.startsWith("public/archive/pikachu/scans/")) {
    const id = path.posix.basename(p).replace(/\.\w+$/, ""); const c = cardById.get(id);
    const cls = classify((c?.sources || []).map(host));
    add(p, "pikachu-scan", [id], cls.map((k) => HOST_NOTES[k][0]), c?.sources || [], "cards.json sources for " + id, cls.includes("bulbagarden.net") ? "Bulbapedia-sourced (non-commercial licence at best)" : "No reuse licence found", ACTION_THIRD, "high");
  } else if (p.startsWith("public/archive/pikachu/backs/")) {
    const name = path.posix.basename(p); const e = backsByFile.get(name);
    const srcs = [...(e?.srcs || [])]; const cls = classify(srcs.map(host));
    const guess = !e ? ["Likely own composite or screenshot (no source recorded)"] : cls.map((k) => HOST_NOTES[k][0]);
    add(p, "pikachu-back", e?.ids || [], guess, srcs, e ? "details.json back.sources" : "Not referenced in details.json", e ? "No reuse licence found" : "Unknown; confirm whether Satoshi-made", e ? ACTION_THIRD : "CONFIRM with owner whether this is an original graphic; otherwise remove", e ? "high" : "medium");
  } else if (p.startsWith("public/archive/pikachu/downloads/pages/")) {
    add(p, "pikachu-share-page", [], ["Composite of the third-party images above"], [], "Share-page composite generated from records.json images", "Derivative of unlicensed images", "REMOVE; regenerate only from cleared images", "high");
  } else if (p.startsWith("public/archive/pikachu/timelines/")) {
    add(p, "pikachu-timeline-svg", [], ["Composite of the third-party images above (if images embedded)"], [], "SVG timelines embed archive images", "Derivative of unlicensed images", "REGENERATE from cleared images only", "high");
  } else if (p.startsWith("public/archive/carddass/fronts/")) {
    add(p, "carddass-front", [path.posix.basename(p).replace(/\.\w+$/, "")], ["PokeBoon JAPAN (credited on /carddass pages)"], [], "Site credits 'Fronts: PokeBoon JAPAN' on /carddass/[id]", "No reuse licence on file; card art © Nintendo/Creatures/GAME FREAK", "HOLD: obtain written permission from PokeBoon JAPAN or replace the catalog with an original text/table index; keep at most a few small cropped examples", "high");
  } else if (p.startsWith("public/archive/carddass/backs/")) {
    const id = path.posix.basename(p).replace(/(-green)?\.\w+$/, ""); const c = catalog.find((x) => x.id === id);
    add(p, "carddass-back", [id], [c ? `${c.backSource} / ${c.greenBackSource}` : "JapanPokeDB / checklist listing (book p.236)"], [], "catalog.json backSource", "No reuse licence on file", "HOLD: ask JapanPokeDB for permission or replace with owner photographs", "high");
  } else if (p.startsWith("public/archive/carddass/pages/") || p.startsWith("public/archive/carddass/thumbs/")) {
    add(p, p.includes("/thumbs/") ? "carddass-book-thumb" : "carddass-book-page", [], ["'Before the Booster' book page by Satoshi (layout/text original; embeds third-party card images)"], [], "Book pages composite card images from PokeBoon JAPAN / JapanPokeDB", "Layout original; embedded card images unlicensed", "REVIEW per page: keep text-only pages; regenerate image pages from cleared images", "medium");
  } else if (p.startsWith("public/archive/carddass/sets/")) {
    add(p, "carddass-set-composite", [], ["Composite of all 309 PokeBoon JAPAN fronts"], [], "Part 1/2 set overview", "Derivative of unlicensed images", "REMOVE or replace with an original numbered grid with no card art", "high");
  } else if (p.startsWith("public/before-the-booster/") || p.startsWith("public/archive/before-the-booster-cover") || p.startsWith("public/archive/carddass-identify")) {
    const own = /cover|social-card|icon\.svg/.test(p);
    add(p, "book-asset", [], [own ? "Original cover/branding by Satoshi (confirm no card art)" : "Book page excerpt containing third-party card images"], [], "Derived from 'Before the Booster'", own ? "Likely original" : "Derivative of unlicensed images", own ? "KEEP after owner confirms cover contains no card art" : "REVIEW: replace card imagery with cleared images", own ? "low" : "medium");
  } else if (p.startsWith("content/projects/1998-kfc-pokemon/")) {
    const n = path.posix.basename(p);
    const orig = p.includes("/originals/");
    const own = /complete-set\.(svg)$/.test(n);
    add(p, "kfc-project", [], own ? ["Satoshi layout (composite)"] : ["Bulbagarden Archives (stated in Sources_and_corrections.txt)"], ["https://archives.bulbagarden.net/wiki/Category:Fast_food_restaurant_toys"], "Sources_and_corrections.txt: 'Original files downloaded from Bulbagarden Archives'", own ? "Derivative of Bulbagarden-sourced scans" : "Bulbagarden Archives: non-commercial licence at best / non-free card art", orig ? "REMOVE original" : "REMOVE; replace with owner photographs (KFC toys/cards are cheap to buy) or an original diagram", "high");
  } else if (/^PREVIEW/.test(p)) {
    add(p, "repo-preview", [], ["Screenshots of the site (contain archive images)"], [], "Root-level preview PNGs", "Derivative", "REMOVE from repo root (not used by the site)", "low");
  } else if (p.endsWith("icon.svg") || p.endsWith("favicon.ico") || p.startsWith("public/images/blog/")) {
    add(p, "site-asset", [], ["Original/site branding"], [], "", "Original", "KEEP", "low");
  } else {
    add(p, "other", [], ["Unknown"], [], "", "Unknown", "REVIEW", "medium");
  }
}

// ---- output ------------------------------------------------------------------------------
const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
const cols = ["file", "bytes", "category", "linked_ids", "likely_source", "source_urls", "evidence", "rights_status", "proposed_action", "risk"];
fs.writeFileSync(path.join(OUT, "image-audit.csv"), [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n") + "\n");

const by = (k) => rows.reduce((m, r) => ((m[r[k]] = (m[r[k]] || { n: 0, b: 0 })), m[r[k]].n++, (m[r[k]].b += r.bytes), m), {});
const cat = by("category");
const FAMILY = [
  [/bulbapedia|bulbagarden/i, "Bulbapedia / Bulbagarden Archives"],
  [/PSA|Collectors/i, "PSA cert / set-registry photos"],
  [/Trading Card Database/i, "TCDB user uploads"],
  [/Elite Fourum|Imgur/i, "Elite Fourum / forum uploads"],
  [/japanesepokecard/i, "japanesepokecard.com"],
  [/Laststicker/i, "Laststicker"],
  [/eBay/i, "eBay listings"],
  [/Yahoo/i, "Yahoo Japan listings"],
  [/Fanatics/i, "Fanatics Collect"],
  [/CGC/i, "CGC marketing"],
  [/Stickerpedia/i, "Pokémon Stickerpedia"],
  [/Hidden Temple/i, "Hidden Temple Collectibles"],
  [/earlier satoshifinds/i, "Earlier site image, origin not recorded"],
];
const fam = (s) => (FAMILY.find(([re]) => re.test(s)) || [0, s || "Other / unknown"])[1];
const srcCount = {};
for (const r of rows.filter((r) => ["pikachu-image", "pikachu-scan", "pikachu-back", "kfc-project"].includes(r.category))) {
  const fams = new Set(r.likely_source.split("; ").map(fam));
  for (const s of fams) srcCount[s] = (srcCount[s] || 0) + 1;
}
const mb = (b) => (b / 1048576).toFixed(1) + " MB";
let md = `# Image audit\n\nGenerated by \`node scripts/audit-images.mjs\` on ${new Date().toISOString().slice(0, 10)}. Full per-file list: \`image-audit.csv\`. **Nothing has been deleted or replaced**; this is a proposal for the owner to approve.\n\n`;
md += `Files audited: **${rows.length}** (${mb(rows.reduce((a, r) => a + r.bytes, 0))}).\n\n## By category\n\n| Category | Files | Size | Typical proposed action |\n|---|---:|---:|---|\n`;
for (const [k, v] of Object.entries(cat).sort((a, b) => b[1].n - a[1].n)) md += `| ${k} | ${v.n} | ${mb(v.b)} | ${rows.find((r) => r.category === k).proposed_action.slice(0, 110)} |\n`;
md += `\n## Where the archive images actually came from (files under pikachu images/scans/backs plus the KFC project; a file with several recorded sources counts once per source)\n\n| Source | Files |\n|---|---:|\n`;
for (const [k, v] of Object.entries(srcCount).sort((a, b) => b[1] - a[1])) md += `| ${k} | ${v} |\n`;
md += `\nBulbagarden is one of many third-party sources. The Pikachu archive pulls most images from TCDB, PSA cert photos, eBay listings, forum posts and retailer pages, none of which grant a reuse licence. Card art itself is also © Nintendo / Creatures / GAME FREAK, which a photo licence can never cover.\n`;
fs.writeFileSync(path.join(OUT, "IMAGE-AUDIT.md"), md);
console.log(md);
