#!/usr/bin/env node
// Find legitimately reusable images for blog posts.
//
//   node scripts/find-images.mjs search "pokemon booster pack" "pokemon cards" [--limit 20] [--out .image-staging]
//   node scripts/find-images.mjs verify  .image-staging/candidates.json [id-prefix ...]   (re-checks licences on the source pages)
//   node scripts/find-images.mjs promote <candidate-id> <post-slug> [--caption "..."] [--staging .image-staging]
//
// Sources: Openverse API (Flickr, Wikimedia and others) and the Wikimedia Commons API.
// ONLY commercial-use licences pass: CC0, Public Domain Mark / PD, CC BY, CC BY-SA.
// (Our channels are monetized, so NC and ND are rejected. See docs/IMAGE-PLAYBOOK.md.)
//
// `search` downloads candidates to the staging folder (git-ignored) and writes candidates.json.
// `promote` copies one candidate to public/images/blog/<slug>/ and appends a ledger entry to data/image-rights.json.
// Nothing here ever scrapes eBay, auction houses, PSA, Bulbapedia, forums or Google Images.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const UA = "SatoshiFinds/1.0 (https://satoshifinds.org)";
const ROOT = process.cwd();
const LEDGER = path.join(ROOT, "data", "image-rights.json");

// Normalised allow-list. Anything else is rejected, never "probably fine".
export const ALLOWED = [
  { id: "CC0-1.0", re: /^(cc0|cc0 1\.0|cc zero)/i, url: "https://creativecommons.org/publicdomain/zero/1.0/" },
  { id: "PDM-1.0", re: /^(pdm|public domain mark|public domain)/i, url: "https://creativecommons.org/publicdomain/mark/1.0/" },
  { id: "CC-BY", re: /^cc[- ]by[- ]?(\d\.\d)$/i },
  { id: "CC-BY-SA", re: /^cc[- ]by[- ]sa[- ]?(\d\.\d)$/i },
];
const REJECT = /(\bnc\b|non-?commercial|\bnd\b|no-?deriv|fair use|non-?free|copyrighted|all rights|unknown|gfdl only)/i;

export function normaliseLicense(raw) {
  const s = String(raw || "").trim().replace(/\s+/g, " ");
  if (!s || REJECT.test(s)) return null;
  for (const a of ALLOWED) {
    const m = s.match(a.re);
    if (!m) continue;
    if (a.id === "CC-BY") return `CC BY ${m[1]}`;
    if (a.id === "CC-BY-SA") return `CC BY-SA ${m[1]}`;
    if (a.id === "CC0-1.0") return "CC0 1.0";
    return "Public Domain";
  }
  return null;
}

const strip = (h) => String(h || "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();
const slugify = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (res.ok) return await res.json();
      if (res.status !== 429 && res.status < 500) throw new Error(`HTTP ${res.status}`);
    } catch (e) { if (i === tries - 1) throw e; }
    await sleep(1500 * (i + 1));
  }
}

// ---- Openverse ------------------------------------------------------------------------------
async function searchOpenverse(term, limit) {
  const url = "https://api.openverse.org/v1/images/?" + new URLSearchParams({ q: term, license: "cc0,pdm,by,by-sa", page_size: String(Math.min(limit, 40)) });
  const data = await getJson(url);
  return (data.results || []).map((r) => {
    const license = normaliseLicense(r.license === "pdm" ? "Public Domain" : r.license === "cc0" ? "CC0" : `CC ${r.license.toUpperCase()} ${r.license_version}`);
    return {
      provider: `openverse/${r.source || r.provider}`,
      title: strip(r.title) || "(untitled)",
      author: strip(r.creator) || "",
      author_url: r.creator_url || "",
      source_url: r.foreign_landing_url,
      download_url: r.url,
      license,
      license_url: r.license_url || "",
      width: r.width, height: r.height,
      attribution_hint: r.attribution || "",
      keyword: term,
    };
  });
}

