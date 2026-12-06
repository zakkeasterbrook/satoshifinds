#!/usr/bin/env node
/**
 * Map exact TCGplayer product IDs for buy-box articles and card records.
 *
 * pokemontcg.io list/search endpoints often 500; the card-by-id endpoint and
 * the prices.pokemontcg.io/tcgplayer/<pokemontcg-id> redirect are used instead.
 * GitHub's PokemonTCG/pokemon-tcg-data dump has card ids but no product ids
 * (and no local cache of those product ids lives in this repo).
 *
 * The first redirect target is usually tcgplayer.com/product/<numeric-id>.
 * That id is recorded only when a TCGplayer catalog row (via tcgcsv.com, a
 * public dump of TCGplayer's catalog) matches the card's name, set and number.
 * 1st Edition / Shadowless / error / exclusive variants stay on search unless
 * the record itself is clearly that variant.
 *
 * Usage:
 *   node scripts/map-tcgplayer-ids.mjs
 *   node scripts/map-tcgplayer-ids.mjs --write
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(SCRIPT_DIR, "..");

export const GITHUB_CARD_DATA = "https://raw.githubusercontent.com/PokemonTCG/pokemon-tcg-data/master/cards/en";
export const POKEMONTCG_API = "https://api.pokemontcg.io/v2/cards";
export const PRICES_REDIRECTOR = "https://prices.pokemontcg.io/tcgplayer";
export const TCGCSV_GROUPS = "https://tcgcsv.com/tcgplayer/3/groups";
export const TCGCSV_PRODUCTS = "https://tcgcsv.com/tcgplayer/3";

/** Roster / article set keys -> pokemontcg.io set id. Jungle is base2, not "jungle". */
export const POKEMONTCG_SET_IDS = {
  "base-set": "base1",
  base: "base1",
  jungle: "base2",
  fossil: "base3",
  "base-set-2": "base4",
  "base set 2": "base4",
  "team-rocket": "base5",
  "team rocket": "base5",
  "gym-heroes": "gym1",
  "gym heroes": "gym1",
  "gym-challenge": "gym2",
  "gym challenge": "gym2",
  "neo-genesis": "neo1",
  "neo genesis": "neo1",
  "evolving-skies": "swsh7",
  "evolving skies": "swsh7",
};

export const SET_LABELS = {
  base1: ["base set", "base"],
  base2: ["jungle"],
  base3: ["fossil"],
  base4: ["base set 2"],
  base5: ["team rocket"],
  gym1: ["gym heroes"],
  gym2: ["gym challenge"],
  neo1: ["neo genesis"],
  swsh7: ["evolving skies", "swsh07", "swsh7"],
};

/** TCGplayer catalog group ids on tcgcsv.com (Pokémon category 3). */
export const TCGCSV_GROUP_IDS = {
  base1: 604, // "Base Set" (unlimited / shadowed) — not 1663 "Base Set (Shadowless)"
  base2: 635,
  base3: 630,
  base4: 605,
  base5: 1373,
  gym1: 1441,
  gym2: 1440,
  neo1: 1396,
  swsh7: 2848,
};

const REJECT_PRODUCT_NAME = /\b(error|misprint|black dot|code card|staff|proxy|altered|japanese|exclusive|case)\b/i;

