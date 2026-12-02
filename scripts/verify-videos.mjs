#!/usr/bin/env node
// Verifies every YouTube video embedded in content/blog against YouTube oEmbed and records it in data/videos.json.
//   node scripts/verify-videos.mjs            (all posts)
//   node scripts/verify-videos.mjs <id> ...   (check extra ids without a post, e.g. while researching)
// A video that oEmbed does not return (deleted, private, embedding disabled) fails and is removed from the ledger.
// The ledger keeps the real title and channel so a reviewer can confirm the video matches the topic.
import fs from "node:fs";
import path from "node:path";
import { findEmbeds, YOUTUBE_ID } from "../src/lib/blog-embeds.mjs";

const ROOT = process.cwd();
const LEDGER = path.join(ROOT, "data", "videos.json");
const blogDir = path.join(ROOT, "content", "blog");
const ledger = fs.existsSync(LEDGER) ? JSON.parse(fs.readFileSync(LEDGER, "utf8")) : { version: 1, videos: [] };

const wanted = new Map();
for (const name of fs.readdirSync(blogDir).filter((n) => /\.(md|mdx)$/i.test(n))) {
  const slug = name.replace(/\.(md|mdx)$/i, "");
  for (const { kind, data } of findEmbeds(fs.readFileSync(path.join(blogDir, name), "utf8"))) {
    if (kind !== "youtube" || !YOUTUBE_ID.test(data.id || "")) continue;
    if (!wanted.has(data.id)) wanted.set(data.id, new Set());
    wanted.get(data.id).add(slug);
  }
}
for (const id of process.argv.slice(2)) if (YOUTUBE_ID.test(id) && !wanted.has(id)) wanted.set(id, new Set());

const today = new Date().toISOString().slice(0, 10);
const videos = [];
let failed = 0;
for (const [id, posts] of wanted) {
  const url = "https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(`https://www.youtube.com/watch?v=${id}`);
  const res = await fetch(url, { headers: { "User-Agent": "SatoshiFinds/1.0 (https://satoshifinds.org)" } });
  if (!res.ok) { console.error(`FAIL ${id}: oEmbed returned ${res.status} (deleted, private or not embeddable)`); failed++; continue; }
  const o = await res.json();
  videos.push({ id, title: o.title, channel: o.author_name, channel_url: o.author_url, checked: today, posts: [...posts].sort() });
  console.log(`OK   ${id}  ${o.author_name}: ${o.title}${posts.size ? "  [" + [...posts].join(", ") + "]" : ""}`);
}
// Only rewrite the ledger when every video passed, so one network hiccup cannot drop good entries.
if (!failed) {
  ledger.videos = videos.filter((v) => v.posts.length).sort((a, b) => a.id.localeCompare(b.id));
  fs.writeFileSync(LEDGER, JSON.stringify(ledger, null, 2) + "\n");
}
if (failed) process.exit(1);
