#!/usr/bin/env node
// Builds the committed Pokémon set-guide snapshot in src/data/sets/ so /sets
// pages never depend on a flaky API at build time.
//
// Sources, in order:
//   1. pokemontcg.io API: set metadata, card list, card images, TCGplayer prices
//      (retried with exponential backoff; it has been returning 500s lately).
//   2. GitHub PokemonTCG/pokemon-tcg-data dump: set metadata + card list +
//      images when the API is down (no prices).
//   3. tcgcsv.com (public daily mirror of the TCGplayer catalog): exact
//      TCGplayer product IDs for every card, sealed products (ETB, booster box,
//      booster bundle), and TCGplayer market prices dated to tcgcsv's last update.
//
// Usage: node scripts/build-set-data.mjs [setId ...]
// Every network call has a 20 s timeout.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, "data/sets/config.json"), "utf8"));
const OUT_DIR = path.join(ROOT, "src/data/sets");
const API = "https://api.pokemontcg.io/v2";
const DUMP = "https://raw.githubusercontent.com/PokemonTCG/pokemon-tcg-data/master";
const TCGCSV = "https://tcgcsv.com/tcgplayer/3";
const TIMEOUT_MS = 20_000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(url, { retries = 4, label = url } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { "User-Agent": "satoshifinds-set-data/1.0 (+https://www.satoshifinds.org)" },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        const wait = 1500 * 2 ** attempt;
        console.warn(`  ${label}: ${error.message}; retry ${attempt + 1}/${retries} in ${wait / 1000}s`);
        await sleep(wait);
      }
    }
  }
  throw new Error(`${label}: ${lastError?.message || "failed"}`);
}

async function fetchText(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.text()).trim();
}

function curlText(url) {
  const result = spawnSync("curl", ["-fsS", "--max-time", "20", "-A", "satoshifinds-set-data/1.0", url], { encoding: "utf8" });
  if (result.status !== 0) throw new Error((result.stderr || result.stdout || "curl failed").trim() || `curl exit ${result.status}`);
  return result.stdout.trim();
}

function tcgcsvCatalogStamp() {
  try {
    return parseStamp(curlText("https://tcgcsv.com/last-updated.txt"));
  } catch (error) {
    console.warn(`tcgcsv last-updated.txt: ${error.message}`);
    return null;
  }
}

