import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { parseBlock, findEmbeds, embedProblems, X_POST_URL, YOUTUBE_ID } from "../src/lib/blog-embeds.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const post = (slug) => readFileSync(join(here, `../content/blog/${slug}.md`), "utf8");

const fence = ["```x-post", "url: https://x.com/GoldinCo/status/2127477881005625366", "author: Goldin", "handle: GoldinCo", "date: 2026-11-30", "text: The post text, quoted exactly.", "```"].join("\n");

test("X_POST_URL accepts an x.com status URL and rejects other shapes", () => {
  assert.equal(X_POST_URL.test("https://x.com/GoldinCo/status/2127477881005625366"), true);
  assert.equal(X_POST_URL.test("https://twitter.com/GoldinCo/status/2127477881005625366"), false);
  assert.equal(X_POST_URL.test("https://x.com/GoldinCo/status/abc"), false);
});

test("parseBlock keeps the existing x-post field names and joins wrapped text", () => {
  const data = parseBlock(["url: https://x.com/GoldinCo/status/2127477881005625366", "author: Goldin", "handle: GoldinCo", "date: 2026-11-30", "text: The post text,", "quoted exactly."].join("\n"));
  assert.equal(data.url, "https://x.com/GoldinCo/status/2127477881005625366");
  assert.equal(data.author, "Goldin");
  assert.equal(data.handle, "GoldinCo");
  assert.equal(data.date, "2026-11-30");
  assert.equal(data.text, "The post text, quoted exactly.");
});

test("findEmbeds still recognizes the x-post fence", () => {
  const found = findEmbeds(`Intro.\n\n${fence}\n\nOutro.`);
  assert.equal(found.length, 1);
  assert.equal(found[0].kind, "x-post");
  assert.equal(found[0].data.handle, "GoldinCo");
  assert.equal(found[0].data.url, "https://x.com/GoldinCo/status/2127477881005625366");
});

test("embedProblems requires the same x-post fields as before", () => {
  const emptyLedger = { videos: [] };
  assert.deepEqual(embedProblems(fence, emptyLedger, "sample"), []);
  const missing = embedProblems(["```x-post", "url: https://x.com/a/status/1", "```", ""].join("\n"), emptyLedger, "thin");
  assert.ok(missing.some((p) => p.includes("missing author")));
});

test("game-informer-vault-ebay-auction and fortnite posts still parse their x-post fences", () => {
  const xposts = (slug) => findEmbeds(post(slug)).filter((e) => e.kind === "x-post");
  const game = xposts("game-informer-vault-ebay-auction");
  const fortnite = xposts("fortnite-rarest-items-pirate-token-odds-peely-card");
  assert.equal(game.length, 2);
  assert.ok(game.every((e) => X_POST_URL.test(e.data.url) && e.data.text && e.data.handle));
  assert.equal(fortnite.length, 2);
  assert.ok(fortnite.every((e) => X_POST_URL.test(e.data.url) && e.data.text && e.data.handle));
  assert.equal(YOUTUBE_ID.test("dQw4w9WgXcQ"), true);
});
