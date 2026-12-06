// Production check: node scripts/verify-share-cards.mjs [https://www.satoshifinds.org] [--sheet out.png]
// Fetches every blog post and share page as a crawler (Twitterbot UA), checks the Open Graph and Twitter tags, then
// downloads each image and checks status, content type, size on disk and pixel dimensions. Optionally writes a contact sheet.
import fs from "node:fs";
import sharp from "sharp";
import { PAGE_CARDS } from "../src/lib/share-card.mjs";

const args = process.argv.slice(2);
const base = (args.find((a) => a.startsWith("http")) || "https://www.satoshifinds.org").replace(/\/$/, "");
const sheetAt = args.includes("--sheet") ? args[args.indexOf("--sheet") + 1] : "";
const UA = "Twitterbot/1.0";
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

const fetchText = async (url) => (await fetch(url, { headers: { "User-Agent": UA } })).text();
let sitemap = await fetchText(`${base}/sitemap.xml`);
if (/<sitemapindex\b/.test(sitemap)) {
  const children = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1].trim()));
  sitemap = (await Promise.all(children.map(fetchText))).join("\n");
}
const posts = [...sitemap.matchAll(/<loc>[^<]*?(\/blog\/[a-z0-9-]+)<\/loc>/g)].map((m) => m[1]).filter((p) => !p.startsWith("/blog/tag"));
const paths = [...new Set([...Object.values(PAGE_CARDS).map((c) => c.path), ...posts])];
const need = ["og:title", "og:description", "og:url", "og:type", "og:site_name", "og:image", "og:image:width", "og:image:height", "og:image:alt", "twitter:card", "twitter:site", "twitter:image", "twitter:title"];
let failed = 0;
const cards = [];
for (const p of paths) {
  const issues = [];
  const res = await fetch(base + p, { headers: { "User-Agent": UA }, redirect: "follow" });
  const html = await res.text();
  const meta = {};
  for (const m of html.matchAll(/<meta\s+([^>]*?)\/?>/g)) {
    const a = Object.fromEntries([...m[1].matchAll(/(\w+)="([^"]*)"/g)].map((x) => [x[1], decode(x[2])]));
    const k = a.property || a.name;
    if (k && a.content !== undefined && !(k in meta)) meta[k] = a.content;
  }
  if (res.status !== 200) issues.push(`page ${res.status}`);
  for (const k of need) if (!meta[k]) issues.push(`missing ${k}`);
  if (meta["twitter:card"] !== "summary_large_image") issues.push(`twitter:card=${meta["twitter:card"]}`);
  if (meta["twitter:site"] !== "@satoshifinds") issues.push(`twitter:site=${meta["twitter:site"]}`);
  if (meta["og:image"] !== meta["twitter:image"]) issues.push("og:image and twitter:image differ");
  if ((meta["og:image:alt"] || "").length > 420) issues.push("alt over 420 chars");
  let info = "";
  const img = meta["og:image"];
  if (img) {
    if (!img.startsWith("https://")) issues.push("og:image not absolute https");
    if (/\/images\/blog\/.*\.(png|svg)/.test(img) || /\.svg$/.test(img)) issues.push("og:image is a chart/graphic, not a share card");
    const r = await fetch(img, { headers: { "User-Agent": UA } });
    const buf = Buffer.from(await r.arrayBuffer());
    const type = (r.headers.get("content-type") || "").split(";")[0];
    const m = await sharp(buf).metadata().catch(() => ({}));
    info = `${m.width}x${m.height} ${type} ${(buf.length / 1024).toFixed(0)}KB`;
    if (r.status !== 200) issues.push(`image ${r.status}`);
    if (!["image/jpeg", "image/png"].includes(type)) issues.push(`image type ${type}`);
    if (m.width !== 1200 || m.height !== 630) issues.push(`image size ${m.width}x${m.height}`);
    if (buf.length > 5_000_000) issues.push("image over 5MB");
    if (meta["og:image:width"] !== "1200" || meta["og:image:height"] !== "630") issues.push("declared og:image size is not 1200x630");
    cards.push({ p, buf });
  }
  if (issues.length) failed++;
  console.log(`${issues.length ? "FAIL" : "PASS"} ${p} ${info}${issues.length ? "  <- " + issues.join("; ") : ""}`);
}
console.log(`${paths.length - failed}/${paths.length} pass`);
if (sheetAt && cards.length) {
  const w = 600, h = 315, cols = 3, rows = Math.ceil(cards.length / cols), pad = 14;
  const tiles = await Promise.all(cards.map(async (c, i) => ({ input: await sharp(c.buf).resize(w, h).toBuffer(), left: pad + (i % cols) * (w + pad), top: pad + Math.floor(i / cols) * (h + pad) })));
  await sharp({ create: { width: pad + cols * (w + pad), height: pad + rows * (h + pad), channels: 3, background: "#2a2a2a" } }).composite(tiles).png().toFile(sheetAt);
  console.log("contact sheet:", sheetAt);
}
process.exit(failed ? 1 : 0);
