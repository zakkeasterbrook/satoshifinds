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
