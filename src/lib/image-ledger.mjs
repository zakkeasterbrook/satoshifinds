// Shared helpers for data/image-rights.json (the single licence ledger).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const LEDGER_PATH = path.join(process.cwd(), "data", "image-rights.json");
export const BLOG_IMAGE_ROOT = path.join(process.cwd(), "public", "images", "blog");
export const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif|svg)$/i;
// Licences we accept for third-party images. NC/ND are never allowed (monetized channels).
export const ALLOWED_LICENSES = [/^CC0 1\.0$/, /^Public Domain$/, /^CC BY \d\.\d$/, /^CC BY-SA \d\.\d$/];
export const ORIGINAL_LICENSE = "Original work by Satoshi Finds";

export const readLedger = () => (fs.existsSync(LEDGER_PATH) ? JSON.parse(fs.readFileSync(LEDGER_PATH, "utf8")) : { version: 1, images: [] });
export const writeLedger = (l) => fs.writeFileSync(LEDGER_PATH, JSON.stringify(l, null, 2) + "\n");
export const sha256 = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

export function walkImages(dir = BLOG_IMAGE_ROOT) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walkImages(p) : IMAGE_EXT.test(e.name) ? [p] : [];
  });
}
export const toPublicPath = (abs) => "/" + path.relative(path.join(process.cwd(), "public"), abs).split(path.sep).join("/");

// Register (or refresh) an image we made ourselves. Safe to call on every build of a chart.
export function upsertOriginal(abs, { post, title, alt, caption, data_sources = [] }) {
  const ledger = readLedger();
  const file = toPublicPath(abs);
  const entry = {
    file, kind: "original", post, title, author: "Satoshi Finds", author_url: "https://satoshifinds.org",
    source_url: "", license: ORIGINAL_LICENSE, license_url: "", checked: new Date().toISOString().slice(0, 10),
    sha256: sha256(abs), changes: "none", alt, caption,
    subject_note: "Original diagram or chart drawn from scratch by Satoshi Finds. Contains no card art, logos or third-party images.",
    data_sources,
  };
  const i = ledger.images.findIndex((e) => e.file === file);
  if (i >= 0) ledger.images[i] = { ...ledger.images[i], ...entry }; else ledger.images.push(entry);
  writeLedger(ledger);
}

// Render one of our SVGs to a PNG (used for hero images: Open Graph and X cards do not accept SVG).
// sharp ships with Next.js; it is only needed when (re)generating images, never at build time.
export async function svgToPng(svg, out, width = 1600) {
  const { default: sharp } = await import("sharp");
  await sharp(Buffer.from(svg), { density: 192 }).resize({ width }).flatten({ background: "#f5f2e9" }).png({ compressionLevel: 9 }).toFile(out);
}

export const LEDGER_KINDS = ["third-party", "original", "owner-scan", "auction-credited", "official-card-image", "collector-submission", "official-product-render"];
export const AUCTION_CREDITED_BASIS = "CEO case-by-case 2026-12-05";
export const AUCTION_CREDITED_PER_POST = 2;
export const AUCTION_HOUSE_DOMAINS = [
  "goldin.co",
  "ha.com",
  "heritageauctions.com",
  "pwccmarketplace.com",
  "pristineauction.com",
  "alt.xyz",
  "fanaticscollect.com",
  "robertedwardauctions.com",
  "lelands.com",
  "memorylaneinc.com",
  "rrauction.com",
  "rr-auction.com",
];
export const OFFICIAL_CARD_CREDIT = "Card image: © The Pokémon Company / Nintendo, via pokemontcg.io";
export const OFFICIAL_CARD_BASIS = "Identification image, official card art";
export const OFFICIAL_CARD_IMAGE_HOST = "images.pokemontcg.io";
export const COLLECTOR_SUBMISSION_GRANT_PLATFORMS = ["site", "x", "instagram", "facebook"];
/** Same shape as /submit submission ids (submit-core isSubmissionId). */
export const SUBMISSION_ID = /^[A-Za-z0-9_-]{22}$/;
export const OFFICIAL_PRODUCT_CREDIT = "Image: The Pokémon Company";
export const OFFICIAL_PRODUCT_BASIS = "CEO exception 2026-12-06";

const KIND_LIST = LEDGER_KINDS.join(" | ");

export function auctionCreditFor(house) {
  return `Photo: ${String(house || "").trim()}`;
}

function hostnameOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return "";
  }
}

function hostMatchesDomain(host, domain) {
  const h = String(host || "").toLowerCase();
  const d = String(domain || "").toLowerCase();
  return h === d || h.endsWith(`.${d}`);
}