/** tcgcsv last-updated uses +0000, which Date.parse rejects. */
function parseStamp(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const iso = raw.replace(/([+-]\d{2})(\d{2})$/, "$1:$2");
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

const isoDate = (value) => {
  // pokemontcg.io dates look like 2025/01/17 or 2026/10/15 15:00:00.
  const match = String(value || "").match(/(\d{4})[/-](\d{2})[/-](\d{2})/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : null;
};

const normalizeName = (value) =>
  String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/♀/g, " f ")
    .replace(/♂/g, " m ")
    // TCGplayer often stores "Charizard ex - 199/165".
    .replace(/\s*-\s*\d+\/\d+\s*$/g, " ")
    .replace(/\(.*?\)|\[.*?\]/g, " ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .trim();

const numerator = (value) => {
  const head = String(value || "").split("/")[0].trim();
  return /^\d+$/.test(head) ? String(Number(head)) : head.toUpperCase();
};

const round2 = (value) => (typeof value === "number" && Number.isFinite(value) ? Math.round(value * 100) / 100 : null);

let dumpSetsCache;
async function dumpSets() {
  dumpSetsCache ??= await fetchJson(`${DUMP}/sets/en.json`, { retries: 2, label: "github sets" });
  return dumpSetsCache;
}

async function loadPokemonTcg(setId) {
  const existingPath = path.join(OUT_DIR, `${setId}.json`);
  const refresh = process.argv.includes("--refresh-cards");
  if (!refresh && fs.existsSync(existingPath)) {
    const prev = JSON.parse(fs.readFileSync(existingPath, "utf8"));
    return {
      set: {
        id: prev.setId,
        name: prev.name,
        series: prev.series,
        ptcgoCode: prev.ptcgoCode,
        releaseDate: prev.releaseDate,
        printedTotal: prev.printedTotal,
        total: prev.total,
        images: prev.images,
      },
      cards: prev.cards.map((card) => ({
        id: card.id,
        name: card.name,
        number: card.number,
        rarity: card.rarity,
        supertype: card.supertype,
        artist: card.artist,
        images: card.image,
        tcgplayer: null,
      })),
      source: prev.sources?.cards || "snapshot",
    };
  }
  const select = "id,name,number,rarity,supertype,subtypes,images,tcgplayer,artist";
  try {
    const set = (await fetchJson(`${API}/sets/${setId}`, { label: `pokemontcg.io set ${setId}` })).data;
    const cards = [];
    for (let page = 1; page < 10; page += 1) {
      const body = await fetchJson(
        `${API}/cards?q=set.id:${setId}&pageSize=250&page=${page}&select=${select}`,
        { label: `pokemontcg.io cards ${setId} p${page}` },
      );
      cards.push(...body.data);
      if (cards.length >= body.totalCount || !body.data.length) break;
    }
    return { set, cards, source: "pokemontcg.io" };
  } catch (error) {
    console.warn(`  pokemontcg.io unavailable for ${setId} (${error.message}); using the GitHub dump`);
    const set = (await dumpSets()).find((item) => item.id === setId);
    if (!set) throw new Error(`Set ${setId} is not in the GitHub dump`);
    const cards = await fetchJson(`${DUMP}/cards/en/${setId}.json`, { retries: 2, label: `github cards ${setId}` });
    return { set, cards, source: "github-pokemon-tcg-data" };
  }
}

async function loadTcgcsv(groupId) {
  const [products, prices] = await Promise.all([
    fetchJson(`${TCGCSV}/${groupId}/products`, { label: `tcgcsv products ${groupId}` }),
    fetchJson(`${TCGCSV}/${groupId}/prices`, { label: `tcgcsv prices ${groupId}` }),
  ]);
  const priceMap = new Map();
  for (const row of prices.results) {
    if (!priceMap.has(row.productId)) priceMap.set(row.productId, []);
    priceMap.get(row.productId).push(row);
  }
  return { products: products.results, priceMap };
}

const ext = (product, name) => (product.extendedData || []).find((item) => item.name === name)?.value || "";

// The base printing first: holo rares and ex cards list as Holofoil; commons as Normal.
const VARIANT_ORDER = ["Holofoil", "Normal", "Reverse Holofoil", "1st Edition Holofoil", "1st Edition"];
const PTCG_VARIANT_ORDER = ["holofoil", "normal", "reverseHolofoil", "1stEditionHolofoil", "1stEditionNormal", "unlimitedHolofoil"];

function tcgcsvMarket(rows) {
  if (!rows?.length) return null;
  const sorted = [...rows].sort((a, b) => {
    const ia = VARIANT_ORDER.indexOf(a.subTypeName);
    const ib = VARIANT_ORDER.indexOf(b.subTypeName);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  const row = sorted.find((item) => typeof item.marketPrice === "number") || sorted.find((item) => typeof item.midPrice === "number");
  if (!row) return null;
  return { market: round2(row.marketPrice ?? row.midPrice), variant: row.subTypeName };
}

function ptcgMarket(tcgplayer) {
  const prices = tcgplayer?.prices;
  if (!prices) return null;
  for (const key of PTCG_VARIANT_ORDER) {
    const market = prices[key]?.market ?? prices[key]?.mid;
    if (typeof market === "number") return { market: round2(market), variant: key };
  }
  return null;
}

const SEALED_EXCLUDE = /case|code card|pokemon center|exclusive|display|set of|half|\+|bundle \(|sam's|costco|walmart|target|dollar general/i;

function pickSealed(products, priceMap, pattern) {
  const candidates = products
    .filter((product) => !ext(product, "Number"))
    .filter((product) => pattern.test(product.name.replace(/\s*\[.*?\]\s*$/, "")) && !SEALED_EXCLUDE.test(product.name))
    .sort((a, b) => a.productId - b.productId);
  const product = candidates[0];
  if (!product) return null;
  const price = tcgcsvMarket(priceMap.get(product.productId));
  return { productId: product.productId, name: product.name, market: price?.market ?? null };
}

function isPatternVariant(name) {
  return /\((?:poke\s*ball|pokeball|master\s*ball|great\s*ball|premier\s*ball|pattern)\b/i.test(name);
}

function matchProducts(cards, products) {
  const byNumber = new Map();
  for (const product of products) {
    const number = ext(product, "Number");
    if (!number) continue;
    const key = numerator(number);
    if (!byNumber.has(key)) byNumber.set(key, []);
    byNumber.get(key).push(product);
  }
  const matches = new Map();
  for (const card of cards) {
    const candidates = byNumber.get(numerator(card.number)) || [];
    const want = normalizeName(card.name);
    const named = candidates.filter((product) => normalizeName(product.name) === want);
    // Prefer the plain product over "(Poke Ball Pattern)" style variants.
    const plain = named.filter((product) => !isPatternVariant(product.name) && !/[([]/.test(product.name));
    const unpatterned = named.filter((product) => !isPatternVariant(product.name));
    let pick = plain[0] || unpatterned[0] || named[0] || null;
    if (!pick) {
      const unique = candidates.filter((product) => !isPatternVariant(product.name) && !/[([]/.test(product.name));
      if (unique.length === 1) pick = unique[0];
    }
    if (pick) matches.set(card.id, pick);
  }
  return matches;
}

async function buildSet(entry, tcgcsvUpdated) {
  const { setId, slug, tcgcsvGroupId } = entry;
  console.log(`• ${setId} (${slug})`);
  const ptcg = await loadPokemonTcg(setId);
  let csv = null;
  try {
    csv = await loadTcgcsv(tcgcsvGroupId);
  } catch (error) {
    console.warn(`  tcgcsv unavailable for group ${tcgcsvGroupId}: ${error.message}`);
  }
  const matches = csv ? matchProducts(ptcg.cards, csv.products) : new Map();
  const tcgcsvDate = tcgcsvUpdated ? tcgcsvUpdated.slice(0, 10) : null;

  const cards = ptcg.cards
    .map((card) => {
      const product = matches.get(card.id);
      let price = null;
      if (product && csv) {
        const fromCsv = tcgcsvMarket(csv.priceMap.get(product.productId));
        if (fromCsv?.market != null) price = { ...fromCsv, source: "tcgcsv", date: tcgcsvDate };
      }
      if (!price) {
        const fromApi = ptcgMarket(card.tcgplayer);
        if (fromApi?.market != null) price = { ...fromApi, source: "pokemontcg.io", date: isoDate(card.tcgplayer?.updatedAt) };
      }
      return {
        id: card.id,
        number: card.number,
        name: card.name,
        rarity: card.rarity || null,
        supertype: card.supertype || null,
        artist: card.artist || null,
        image: card.images ? { small: card.images.small, large: card.images.large } : null,
        tcgplayerProductId: product ? product.productId : null,
        price,
      };
    })
    .sort((a, b) => {
      const na = Number.parseInt(a.number, 10);
      const nb = Number.parseInt(b.number, 10);
      if (Number.isFinite(na) && Number.isFinite(nb) && na !== nb) return na - nb;
      return a.number.localeCompare(b.number, "en", { numeric: true });
    });

  const sealed = csv
    ? {
        etb: pickSealed(csv.products, csv.priceMap, /elite trainer box$/i),
        boosterBox: pickSealed(csv.products, csv.priceMap, /booster box$/i),
        boosterBundle: pickSealed(csv.products, csv.priceMap, /booster bundle$/i),
        source: "tcgcsv",
        date: tcgcsvDate,
      }
    : null;

  const set = ptcg.set;
  return {
    setId,
    slug,
    name: set.name,
    series: set.series,
    ptcgoCode: set.ptcgoCode || null,
    releaseDate: isoDate(set.releaseDate),
    printedTotal: set.printedTotal,
    total: set.total,
    images: set.images || null,
    tcgcsvGroupId,
    sources: {
      cards: ptcg.source,
      prices: csv ? "tcgcsv" : ptcg.source === "pokemontcg.io" ? "pokemontcg.io" : null,
      tcgcsvUpdated: tcgcsvUpdated || null,
      generatedAt: new Date().toISOString(),
    },
    sealed,
    cards,
  };
}

async function main() {
  const only = new Set(process.argv.slice(2));
  const entries = CONFIG.sets.filter((entry) => !only.size || only.has(entry.setId) || only.has(entry.slug));
  let tcgcsvUpdated = null;
  try {
    tcgcsvUpdated = tcgcsvCatalogStamp();
  } catch (error) {
    console.warn(`tcgcsv last-updated unavailable: ${error.message}`);
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const failures = [];
  for (const entry of entries) {
    try {
      const data = await buildSet(entry, tcgcsvUpdated);
      fs.writeFileSync(path.join(OUT_DIR, `${entry.setId}.json`), `${JSON.stringify(data)}\n`);
      const exact = data.cards.filter((card) => card.tcgplayerProductId).length;
      const priced = data.cards.filter((card) => card.price).length;
      console.log(`  ${data.cards.length} cards · ${exact} exact TCGplayer · ${priced} priced · ETB ${data.sealed?.etb?.market ?? "-"} · box ${data.sealed?.boosterBox?.market ?? "-"}`);
    } catch (error) {
      failures.push(`${entry.setId}: ${error.message}`);
      console.error(`  FAILED ${entry.setId}: ${error.message} (keeping the previous snapshot)`);
    }
  }
  // The index lists every configured set that has a snapshot file.
  const index = CONFIG.sets
    .map((entry) => {
      const file = path.join(OUT_DIR, `${entry.setId}.json`);
      return fs.existsSync(file) ? entry.setId : null;
    })
    .filter(Boolean);
  fs.writeFileSync(path.join(OUT_DIR, "index.json"), `${JSON.stringify({ sets: index }, null, 2)}\n`);
  if (failures.length) {
    console.error(`\n${failures.length} set(s) failed:\n${failures.join("\n")}`);
    process.exitCode = 1;
  }
}

main();