export function normalizeName(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function parsePrintedNumber(value) {
  const text = String(value || "").trim();
  const match = text.match(/(\d+)\s*\/\s*(\d+)/);
  if (match) return { number: String(Number(match[1])), printed: `${Number(match[1])}/${Number(match[2])}` };
  const digits = text.match(/(\d+)/);
  if (digits) return { number: String(Number(digits[1])), printed: null };
  return null;
}

export function pokemontcgCardId(setId, number) {
  const parsed = parsePrintedNumber(number) || { number: String(number || "").replace(/^0+/, "") };
  if (!setId || !parsed.number) return null;
  return `${setId}-${parsed.number}`;
}

export function extractProductIdFromLocation(location) {
  const text = String(location || "").trim();
  if (!text) return null;
  let url;
  try {
    url = new URL(text, "https://tcgplayer.com");
  } catch {
    return null;
  }
  const dest = url.searchParams.get("u") || url.searchParams.get("url") || url.href;
  let product;
  try {
    product = new URL(dest, "https://tcgplayer.com");
  } catch {
    return null;
  }
  const fromPath = product.pathname.match(/\/product\/(\d+)(?:\/|$)/);
  if (fromPath) return fromPath[1];
  const fromPrices = product.pathname.match(/\/tcgplayer\/(\d+)(?:\/|$)/);
  if (fromPrices) return fromPrices[1];
  return null;
}

export function extractProductIdFromTcgplayerUrl(value) {
  const text = String(value || "").trim();
  if (/^\d+$/.test(text)) return text;
  return extractProductIdFromLocation(text);
}

export function namesMatch(cardName, productName) {
  const card = normalizeName(String(cardName || "").replace(/\bimpostor\b/gi, "imposter"));
  const product = normalizeName(String(productName || "").replace(/\bimpostor\b/gi, "imposter"));
  if (!card || !product) return false;
  if (product === card) return true;
  // "Umbreon VMAX (Alternate Art Secret)" starts with the card name.
  if (product.startsWith(`${card} `)) return true;
  // "Lt. Surge's Pikachu" still matches a Pikachu record when set and number agree.
  // "Dark Charizard" is a different card and must not match Charizard.
  if (product.endsWith(` ${card}`) && /['\u2019]s\s+/i.test(productName)) return true;
  return false;
}

export function numbersMatch(cardNumber, productNumber) {
  const card = parsePrintedNumber(cardNumber);
  const product = parsePrintedNumber(productNumber);
  if (!card || !product) return false;
  return card.number === product.number;
}

export function setMatches(setId, groupName) {
  const labels = SET_LABELS[setId] || [];
  const group = normalizeName(groupName);
  if (!group) return false;
  return labels.some((label) => {
    const expected = normalizeName(label);
    // "Base Set 2" must never satisfy a request for "Base Set".
    if (expected === "base set") return group === "base set";
    // "SWSH07: Evolving Skies" ends with the set label.
    return group === expected || group.endsWith(` ${expected}`);
  });
}

export function productIsClearMatch(card, product) {
  if (!card || !product) return false;
  const productName = product.name || product.cleanName || "";
  if (REJECT_PRODUCT_NAME.test(productName) && !REJECT_PRODUCT_NAME.test(card.name || "")) return false;
  if (card.variant === "unlimited") {
    if (/\b(1st edition|first edition|shadowless)\b/i.test(productName)) return false;
  }
  if (card.variant === "1st-edition" && !/\b(1st|first edition)\b/i.test(productName)) {
    // 1st Edition is usually a printing on a different group/product; do not
    // accept the generic unlimited product as a clear variant match.
    return false;
  }
  if (card.variant === "shadowless" && !/\bshadowless\b/i.test(productName)) return false;
  const number = productNumber(product);
  return (
    namesMatch(card.name, productName) &&
    numbersMatch(card.number || card.printedNumber, number) &&
    setMatches(card.setId, product.groupName || "")
  );
}

export const VINTAGE_SET_IDS = new Set(["base1", "base2", "base3", "base4", "base5", "gym1", "gym2", "neo1"]);

/** Printing of a single TCGplayer product, from its catalog name, group, or vintage set. */

function isCatalogPrintingVariant(value) {
  const text = String(value || "").trim();
  if (!text) return false;
  return /^(?:(?:1st|first) edition|shadowless|unlimited|reverse holo|holo(?:foil)?|non-?holo|alternate art(?: secret)?|alt art(?: secret)?|secret rare|full art|promo|staff(?: promo)?|pre-?release|exclusive)$/i.test(text);
}

export function catalogPrinting(product, setId) {
  const name = String(product?.name || product?.cleanName || "");
  const group = String(product?.groupName || "");
  const blob = `${name} ${group}`;
  if (/\bshadowless\b/i.test(blob)) return "Shadowless";
  if (/\b1st edition\b|\bfirst edition\b/i.test(blob)) return "1st Edition";
  if (/\breverse holo\b/i.test(blob)) return "Reverse Holo";
  const paren = name.match(/\(([^)]+)\)\s*$/);
  if (paren && isCatalogPrintingVariant(paren[1])) return paren[1].trim();
  if (VINTAGE_SET_IDS.has(setId)) return "Unlimited";
  return null;
}

export function productNumber(product) {

  const ext = Array.isArray(product?.extendedData) ? product.extendedData : [];
  const row = ext.find((item) => /number/i.test(item?.name || "") || /number/i.test(item?.displayName || ""));
  return row?.value || "";
}

export function classifyBuyBoxQuery(query, context = {}) {
  const text = String(query || "").trim();
  const lower = text.toLowerCase();
  if (!text) return { action: "skip", reason: "empty query" };
  if (/\b(star wars|topps|fortnite|one piece|luffy|marvel|sports|baseball)\b/i.test(lower) && !/\bpokemon|pokémon|umbreon|charizard|pikachu\b/i.test(lower)) {
    return { action: "search", reason: "non-Pokémon card; no pokemontcg.io product mapping" };
  }
  if (/\b(elite trainer box|etb|booster box|booster bundle|tin|sealed)\b/i.test(lower)) {
    return { action: "search", reason: "sealed product; pokemontcg.io cards API has no single clean product id" };
  }
  if (/\bumbreon vmax\b/i.test(lower) && /215\s*\/\s*203/.test(text)) {
    return {
      action: "map",
      setId: "swsh7",
      number: "215",
      name: "Umbreon VMAX",
      variant: "alt-art",
      pokemontcgId: "swsh7-215",
      reason: "Evolving Skies alt-art secret 215/203",
    };
  }
  if (/\bbase set\b/i.test(lower) && /\bcharizard\b/i.test(lower) && /4\s*\/\s*102/.test(text)) {
    return {
      action: "map",
      setId: "base1",
      number: "4",
      name: "Charizard",
      variant: "unlimited",
      pokemontcgId: "base1-4",
      reason: "Base Set Charizard 4/102 (primary TCGplayer product; 1st Edition and Shadowless are separate products)",
    };
  }
  const printed = text.match(/(\d+\s*\/\s*\d+)/);
  for (const [label, setId] of Object.entries({
    "evolving skies": "swsh7",
    "base set 2": "base4",
    "base set": "base1",
    jungle: "base2",
    fossil: "base3",
    "team rocket": "base5",
  })) {
    if (lower.includes(label) && printed) {
      const parsed = parsePrintedNumber(printed[1]);
      return {
        action: "map",
        setId,
        number: parsed.number,
        name: text.replace(printed[1], "").replace(/base set(?:\s*2)?|jungle|fossil|team rocket|evolving skies/gi, "").trim(),
        variant: "unlimited",
        pokemontcgId: pokemontcgCardId(setId, parsed.number),
        reason: `parsed from query (${context.slug || "article"})`,
      };
    }
  }
  return { action: "search", reason: "no clean pokemontcg.io card match in the buy-box query" };
}

export function classifyPikachuRecord(card, siblings = []) {
  if (card.language && card.language !== "EN") {
    return { action: "search", reason: "non-English / Japanese card without a clean English TCG match" };
  }
  if (!/^TCG set$/.test(card.kind || "")) {
    return { action: "search", reason: `${card.kind || "unknown kind"}; promo, trophy, error and stamped cards stay on search unless a number and unlimited printing are explicit` };
  }
  const blob = `${card.title} ${card.note} ${(card.variants || []).join(" ")}`;
  if (/\b(1st edition|1st stamp|first edition|shadowless|e3|stamp|error|inverted|missing-stamp|red cheeks|3d stamp)\b/i.test(blob) && !/\bunlimited\b/i.test(blob)) {
    return { action: "search", reason: "1st Edition, Shadowless, stamped or error variant; no clean single product match from pokemontcg.io" };
  }
  if (!/\bunlimited\b/i.test(blob) && !/base set 2/i.test(card.title || "")) {
    return { action: "search", reason: "printing is not clearly the unlimited / standard product" };
  }
  const setKey = detectSetKey(card.title);
  if (!setKey) return { action: "search", reason: "could not identify a pokemontcg.io set from the title" };
  const setId = POKEMONTCG_SET_IDS[setKey];
  // Only N/M printed numbers. Bare digits catch "1st", "1999", and "2001" in notes.
  const printedForm = (value) => {
    const parsed = parsePrintedNumber(value);
    return parsed && parsed.printed ? parsed : null;
  };
  let printed = printedForm(card.title) || printedForm(card.note);
  if (!printed && siblings.length) {
    const sibling = siblings.find((other) => other.id !== card.id && detectSetKey(other.title) === setKey && printedForm(other.title));
    if (sibling) printed = printedForm(sibling.title);
  }
  if (!printed && setId === "base1") printed = parsePrintedNumber("58/102");
  if (!printed) return { action: "search", reason: "no printed number on the unlimited record" };
  return {
    action: "map",
    setId,
    number: printed.number,
    name: "Pikachu",
    variant: "unlimited",
    pokemontcgId: pokemontcgCardId(setId, printed.number),
    reason: "English unlimited TCG set record",
  };
}

export function detectSetKey(title) {
  const text = normalizeName(title);
  if (text.includes("base set 2")) return "base-set-2";
  if (/\bbase\b/.test(text) && !text.includes("base set 2")) return "base-set";
  if (text.includes("jungle")) return "jungle";
  if (text.includes("fossil")) return "fossil";
  if (text.includes("team rocket")) return "team-rocket";
  if (text.includes("gym heroes")) return "gym-heroes";
  if (text.includes("gym challenge")) return "gym-challenge";
  if (text.includes("neo genesis")) return "neo-genesis";
  if (text.includes("evolving skies")) return "evolving-skies";
  return null;
}

export function insertEbayBuyProductId(markdown, productId, printing) {
  const id = String(productId);
  if (!/^\d+$/.test(id)) throw new Error(`Refusing to write non-numeric product id: ${productId}`);
  let next = markdown;
  if (/^ebayBuy:[\s\S]*?^\s*tcgplayerProductId:/m.test(next)) {
    next = next.replace(/^(\s*tcgplayerProductId:\s*)["']?\d+["']?\s*$/m, `$1"${id}"`);
  } else {
    next = insertEbayBuyKey(next, `  tcgplayerProductId: "${id}"`);
  }
  if (printing) {
    const line = `  tcgplayerPrinting: ${JSON.stringify(String(printing))}`;
    if (/^ebayBuy:[\s\S]*?^\s*tcgplayerPrinting:/m.test(next)) {
      next = next.replace(/^\s*tcgplayerPrinting:\s*.*$/m, line);
    } else {
      next = next.replace(/^(\s*tcgplayerProductId:\s*.*)$/m, `$1\n${line}`);
    }
  }
  return next;
}

function insertEbayBuyKey(markdown, line) {
  const lines = markdown.split("\n");
  let start = -1;
  for (let i = 0; i < lines.length; i += 1) {
    if (/^ebayBuy:\s*$/.test(lines[i])) {
      start = i;
      break;
    }
  }
  if (start === -1) throw new Error("No ebayBuy frontmatter block to update.");
  let end = start + 1;
  while (end < lines.length && (/^\s+\S/.test(lines[end]) || lines[end].trim() === "")) {
    if (/^[A-Za-z0-9_-]+:/.test(lines[end])) break;
    end += 1;
  }
  let insertAt = end;
  while (insertAt > start + 1 && lines[insertAt - 1].trim() === "") insertAt -= 1;
  lines.splice(insertAt, 0, line);
  return lines.join("\n");
}

function curl(args, { retries = 4 } = {}) {
  let lastError;
  for (let attempt = 0; attempt < retries; attempt += 1) {
    try {
      const stdout = execFileSync("curl", ["-sS", "--max-time", "20", ...args], {
        encoding: "utf8",
        maxBuffer: 20 * 1024 * 1024,
      });
      return stdout;
    } catch (error) {
      lastError = error;
      const delay = 500 * 2 ** attempt;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, delay);
    }
  }
  throw lastError;
}

function curlStatus(url, extraArgs = [], options = {}) {
  const timeout = String(options.timeout ?? 8);
  const retries = options.retries ?? 2;
  let last = { status: "000", body: "", headers: "" };
  for (let attempt = 0; attempt < retries; attempt += 1) {
    try {
      const raw = execFileSync(
        "curl",
        ["-sS", "--max-time", timeout, "-D", "-", "-o", "-", "-w", "\n__HTTP_STATUS__:%{http_code}", ...extraArgs, url],
        { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 },
      );
      const splitAt = raw.lastIndexOf("\n__HTTP_STATUS__:");
      const status = splitAt === -1 ? "000" : raw.slice(splitAt + "\n__HTTP_STATUS__:".length).trim();
      const headAndBody = splitAt === -1 ? raw : raw.slice(0, splitAt);
      const headerEnd = headAndBody.indexOf("\r\n\r\n");
      const altEnd = headerEnd === -1 ? headAndBody.indexOf("\n\n") : headerEnd;
      const headers = altEnd === -1 ? headAndBody : headAndBody.slice(0, altEnd);
      const body = altEnd === -1 ? "" : headAndBody.slice(altEnd).replace(/^\r?\n\r?\n/, "");
      last = { status, body, headers };
      if (status.startsWith("5") || status === "000") {
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250 * 2 ** attempt);
        continue;
      }
      return last;
    } catch (error) {
      last = { status: "000", body: "", headers: String(error.stderr || error.message || error) };
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250 * 2 ** attempt);
    }
  }
  return last;
}

function headerValue(headers, name) {
  const match = String(headers || "").match(new RegExp(`^${name}:\\s*(.+)$`, "im"));
  return match ? match[1].trim() : "";
}

export function resolveProductIdFromRedirect(pokemontcgId, request = curlStatus) {
  const url = `${PRICES_REDIRECTOR}/${encodeURIComponent(pokemontcgId)}`;
  const response = request(url, ["-I"], { timeout: 8, retries: 1 });
  const location = headerValue(response.headers, "location");
  const id = extractProductIdFromLocation(location);
  return { url, status: response.status, location, productId: id };
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function detectJsonIndent(existing) {
  const trimmed = existing.trimStart();
  if (trimmed.startsWith("[")) {
    const brace = existing.match(/\n( +)\{/);
    if (brace) return brace[1].length;
  }
  const key = existing.match(/\{\n( +)"/);
  if (key) return key[1].length;
  return 2;
}

function writeJson(file, value) {
  let indent = 2;
  try {
    indent = detectJsonIndent(fs.readFileSync(file, "utf8"));
  } catch {
    // New file.
  }
  fs.writeFileSync(file, `${JSON.stringify(value, null, indent)}\n`);
}

function assignProductFields(card, row) {
  let edited = false;
  if (card.tcgplayerProductId !== row.productId) {
    card.tcgplayerProductId = row.productId;
    edited = true;
  }
  if (row.printing && card.tcgplayerPrinting !== row.printing) {
    card.tcgplayerPrinting = row.printing;
    edited = true;
  }
  return edited;
}

function discoverTargets(root) {
  const targets = [];
  const blogDir = path.join(root, "content/blog");
  for (const name of fs.readdirSync(blogDir).filter((file) => file.endsWith(".md") && file !== "README.md").sort()) {
    const file = path.join(blogDir, name);
    const parsed = matter(fs.readFileSync(file, "utf8"));
    if (!parsed.data || !parsed.data.ebayBuy || parsed.data.ebayBuy === false) continue;
    const buy = parsed.data.ebayBuy;
    const query = buy.raw || (Array.isArray(buy.buttons) && buy.buttons[0]?.query) || "";
    const classification = classifyBuyBoxQuery(query, { slug: name.replace(/\.md$/, "") });
    targets.push({
      kind: "article",
      pageType: "article-buy-box",
      id: name.replace(/\.md$/, ""),
      file: path.relative(root, file),
      query,
      existingId: buy.tcgplayerProductId ? String(buy.tcgplayerProductId) : null,
      ...classification,
    });
  }

  const baseCards = readJson(path.join(root, "data/base-set/cards.json"));
  for (const card of baseCards) {
    targets.push({
      kind: "base-set-card",
      pageType: "base-set-card-record",
      id: `base-set-${String(card.number).padStart(3, "0")}`,
      file: "data/base-set/cards.json",
      name: card.name,
      number: String(card.number),
      printedNumber: `${card.number}/102`,
      setId: "base1",
      variant: "unlimited",
      pokemontcgId: pokemontcgCardId("base1", card.number),
      existingId: card.tcgplayerProductId ? String(card.tcgplayerProductId) : null,
      action: "map",
      reason: "English Base Set card record (primary TCGplayer product for name/set/number)",
    });
  }

  const checklistDir = path.join(root, "data/checklists/sets");
  for (const name of fs.readdirSync(checklistDir).filter((file) => file.endsWith(".json")).sort()) {
    const rel = path.join("data/checklists/sets", name);
    const data = readJson(path.join(root, rel));
    const setKey = data.set?.id;
    const setId = POKEMONTCG_SET_IDS[setKey];
    if (!setId) {
      for (const card of data.cards || []) {
        targets.push({
          kind: "checklist-card",
          pageType: "checklist-card-record",
          id: card.id,
          file: rel,
          name: card.name,
          number: card.printedNumber || card.number,
          action: "search",
          reason: "non-Pokémon TCG roster (Topps / World Challenge) or unknown set; skip unless an id is obvious",
        });
      }
      continue;
    }
    for (const card of data.cards || []) {
      targets.push({
        kind: "checklist-card",
        pageType: "checklist-card-record",
        id: card.id,
        file: rel,
        name: card.name,
        number: card.printedNumber || card.number,
        setId,
        variant: "unlimited",
        pokemontcgId: pokemontcgCardId(setId, card.printedNumber || card.number),
        existingId: card.tcgplayerProductId ? String(card.tcgplayerProductId) : null,
        action: "map",
        reason: `${data.set.name} checklist card record (primary product; print variants stay on the same name/number)`,
      });
    }
  }

  const pikachuCards = readJson(path.join(root, "src/data/pikachu/cards.json"));
  for (const card of pikachuCards) {
    const classification = classifyPikachuRecord(card, pikachuCards);
    targets.push({
      kind: "pikachu-record",
      pageType: "pikachu-card-record",
      id: card.id,
      file: "src/data/pikachu/cards.json",
      query: card.title,
      existingId: card.tcgplayerProductId ? String(card.tcgplayerProductId) : null,
      ...classification,
    });
  }

  return targets;
}

function loadCatalog(cache, setId, request = curlStatus) {
  const groupId = TCGCSV_GROUP_IDS[setId];
  if (!groupId) return [];
  if (cache.products.has(setId)) return cache.products.get(setId);
  const response = request(`${TCGCSV_PRODUCTS}/${groupId}/products`);
  if (response.status !== "200") {
    cache.products.set(setId, []);
    cache.warnings.push(`tcgcsv products for ${setId} (group ${groupId}) returned HTTP ${response.status}`);
    return [];
  }
  let data;
  try {
    data = JSON.parse(response.body);
  } catch {
    cache.products.set(setId, []);
    cache.warnings.push(`tcgcsv products for ${setId} were not JSON`);
    return [];
  }
  const groups = cache.groups || {};
  const groupName = groups[groupId] || "";
  const list = (data.results || []).map((product) => ({ ...product, groupName: groupName || product.groupName || "" }));
  cache.products.set(setId, list);
  return list;
}

function loadGroups(cache, request = curlStatus) {
  if (cache.groups) return cache.groups;
  const response = request(TCGCSV_GROUPS);
  cache.groups = {};
  if (response.status !== "200") {
    cache.warnings.push(`tcgcsv groups returned HTTP ${response.status}`);
    return cache.groups;
  }
  try {
    const data = JSON.parse(response.body);
    for (const group of data.results || []) cache.groups[group.groupId] = group.name;
  } catch {
    cache.warnings.push("tcgcsv groups were not JSON");
  }
  return cache.groups;
}

function findCatalogProduct(catalog, card) {
  return catalog.find((product) => productIsClearMatch({ ...card, groupName: product.groupName }, product)) || null;
}

export function mapTarget(target, cache, deps = {}) {
  const request = deps.request || curlStatus;
  const resolve = deps.resolve || ((id) => resolveProductIdFromRedirect(id, request));
  if (target.action !== "map" || !target.pokemontcgId) {
    return {
      ...target,
      result: "search",
      productId: null,
      detail: target.reason || "left on search fallback",
    };
  }
  loadGroups(cache, request);
  if (!cache.redirects) cache.redirects = new Map();
  let redirect = cache.redirects.get(target.pokemontcgId) || { status: "skipped", productId: null, location: "" };
  // Redirects can hang for the full curl timeout, so they run only when
  // requested (sample confirmation) or when a previous call cached one.
  if (cache.verifyRedirects && !cache.redirects.has(target.pokemontcgId)) {
    redirect = resolve(target.pokemontcgId);
    cache.redirects.set(target.pokemontcgId, redirect);
  }
  const catalog = loadCatalog(cache, target.setId, request);
  const expected = {
    name: target.name,
    number: target.number || target.printedNumber,
    printedNumber: target.printedNumber,
    setId: target.setId,
    variant: target.variant || "unlimited",
  };
  const match = findCatalogProduct(catalog, expected);
  if (match) {
    const printing = catalogPrinting(match, target.setId);
    if ((target.variant === "1st-edition" || target.variant === "shadowless") && printing === "Unlimited") {
      return {
        ...target,
        result: "search",
        productId: null,
        catalogName: match.name,
        detail: `refusing Unlimited product ${match.productId} for a ${target.variant} record`,
        redirect,
      };
    }
    if (redirect.productId && String(match.productId) !== String(redirect.productId)) {
      return {
        ...target,
        result: "search",
        productId: null,
        resolvedId: redirect.productId,
        catalogId: String(match.productId),
        detail: `mismatch: prices redirect is ${redirect.productId}, catalog match is ${match.productId} (${match.name})`,
        redirect,
        catalogName: match.name,
      };
    }
    const via = redirect.productId
      ? "redirect and catalog"
      : redirect.status && redirect.status !== "skipped"
        ? `catalog; prices redirect HTTP ${redirect.status}`
        : "catalog";
    return {
      ...target,
      result: "exact",
      productId: String(match.productId),
      printing: catalogPrinting(match, target.setId),
      catalogName: match.name,
      catalogNumber: productNumber(match),
      catalogGroup: match.groupName,
      catalogUrl: match.url,
      detail: `verified ${match.name} ${productNumber(match)} in ${match.groupName} (${via})`,
      redirect,
    };
  }
  if (redirect.productId) {
    return {
      ...target,
      result: "search",
      productId: null,
      resolvedId: redirect.productId,
      detail: `redirected to product ${redirect.productId}, but the TCGplayer catalog row was not a clear name/set/number match (or the catalog was unavailable)`,
      redirect,
    };
  }
  return {
    ...target,
    result: "search",
    productId: null,
    detail: `no clear catalog match; prices.pokemontcg.io HTTP ${redirect.status || "n/a"}`,
    redirect,
  };
}

function applyWrites(root, results) {
  const changed = [];
  const articleUpdates = results.filter((row) => row.kind === "article" && row.result === "exact");
  for (const row of articleUpdates) {
    const abs = path.join(root, row.file);
    const before = fs.readFileSync(abs, "utf8");
    const after = insertEbayBuyProductId(before, row.productId, row.printing);
    if (after !== before) {
      fs.writeFileSync(abs, after);
      changed.push(row.file);
    }
  }

  const byFile = new Map();
  for (const row of results.filter((item) => item.result === "exact" && item.kind !== "article")) {
    if (!byFile.has(row.file)) byFile.set(row.file, []);
    byFile.get(row.file).push(row);
  }
  for (const [rel, rows] of byFile) {
    const abs = path.join(root, rel);
    const data = readJson(abs);
    let edited = false;
    if (Array.isArray(data)) {
      for (const row of rows) {
        const card = data.find((item) => {
          if (row.kind === "base-set-card") return String(item.number) === String(row.number);
          return item.id === row.id;
        });
        if (card && assignProductFields(card, row)) edited = true;
      }
    } else if (Array.isArray(data.cards)) {
      for (const row of rows) {
        const card = data.cards.find((item) => item.id === row.id);
        if (card && assignProductFields(card, row)) edited = true;
      }
    }
    if (edited) {
      writeJson(abs, data);
      changed.push(rel);
    }
  }
  return changed;
}


function confirmSampleRedirects(results, cache, deps = {}) {
  const request = deps.request || curlStatus;
  const resolve = deps.resolve || ((id) => resolveProductIdFromRedirect(id, request));
  const exact = results.filter((row) => row.result === "exact" && row.pokemontcgId && row.productId);
  const seenSets = new Set();
  const sample = [];
  for (const row of exact) {
    const take = row.kind === "article" || row.kind === "pikachu-record" || !seenSets.has(row.setId);
    if (take) {
      sample.push(row);
      if (row.setId) seenSets.add(row.setId);
    }
  }
  // Always try the known hard cases, even if they stayed on search.
  const hard = ["swsh7-215", "base1-4", "base1-8", "base1-73", "base1-58", "base3-38"];
  for (const row of results) {
    if (hard.includes(row.pokemontcgId) && !sample.some((item) => item.pokemontcgId === row.pokemontcgId)) {
      sample.push(row);
    }
  }
  process.stderr.write(`confirming ${sample.length} sample redirects\n`);
  cache.verifyRedirects = true;
  for (const row of sample) {
    if (!row.pokemontcgId) continue;
    let redirect = cache.redirects.get(row.pokemontcgId);
    if (!redirect || redirect.status === "skipped") {
      redirect = resolve(row.pokemontcgId);
      cache.redirects.set(row.pokemontcgId, redirect);
    }
    row.redirect = redirect;
    if (!redirect.productId) {
      if (row.result === "exact") {
        row.detail = `${row.detail}; sample redirect HTTP ${redirect.status || "n/a"} (catalog id kept)`;
      }
      continue;
    }
    if (row.productId && String(row.productId) !== String(redirect.productId)) {
      row.result = "search";
      row.resolvedId = redirect.productId;
      row.catalogId = row.productId;
      row.detail = `mismatch: prices redirect is ${redirect.productId}, catalog match is ${row.productId}`;
      row.productId = null;
    } else if (row.result === "exact") {
      row.detail = row.detail.replace(/\(catalog; prices redirect HTTP[^)]+\)/, "(redirect and catalog)");
      if (!row.detail.includes("redirect")) row.detail += " (redirect confirmed)";
    }
  }
}

export function summarize(results, apiStatus) {
  const counts = {
    total: results.length,
    exact: results.filter((row) => row.result === "exact").length,
    search: results.filter((row) => row.result === "search").length,
    byPageType: {},
  };
  for (const row of results) {
    const bucket = (counts.byPageType[row.pageType] ||= { total: 0, exact: 0, search: 0 });
    bucket.total += 1;
    bucket[row.result] += 1;
  }
  return {
    generatedAt: new Date().toISOString(),
    pokemontcgApi: apiStatus,
    counts,
    exact: results.filter((row) => row.result === "exact").map(reportRow),
    search: results.filter((row) => row.result === "search").map(reportRow),
  };
}

function reportRow(row) {
  return {
    kind: row.kind,
    pageType: row.pageType,
    id: row.id,
    file: row.file,
    name: row.name || null,
    query: row.query || null,
    pokemontcgId: row.pokemontcgId || null,
    productId: row.productId || null,
    printing: row.printing || null,
    catalogName: row.catalogName || null,
    catalogUrl: row.catalogUrl || null,
    detail: row.detail || row.reason || null,
  };
}

export function renderMarkdownReport(summary) {
  const lines = [
    "# TCGplayer product ID map",
    "",
    "Generated by `scripts/map-tcgplayer-ids.mjs`. Exact ids are stored on article `ebayBuy.tcgplayerProductId` and on card records as `tcgplayerProductId`. Search remains the fallback wherever this file lists a row under Search fallback.",
    "",
    `Generated at: ${summary.generatedAt}`,
    "",
    "## Reachability",
    "",
    `- api.pokemontcg.io/v2/cards (list/search): HTTP ${summary.pokemontcgApi.listStatus} — ${summary.pokemontcgApi.listNote}`,
    `- api.pokemontcg.io/v2/cards/base1-4 (by id): HTTP ${summary.pokemontcgApi.byIdStatus} — ${summary.pokemontcgApi.byIdNote}`,
    `- prices.pokemontcg.io redirector: ${summary.pokemontcgApi.redirectNote}`,
    `- Local pokemontcg.io product-id cache in the repo: none. GitHub PokemonTCG/pokemon-tcg-data has card ids but no tcgplayer product ids.`,
    "",
    "## Counts",
    "",
    `| Page type | Exact product | Search fallback | Total |`,
    `| --- | ---: | ---: | ---: |`,
  ];
  for (const [type, bucket] of Object.entries(summary.counts.byPageType)) {
    lines.push(`| ${type} | ${bucket.exact} | ${bucket.search} | ${bucket.total} |`);
  }
  lines.push(`| **All** | **${summary.counts.exact}** | **${summary.counts.search}** | **${summary.counts.total}** |`, "");
  lines.push("## Exact product IDs", "");
  if (!summary.exact.length) lines.push("_None._", "");
  else {
    lines.push("| Record | pokemontcg.io id | TCGplayer product | Catalog match |", "| --- | --- | --- | --- |");
    for (const row of summary.exact) {
      const label = row.name || row.query || row.id;
      const url = row.catalogUrl || (row.productId ? `https://www.tcgplayer.com/product/${row.productId}` : "");
      lines.push(`| ${row.pageType} \`${row.id}\` (${label}) | ${row.pokemontcgId || "—"} | [${row.productId}](${url}) | ${row.detail} |`);
    }
    lines.push("");
  }
  lines.push("## Search fallback", "");
  if (!summary.search.length) lines.push("_None._", "");
  else {
    lines.push("| Record | Reason |", "| --- | --- |");
    for (const row of summary.search) {
      const label = row.name || row.query || row.id;
      lines.push(`| ${row.pageType} \`${row.id}\` (${label}) | ${row.detail} |`);
    }
    lines.push("");
  }
  lines.push(
    "## Notes",
    "",
    "- The Base Set product ids are the primary TCGplayer “Base Set” group (unlimited / shadowed holos and uncommons), which is what pokemontcg.io’s redirector points at. **1st Edition** and **Shadowless** Charizard (and the rest of that set) are separate TCGplayer products/groups, so the first-edition museum, shopping directory and 1st Edition / Shadowless Pikachu archive records stay on search rather than inherit the unlimited product id.",
    "- Sealed products (for example a Prismatic Evolutions Elite Trainer Box) and non-Pokémon buy boxes stay on search: the cards API does not give a single unambiguous product id when exclusives or other SKUs exist.",
    "- Base Set Machamp 8/102 is left on search. prices.pokemontcg.io redirects to product 42425 (`/pokemon-base-set-machamp`), but that product is missing from the TCGplayer catalog dump (the card was only printed shadowless, and neither the Base Set nor Base Set Shadowless group lists it). The id was not stored.",
    "",
  );
  return `${lines.join("\n")}`;
}

function probeApi(request = curlStatus) {
  const list = request(`${POKEMONTCG_API}?pageSize=1`);
  const byId = request(`${POKEMONTCG_API}/base1-4`);
  let byIdNote = "unreachable or empty";
  if (byId.status === "200") {
    try {
      const url = JSON.parse(byId.body)?.data?.tcgplayer?.url || "";
      byIdNote = url
        ? `reachable; tcgplayer.url is ${url} (this is a pokemontcg id slug, not the numeric product id — the redirector is required)`
        : "reachable but no tcgplayer.url on base1-4";
    } catch {
      byIdNote = "reachable but body was not JSON";
    }
  } else {
    byIdNote = `not usable (HTTP ${byId.status})`;
  }
  const listNote = list.status === "200" ? "reachable" : `failing (HTTP ${list.status}); the mapper does not rely on list/search`;
  const redirect = resolveProductIdFromRedirect("base1-4", request);
  const redirectNote = redirect.productId
    ? `reachable; base1-4 -> product ${redirect.productId}`
    : `did not yield a product id (HTTP ${redirect.status})`;
  return {
    listStatus: list.status,
    listNote,
    byIdStatus: byId.status,
    byIdNote,
    redirectNote,
    reachable: byId.status === "200" || Boolean(redirect.productId),
  };
}

export function run(options = {}) {
  const root = options.root || DEFAULT_ROOT;
  const write = Boolean(options.write);
  const request = options.request || curlStatus;
  const cache = { products: new Map(), warnings: [], groups: null, redirects: new Map() };
  const apiStatus = options.apiStatus || probeApi(request);
  const targets = options.targets || discoverTargets(root);
  const results = [];
  let done = 0;
  for (const target of targets) {
    results.push(mapTarget(target, cache, { request, resolve: options.resolve }));
    done += 1;
    if (done % 25 === 0 || done === targets.length) {
      process.stderr.write(`mapped ${done}/${targets.length} (redirect cache ${cache.redirects.size})\n`);
    }
  }
  confirmSampleRedirects(results, cache, { request, resolve: options.resolve });
  const summary = summarize(results, apiStatus);
  summary.warnings = cache.warnings;
  if (write) summary.writtenFiles = applyWrites(root, results);
  return { results, summary };
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const write = process.argv.includes("--write");
  const { summary } = run({ write });
  const reportDir = path.join(DEFAULT_ROOT, "docs");
  fs.writeFileSync(path.join(reportDir, "TCGPLAYER-ID-MAP.md"), renderMarkdownReport(summary));
  writeJson(path.join(reportDir, "TCGPLAYER-ID-MAP.json"), summary);
  process.stdout.write(renderMarkdownReport(summary));
  if (summary.warnings?.length) process.stderr.write(`\nWarnings:\n${summary.warnings.map((line) => `- ${line}`).join("\n")}\n`);
}