export function isAllowedAuctionLotUrl(url) {
  if (!url || !/^https:\/\//i.test(url)) return false;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:") return false;
  const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
  return AUCTION_HOUSE_DOMAINS.some((domain) => hostMatchesDomain(host, domain));
}

export function isAuctionHouseSource(url) {
  if (!url) return false;
  if (isAllowedAuctionLotUrl(url)) return true;
  const host = hostnameOf(url);
  if (host) {
    if (AUCTION_HOUSE_DOMAINS.some((domain) => hostMatchesDomain(host, domain))) return true;
    if (/goldin/i.test(host) || /heritage/i.test(host)) return true;
  }
  return false;
}

export function isOfficialPokemonTcgImageSrc(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === OFFICIAL_CARD_IMAGE_HOST && parsed.pathname.length > 1;
  } catch {
    return false;
  }
}

export function isRemoteOfficialCardFile(entry) {
  return entry?.kind === "official-card-image" && (isOfficialPokemonTcgImageSrc(entry.src) || isOfficialPokemonTcgImageSrc(entry.file));
}

const need = (e, keys, failures, label) => {
  keys.forEach((key) => {
    if (!e[key] || !String(e[key]).trim()) failures.push(`${label}: ledger field "${key}" is empty.`);
  });
};

export function entryProblems(e = {}) {
  const failures = [];
  const file = (e.file && String(e.file).trim()) || "(missing file)";
  if (!e.file || !String(e.file).trim()) failures.push(`ledger entry is missing "file".`);
  need(e, ["kind", "post", "title", "author", "license", "checked", "caption", "alt"], failures, file);
  if (e.checked && !/^\d{4}-\d{2}-\d{2}$/.test(e.checked)) failures.push(`${file}: "checked" must be YYYY-MM-DD.`);

  const remoteOfficial = isRemoteOfficialCardFile(e);
  if (!remoteOfficial) need(e, ["sha256"], failures, file);

  if (e.kind === "third-party") {
    need(e, ["source_url", "license_url"], failures, file);
    if (!ALLOWED_LICENSES.some((re) => re.test(e.license || ""))) failures.push(`${file}: licence "${e.license}" is not allowed (only CC0, Public Domain, CC BY, CC BY-SA).`);
    if (!/^https:\/\//.test(e.source_url || "")) failures.push(`${file}: source_url must be an https page.`);
    if (!String(e.caption || "").includes(e.license || "\0")) failures.push(`${file}: caption must name the licence (attribution).`);
    if (e.author && !String(e.caption || "").includes(e.author.slice(0, 20))) failures.push(`${file}: caption must credit the author "${e.author}".`);
    if (isAuctionHouseSource(e.source_url)) {
      failures.push(`${file}: source ${e.source_url} is an auction-house URL. Use kind "auction-credited" (not "third-party") for credited sale photos.`);
    } else if (/bulbapedia|bulbagarden|ebay|psacard|pricecharting|tcdb|elitefourum/i.test(e.source_url || "")) {
      failures.push(`${file}: source ${e.source_url} is on the never-use list.`);
    }
  } else if (e.kind === "original") {
    if (e.license && e.license !== ORIGINAL_LICENSE) failures.push(`${file}: original images must use licence "${ORIGINAL_LICENSE}".`);
  } else if (e.kind === "owner-scan") {
    need(e, ["captured"], failures, file);
    if (e.owner_approved !== true) failures.push(`${file}: owner-scan entries need "owner_approved": true.`);
  } else if (e.kind === "auction-credited") {
    need(e, ["house", "lot_url", "credit", "rights_log_id", "basis"], failures, file);
    const house = String(e.house || "").trim();
    const expected = house ? auctionCreditFor(house) : "Photo: <House>";
    if (house && e.credit && e.credit !== expected) failures.push(`${file}: credit must be exactly "${expected}".`);
    if (house && e.caption && e.caption !== expected) failures.push(`${file}: caption must be exactly "${expected}".`);
    if (e.basis && e.basis !== AUCTION_CREDITED_BASIS) failures.push(`${file}: basis must be exactly "${AUCTION_CREDITED_BASIS}".`);
    if (e.lot_url && !isAllowedAuctionLotUrl(e.lot_url)) failures.push(`${file}: lot_url must be an https URL on a known auction-house domain.`);
  } else if (e.kind === "official-card-image") {
    need(e, ["src", "card", "credit", "basis"], failures, file);
    if (e.credit && e.credit !== OFFICIAL_CARD_CREDIT) failures.push(`${file}: credit must be exactly "${OFFICIAL_CARD_CREDIT}".`);
    if (e.caption && e.caption !== OFFICIAL_CARD_CREDIT) failures.push(`${file}: caption must be exactly "${OFFICIAL_CARD_CREDIT}".`);
    if (e.basis && e.basis !== OFFICIAL_CARD_BASIS) failures.push(`${file}: basis must be exactly "${OFFICIAL_CARD_BASIS}".`);
    if (e.src && !isOfficialPokemonTcgImageSrc(e.src)) failures.push(`${file}: src must be an https://${OFFICIAL_CARD_IMAGE_HOST}/… URL.`);
  } else if (e.kind === "collector-submission") {
    need(e, ["webdev_ref", "consent_version", "credit"], failures, file);
    if (e.webdev_ref && !SUBMISSION_ID.test(String(e.webdev_ref))) {
      failures.push(`${file}: webdev_ref must be the 22-character /submit submission id.`);
    }
    if (e.credit && e.caption && e.caption !== e.credit) {
      failures.push(`${file}: caption must match credit exactly.`);
    }
    const grants = e.grants;
    if (!grants || typeof grants !== "object" || Array.isArray(grants)) {
      failures.push(`${file}: ledger field "grants" is empty.`);
    } else {
      for (const platform of COLLECTOR_SUBMISSION_GRANT_PLATFORMS) {
        if (typeof grants[platform] !== "boolean") failures.push(`${file}: grants.${platform} must be a boolean.`);
      }
      if (grants.site === false) failures.push(`${file}: site use is not allowed because grants.site is false.`);
    }
  } else if (e.kind === "official-product-render") {
    need(e, ["product", "credit", "basis", "rights_log_id", "changes"], failures, file);
    if (e.credit && e.credit !== OFFICIAL_PRODUCT_CREDIT) failures.push(`${file}: credit must be exactly "${OFFICIAL_PRODUCT_CREDIT}".`);
    if (e.caption && e.caption !== OFFICIAL_PRODUCT_CREDIT) failures.push(`${file}: caption must be exactly "${OFFICIAL_PRODUCT_CREDIT}".`);
    if (e.basis && e.basis !== OFFICIAL_PRODUCT_BASIS) failures.push(`${file}: basis must be exactly "${OFFICIAL_PRODUCT_BASIS}".`);
    if (e.changes && e.changes !== "none") failures.push(`${file}: official-product-render images must be used unmodified (changes must be "none").`);
  } else if (e.kind) {
    failures.push(`${file}: unknown kind "${e.kind}" (${KIND_LIST}).`);
  }
  return failures;
}

export function auctionCreditedCountProblems(images = []) {
  const counts = new Map();
  for (const entry of images) {
    if (entry?.kind !== "auction-credited") continue;
    const post = (entry.post && String(entry.post).trim()) || "(missing post)";
    counts.set(post, (counts.get(post) || 0) + 1);
  }
  const failures = [];
  for (const [post, count] of counts) {
    if (count > AUCTION_CREDITED_PER_POST) {
      failures.push(`${post}: has ${count} auction-credited images; at most ${AUCTION_CREDITED_PER_POST} are allowed per post.`);
    }
  }
  return failures;
}

/** Read the exact `product:` value from a blog post's YAML frontmatter, or undefined. */
export function frontmatterProduct(markdown) {
  const block = String(markdown || "").match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!block) return undefined;
  const line = block[1].match(/^product:\s*(.+)$/m);
  if (!line) return undefined;
  let value = line[1].trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  }
  return value.trim() || undefined;
}

