import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const finds = JSON.parse(fs.readFileSync("src/data/social-posts.json", "utf8"));
const ids = new Set();
const links = new Set();
const networks = {
  X: /^https:\/\/x\.com\/satoshifinds\/status\/\d+\/?$/,
  Instagram: /^https:\/\/www\.instagram\.com\/(?:p|reel|tv)\/[\w-]+\/?$/,
  Facebook: /^https:\/\/www\.facebook\.com\/(?:satoshifinds\/posts\/[\w-]+|reel\/\d+)\/?$/,
};

assert.ok(finds.length, "The social archive must contain published records.");
for (const find of finds) {
  assert.ok(find.id && find.title && find.posts.length && !ids.has(find.id), `Invalid or duplicate find: ${find.id}`);
  ids.add(find.id);
  if (find.record) assert.match(find.record, /^\/(?!\/)/, `Invalid archive record: ${find.record}`);
  for (const image of [find.image, find.detailImage, ...find.posts.map((post) => post.image)].filter(Boolean)) {
    if (image.src.startsWith("/")) {
      assert.ok(fs.existsSync(path.join("public", image.src)), `Missing social image: ${image.src}`);
    } else {
      assert.equal(new URL(image.src).hostname, "pbs.twimg.com", `Unexpected remote image host: ${image.src}`);
    }
  }
  for (const post of find.posts) {
    assert.ok(networks[post.network]?.test(post.url), `Invalid published ${post.network} permalink: ${post.url}`);
    const id = post.url.replace(/\/$/, "");
    assert.ok(!links.has(id), `Duplicate published permalink: ${post.url}`);
    links.add(id);
    assert.match(post.date, /^\d{4}-\d{2}-\d{2}$/, `Invalid publication date: ${post.url}`);
    assert.equal(new Date(post.date).toISOString().slice(0, 10), post.date, `Invalid calendar date: ${post.url}`);
  }
}
console.log(`Social archive: ${links.size} published permalinks across ${ids.size} finds.`);