// ---- Wikimedia Commons ----------------------------------------------------------------------
async function searchCommons(term, limit) {
  const base = "https://commons.wikimedia.org/w/api.php?";
  const s = await getJson(base + new URLSearchParams({ action: "query", list: "search", srsearch: `${term} filetype:bitmap`, srnamespace: "6", srlimit: String(Math.min(limit, 50)), format: "json" }));
  const titles = (s.query?.search || []).map((x) => x.title);
  if (!titles.length) return [];
  const d = await getJson(base + new URLSearchParams({ action: "query", titles: titles.slice(0, 50).join("|"), prop: "imageinfo", iiprop: "url|extmetadata|size|mime", iiurlwidth: "1600", format: "json" }));
  const out = [];
  for (const p of Object.values(d.query?.pages || {})) {
    const ii = p.imageinfo?.[0]; if (!ii) continue;
    const m = ii.extmetadata || {};
    const val = (k) => strip(m[k]?.value);
    const lic = normaliseLicense(val("LicenseShortName"));
    out.push({
      provider: "wikimedia-commons",
      title: p.title.replace(/^File:/, "").replace(/\.\w+$/, ""),
      author: val("Artist").split(/ - Wikimedia Commons| \(Want to use/)[0].slice(0, 90),
      author_url: "",
      source_url: `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, "_")).replace(/%3A/g, ":")}`,
      download_url: ii.thumburl || ii.url,
      license: lic,
      license_url: val("LicenseUrl") || (lic === "Public Domain" ? "https://commons.wikimedia.org/wiki/Commons:Licensing" : ""),
      width: ii.width, height: ii.height,
      restrictions: val("Restrictions"),
      description: val("ImageDescription").slice(0, 200),
      keyword: term,
    });
  }
  return out;
}

async function download(url, file) {
  for (let i = 0; i < 3; i++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) { fs.writeFileSync(file, Buffer.from(await res.arrayBuffer())); return; }
    if (res.status !== 429 && res.status < 500) throw new Error(`HTTP ${res.status} for ${url}`);
    await sleep(2000 * (i + 1));
  }
  throw new Error(`download failed: ${url}`);
}

const sha256 = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

async function cmdSearch(terms, opts) {
  if (!terms.length) throw new Error("Give at least one keyword.");
  const out = path.resolve(opts.out || ".image-staging");
  fs.mkdirSync(out, { recursive: true });
  const limit = Number(opts.limit || 20);
  const found = new Map();
  for (const term of terms) {
    for (const fn of [searchOpenverse, searchCommons]) {
      try { for (const c of await fn(term, limit)) if (c.license && c.source_url && c.author !== undefined && !found.has(c.source_url)) found.set(c.source_url, c); }
      catch (e) { console.error(`  ! ${fn.name} "${term}": ${e.message}`); }
    }
  }
  const today = new Date().toISOString().slice(0, 10);
  const list = [];
  for (const c of found.values()) {
    if (!c.author || /^unknown$/i.test(c.author)) c.flag = "no author recorded; do not use unless you can name one";
    if (c.restrictions) c.flag = `Commons restriction tag: "${c.restrictions}" (logos/trademarks: a PD copyright tag does not remove trademark rules; do not use as a design element)`;
    const ext = (new URL(c.download_url).pathname.match(/\.(jpe?g|png|webp|gif|svg)$/i) || [".jpg"])[0].toLowerCase();
    const id = `${c.provider.split("/")[0].slice(0, 4)}-${slugify(c.title)}-${crypto.createHash("sha1").update(c.source_url).digest("hex").slice(0, 6)}`;
    const file = path.join(out, id + ext);
    try { await download(c.download_url, file); } catch (e) { console.error(`  ! skip ${c.title}: ${e.message}`); continue; }
    list.push({ candidate_id: id, staged_file: path.relative(ROOT, file), sha256: sha256(file), checked: today, status: "candidate (licence NOT yet verified on source page)", ...c });
    await sleep(250);
  }
  const cfile = path.join(out, "candidates.json");
  const prior = fs.existsSync(cfile) ? JSON.parse(fs.readFileSync(cfile, "utf8")) : [];
  const merged = [...prior.filter((p) => !list.some((n) => n.candidate_id === p.candidate_id)), ...list];
  fs.writeFileSync(cfile, JSON.stringify(merged, null, 2));
  console.log(`\n${list.length} commercial-use candidates staged in ${path.relative(ROOT, out)}/ (metadata: candidates.json)`);
  for (const c of list) console.log(`  ${c.candidate_id}\n    ${c.license} | ${c.author || "?"} | ${c.source_url}${c.flag ? "\n    FLAG: " + c.flag : ""}`);
  console.log("\nNEXT: look at each image, run `verify`, then `promote` only the ones you will really use.");
}