/** official-product-render may only be ledgered to the page whose frontmatter product matches. */
export function officialProductPageProblems(e = {}, postMarkdown) {
  const file = (e.file && String(e.file).trim()) || "(missing file)";
  const post = (e.post && String(e.post).trim()) || "(missing post)";
  const product = String(e.product || "").trim();
  if (postMarkdown == null) {
    return [`${file}: official-product-render post "${post}" was not found under content/blog/. It may only appear on that exact product's page.`];
  }
  const pageProduct = frontmatterProduct(postMarkdown);
  if (!pageProduct) {
    return [`${file}: post "${post}" has no product frontmatter; official-product-render is only allowed on the page about "${product || "that exact product"}".`];
  }
  if (product && pageProduct !== product) {
    return [`${file}: official-product-render product "${product}" does not match post "${post}" frontmatter product "${pageProduct}".`];
  }
  return [];
}

/** official-product-render may not be embedded or used as the hero on any other post. */
export function officialProductUseProblems(e = {}, usedOnPostSlug) {
  const file = (e.file && String(e.file).trim()) || "(missing file)";
  const post = String(e.post || "").trim();
  const slug = String(usedOnPostSlug || "").replace(/\.(md|mdx)$/i, "");
  if (post && slug && post !== slug) {
    return [`${file}: official-product-render may only appear on post "${post}" (the page for "${e.product || "this product"}"), not on "${slug}".`];
  }
  return [];
}
