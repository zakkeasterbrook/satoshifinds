import fs from "node:fs";
import assert from "node:assert/strict";
import matter from "gray-matter";
import { articleBlocks, anchorOffset, cardProfiles, interleaveArticle } from "../src/lib/base-set-story.mjs";
import { headingSlug } from "../src/lib/blog-seo.mjs";

const content = matter(fs.readFileSync("content/blog/english-1st-edition-base-set.md", "utf8")).content.trim();
const manifest = JSON.parse(fs.readFileSync("data/base-set/visual-exhibits.json", "utf8"));
const photos = new Map(JSON.parse(fs.readFileSync("data/product-photos.json", "utf8")).photos.map((photo) => [photo.id, photo]));
const headings = articleBlocks(content).filter((block) => block.type === "heading" && block.node.depth === 2);
const chapters = headings.map((heading, index) => ({
  id: headingSlug(heading.text),
  body: content.slice(heading.end, headings[index + 1]?.start).trim(),
}));
assert.equal(new Set(manifest.map((exhibit) => exhibit.id)).size, manifest.length, "Duplicate visual exhibit id");
assert.equal(chapters.length, 15, "Expected the full fifteen-chapter manuscript");
let appearances = 0;
for (const chapter of chapters) {
  const exhibits = manifest.filter((exhibit) => exhibit.chapterId === chapter.id);
  assert(exhibits.length > 0, `${chapter.id} has no contextual photographs`);
  const blocks = articleBlocks(chapter.body);
  const inserts = exhibits.map((exhibit) => {
    assert(exhibit.photos.length > 0, `${exhibit.id} has no photographs`);
    for (const specimen of exhibit.photos) {
      assert(photos.has(specimen.photoId), `Missing photo ${specimen.photoId}`);
      assert(specimen.observation?.trim(), `Missing explanation for ${specimen.photoId}`);
      appearances++;
    }
    return { id: exhibit.id, kind: "photo", start: anchorOffset(blocks, exhibit.anchor, exhibit.id) };
  });
  const replacements = [];
  if (chapter.id === "the-sixteen-holos-beyond-a-price-ranking") {
    for (const kind of ["holo", "trainer"]) {
      const table = cardProfiles(blocks, kind);
      assert(table, `Missing complete ${kind} table`);
      for (const row of table.rows) assert(photos.has(`base1-first-${String(row.number).padStart(3, "0")}`));
      replacements.push({ ...table, id: kind, kind });
    }
  }
  const segments = interleaveArticle(chapter.body, inserts, replacements);
  const restored = segments.map((segment) => segment.kind === "prose" ? segment.content : ["holo", "trainer"].includes(segment.kind) ? chapter.body.slice(segment.start, segment.end) : "").join("");
  assert.equal(restored, chapter.body, `${chapter.id}: visual insertion dropped or reordered manuscript text`);
}
assert(manifest.every((exhibit) => chapters.some((chapter) => chapter.id === exhibit.chapterId)), "Exhibit points to an unknown chapter");
const first = photos.get("base1-first-024");
assert.equal(first.listingId, "327483772606", "Charmeleon must use the corrected visibly stamped photograph");
for (const id of ["base1-printing-charmeleon-shadowless", "base1-printing-charmeleon-unlimited", "base1-printing-machamp-shadowed", "base1-package-black-triangle"]) assert(photos.has(id), `Missing printing comparison ${id}`);
console.log(`Base Set visuals: ${manifest.length} contextual exhibits, ${appearances} photo placements, 16 holo and 8 Trainer profiles; all 15 chapters covered, complete manuscript retained.`);