// Re-open the source page and confirm the licence text is really there. Unclear = reject.
async function cmdVerify(file, only = []) {
  const list = JSON.parse(fs.readFileSync(file, "utf8"));
  for (const c of list) {
    if (only.length && !only.some((o) => c.candidate_id.startsWith(o))) continue;
    let ok = false, note = "";
    try {
      if (c.provider === "wikimedia-commons") {
        const t = decodeURIComponent(c.source_url.split("/wiki/")[1]).replace(/_/g, " ");
        const d = await getJson("https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({ action: "query", titles: t, prop: "imageinfo", iiprop: "extmetadata", format: "json" }));
        const m = Object.values(d.query.pages)[0].imageinfo?.[0]?.extmetadata || {};
        const lic = normaliseLicense(strip(m.LicenseShortName?.value));
        ok = lic === c.license; note = `Commons says: ${strip(m.LicenseShortName?.value)}`;
      } else {
        const html = await (await fetch(c.source_url, { headers: { "User-Agent": "Mozilla/5.0 " + UA } })).text();
        const code = c.license.startsWith("CC BY-SA") ? "by-sa" : c.license.startsWith("CC BY") ? "by" : c.license.startsWith("CC0") ? "zero" : "mark";
        const ver = (c.license.match(/\d\.\d/) || [""])[0];
        const re = code === "zero" ? /publicdomain\/zero\/1\.0/ : code === "mark" ? /publicdomain\/mark\/1\.0/ : new RegExp(`licenses/${code}/${ver.replace(".", "\\.")}`);
        ok = re.test(html); note = ok ? "licence URL found on source page" : "licence URL NOT found on source page (page may block bots; check by hand or drop it)";
      }
    } catch (e) { note = `verify error: ${e.message}`; }
    c.verified = ok; c.verify_note = note; c.status = ok ? "verified" : "UNVERIFIED: do not use";
    console.log(`${ok ? "OK  " : "FAIL"} ${c.candidate_id}: ${note}`);
    await sleep(400);
  }
  fs.writeFileSync(file, JSON.stringify(list, null, 2));
}

function buildCaption(c) {
  const by = c.author ? ` by ${c.author}` : "";
  const hint = c.license.startsWith("CC BY-SA") ? " Shared under the same licence." : "";
  return `"${c.title}"${by}, ${c.license}, via ${c.source_url}.${hint}`;
}

function cmdPromote(id, slug, opts) {
  if (!id || !slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error("usage: promote <candidate-id> <post-slug>");
  const staging = path.resolve(opts.staging || ".image-staging");
  const list = JSON.parse(fs.readFileSync(path.join(staging, "candidates.json"), "utf8"));
  const c = list.find((x) => x.candidate_id === id);
  if (!c) throw new Error(`No candidate ${id}`);
  if (c.flag && !opts.force) throw new Error(`${id} is flagged: ${c.flag}. Resolve or pass --force with a written reason in --caption.`);
  if (!c.verified) throw new Error(`${id} has not passed \`verify\`. Unclear licence = don't use.`);
  const ext = path.extname(c.staged_file);
  const name = `${slugify(c.title) || id}${ext}`;
  const dir = path.join(ROOT, "public", "images", "blog", slug);
  fs.mkdirSync(dir, { recursive: true });
  const dest = path.join(dir, name);
  fs.copyFileSync(path.join(ROOT, c.staged_file), dest);
  const ledger = fs.existsSync(LEDGER) ? JSON.parse(fs.readFileSync(LEDGER, "utf8")) : { version: 1, images: [] };
  const rel = path.relative(path.join(ROOT, "public"), dest).split(path.sep).join("/");
  if (ledger.images.some((e) => e.file === "/" + rel)) throw new Error("already in ledger");
  ledger.images.push({
    file: "/" + rel, kind: "third-party", post: slug, title: c.title, author: c.author, author_url: c.author_url || "",
    source_url: c.source_url, license: c.license, license_url: c.license_url, checked: c.checked, sha256: sha256(dest),
    changes: opts.changes || "none", caption: opts.caption || buildCaption(c),
    subject_note: "Photo licence covers the photograph only. Any card or packaging artwork shown remains © its rights holders and is shown small, for editorial identification.",
  });
  fs.writeFileSync(LEDGER, JSON.stringify(ledger, null, 2) + "\n");
  console.log(`Promoted to public${"/" + rel}\nLedger updated. Embed with: ![alt text](/${rel})`);
}

function parse(argv) {
  const pos = [], opts = {};
  for (let i = 0; i < argv.length; i++) { if (argv[i].startsWith("--")) opts[argv[i].slice(2)] = argv[++i]; else pos.push(argv[i]); }
  return { pos, opts };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { pos, opts } = parse(process.argv.slice(2));
  const [cmd, ...rest] = pos;
  try {
    if (cmd === "search") await cmdSearch(rest, opts);
    else if (cmd === "verify") await cmdVerify(rest[0] || ".image-staging/candidates.json", rest.slice(1));
    else if (cmd === "promote") cmdPromote(rest[0], rest[1], opts);
    else { console.log(fs.readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(1, 11).join("\n")); process.exit(cmd ? 1 : 0); }
  } catch (e) { console.error("ERROR:", e.message); process.exit(1); }
}
