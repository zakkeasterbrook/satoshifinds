// Submits recently changed URLs from the live sitemap to IndexNow (Bing, Yandex, Seznam, Naver).
// Free, no account. The key file lives at public/<key>.txt.
//   node scripts/indexnow.mjs            -> URLs with lastmod in the last 3 days
//   node scripts/indexnow.mjs --all      -> every sitemap URL
//   node scripts/indexnow.mjs --dry-run  -> print, do not submit
import fs from "node:fs";
import path from "node:path";

export const INDEXNOW_KEY = "5f621cb5defe887cb92a31a32beffa72";
const origin = (process.env.SITE_URL || "https://www.satoshifinds.org").replace(/\/$/, "");
const args = new Set(process.argv.slice(2));
const days = Number(process.env.INDEXNOW_DAYS || 3);

const keyFile = path.join(process.cwd(), "public", `${INDEXNOW_KEY}.txt`);
if (!fs.existsSync(keyFile)) throw new Error(`Missing IndexNow key file ${keyFile}`);

const res = await fetch(`${origin}/sitemap.xml`);
if (!res.ok) throw new Error(`sitemap.xml returned ${res.status}`);
const xml = await res.text();
const cutoff = Date.now() - days * 86400000;
const urls = [];
for (const block of xml.split("<url>").slice(1)) {
  const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
  const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
  if (!loc) continue;
  if (args.has("--all") || (lastmod && Date.parse(lastmod) >= cutoff)) urls.push(loc);
}
// The homepage and blog index change whenever a post ships.
for (const extra of [`${origin}`, `${origin}/blog`]) if (urls.length && !urls.includes(extra)) urls.push(extra);

console.log(`IndexNow: ${urls.length} URL(s)`);
if (!urls.length || args.has("--dry-run")) { urls.forEach((u) => console.log(" ", u)); process.exit(0); }

const body = { host: new URL(origin).host, key: INDEXNOW_KEY, keyLocation: `${origin}/${INDEXNOW_KEY}.txt`, urlList: urls.slice(0, 10000) };
const ping = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify(body),
});
console.log(`IndexNow responded ${ping.status} ${ping.statusText}`);
if (ping.status >= 400 && ping.status !== 429) process.exit(1);
