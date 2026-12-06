import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { articleImageProblems, findImageBlocks, parseImageBlock, withLedgerSize } from "../src/lib/article-images.mjs";

const ledger = new Map(JSON.parse(readFileSync("data/image-rights.json", "utf8")).images.map((e) => [e.file, e]));
const ledgered = [...ledger.values()].filter((e) => e.file.startsWith("/images/blog/") && e.width && e.height);
const [a, b, c] = ledgered;

test("figure and article-hero parse src, alt, caption, credit, source and size", () => {
  const block = parseImageBlock("figure", `src: ${a.file}\nalt: A card\ncaption: The front\ncredit: Photo by Satoshi Finds\nsource: https://example.com/a\nwidth: 1200\nheight: 800`);
  assert.deepEqual(block.images[0], { src: a.file, alt: "A card", caption: "The front", credit: "Photo by Satoshi Finds", source: "https://example.com/a", width: 1200, height: 800 });
  assert.deepEqual(block.unknown, []);
});

test("gallery parses a title and 2-8 images separated by blank lines", () => {
  const md = ["```gallery", "title: Three copies", "", `src: ${a.file}`, "alt: One", "credit: C1", "", `src: ${b.file}`, "alt: Two", "credit: C2", "", `src: ${c.file}`, "alt: Three", "credit: C3", "```"].join("\n");
  const [block] = findImageBlocks(md);
  assert.equal(block.kind, "gallery");
  assert.equal(block.title, "Three copies");
  assert.equal(block.images.length, 3);
  assert.deepEqual(articleImageProblems(md, "t.md", ledger), []);
});

test("ledgered images take width and height from data/image-rights.json", () => {
  const sized = withLedgerSize({ src: a.file, alt: "x", credit: "y" }, ledger);
  assert.equal(sized.width, a.width);
  assert.equal(sized.height, a.height);
});

test("problems: missing credit, alt, size, remote src, unledgered file, gallery size, two heroes", () => {
  const p = (md) => articleImageProblems(md, "t.md", ledger).join("\n");
  assert.match(p("```figure\nsrc: /images/blog/none.jpg\nalt: x\ncredit: y\nwidth: 10\nheight: 10\n```"), /not in the image ledger/);
  assert.match(p(`\`\`\`figure\nsrc: ${a.file}\nalt: x\n\`\`\``), /needs credit/);
  assert.match(p(`\`\`\`figure\nsrc: ${a.file}\ncredit: x\n\`\`\``), /needs alt/);
  assert.match(p("```figure\nsrc: https://example.com/a.jpg\nalt: x\ncredit: y\nwidth: 10\nheight: 10\n```"), /local file/);
  assert.match(p("```figure\nsrc: /og/a.png\nalt: x\ncredit: y\n```"), /width and height/);
  assert.match(p(`\`\`\`gallery\nsrc: ${a.file}\nalt: x\ncredit: y\n\`\`\``), /2 to 8 images/);
  const hero = `\`\`\`article-hero\nsrc: ${a.file}\nalt: x\ncredit: y\n\`\`\``;
  assert.match(p(`${hero}\n\n${hero}`), /at most one article-hero/);
  assert.match(p(`\`\`\`figure\nsrc: ${a.file}\nalt: x\ncredit: y\nlink: z\n\`\`\``), /unknown key/);
});

test("docs/ARTICLE-IMAGES.md examples are valid blocks", () => {
  const doc = readFileSync("docs/ARTICLE-IMAGES.md", "utf8");
  const blocks = findImageBlocks(doc);
  assert.ok(blocks.some((b) => b.kind === "article-hero"));
  assert.ok(blocks.some((b) => b.kind === "figure"));
  assert.ok(blocks.some((b) => b.kind === "gallery"));
  assert.deepEqual(articleImageProblems(doc, "ARTICLE-IMAGES.md"), []);
});
