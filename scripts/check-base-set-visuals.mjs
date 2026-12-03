import fs from "node:fs";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import matter from "gray-matter";
import { articleBlocks, anchorOffset, cardProfiles, interleaveArticle } from "../src/lib/base-set-story.mjs";
import { headingSlug } from "../src/lib/blog-seo.mjs";

const content = matter(fs.readFileSync("content/blog/english-1st-edition-base-set.md", "utf8")).content.trim();
const manifest = JSON.parse(fs.readFileSync("data/base-set/visual-exhibits.json", "utf8"));
const graphicPlacements = JSON.parse(fs.readFileSync("data/base-set/graphic-placements.json", "utf8"));
const graphicManifest = JSON.parse(fs.readFileSync("docs/base-set/thread-graphics-manifest.json", "utf8"));
const graphicAssets = new Map(graphicManifest.assets.map((asset) => [asset.name, asset]));
const graphicRights = new Map(graphicManifest.rightsEntries.map((entry) => [entry.file, entry]));
const photos = new Map(JSON.parse(fs.readFileSync("data/product-photos.json", "utf8")).photos.map((photo) => [photo.id, photo]));
const headings = articleBlocks(content).filter((block) => block.type === "heading" && block.node.depth === 2);
const chapters = headings.map((heading, index) => ({
  id: headingSlug(heading.text),
  body: content.slice(heading.end, headings[index + 1]?.start).trim(),
}));
assert.equal(new Set(manifest.map((exhibit) => exhibit.id)).size, manifest.length, "Duplicate visual exhibit id");
assert.equal(manifest.length, 38, "Keep all thirty-eight contextual photograph exhibits");
assert.equal(chapters.length, 15, "Expected the full fifteen-chapter manuscript");
assert.equal(graphicPlacements.length, 9, "Expected all nine original research graphics");
assert.equal(new Set(graphicPlacements.map((graphic) => graphic.id)).size, graphicPlacements.length, "Duplicate research graphic id");
assert.equal(new Set(graphicPlacements.map((graphic) => graphic.assetName)).size, graphicPlacements.length, "Each research graphic must have one placement");
assert.equal(graphicAssets.size, 9, "Expected nine uniquely named original graphic assets");
assert.equal(graphicManifest.assets.length, graphicAssets.size, "Duplicate graphic asset name");
assert.equal(graphicRights.size, 18, "Expected eighteen unique SVG and PNG rights entries");
assert.equal(graphicManifest.rightsEntries.length, graphicRights.size, "Duplicate original graphic rights entry");
assert.deepEqual([...graphicAssets.keys()].sort(), graphicPlacements.map((graphic) => graphic.assetName).sort(), "Graphic placements and assets must map one-to-one");
assert.match(graphicManifest.checked, /^\d{4}-\d{2}-\d{2}$/, "Original graphics need a dated evidence review");

for (const asset of graphicAssets.values()) {
  assert(asset.title?.trim() && asset.alt?.trim() && asset.caption?.trim(), `${asset.name}: missing accessible title, description or caption`);
  assert(Number.isInteger(asset.width) && asset.width > 0 && Number.isInteger(asset.height) && asset.height > 0, `${asset.name}: invalid native dimensions`);
  assert(Array.isArray(asset.sources) && asset.sources.length > 0, `${asset.name}: missing public evidence sources`);
  assert.equal(new Set(asset.sources).size, asset.sources.length, `${asset.name}: duplicated source records`);
  for (const source of asset.sources) {
    const url = new URL(source);
    assert.equal(url.protocol, "https:", `${asset.name}: source must use HTTPS`);
    assert(!url.username && !url.password, `${asset.name}: source URL contains credentials`);
    assert(!url.searchParams.has("campid") && !url.searchParams.has("tag"), `${asset.name}: source evidence is not an affiliate destination`);
  }
  for (const format of ["svg", "png"]) {
    const file = asset[format];
    assert.equal(file, `/images/blog/english-1st-edition-base-set/${asset.name}.${format}`, `${asset.name}: unexpected ${format} path`);
    assert(fs.existsSync(`public${file}`), `${asset.name}: missing ${format} export`);
    const bytes = fs.readFileSync(`public${file}`);
    const rights = graphicRights.get(file);
    assert(rights, `${asset.name}: missing ${format} original-work record`);
    assert.equal(rights.kind, "original", `${asset.name}: graphic must be original work`);
    assert.equal(rights.author, "Satoshi Finds", `${asset.name}: wrong author attribution`);
    assert.equal(rights.license, "Original work by Satoshi Finds", `${asset.name}: missing original-work license`);
    for (const field of ["title", "alt", "caption", "width", "height"]) assert.equal(rights[field], asset[field], `${asset.name}: ${format} ${field} disagrees with the asset record`);
    assert.equal(rights.checked, graphicManifest.checked, `${asset.name}: inconsistent evidence-review date`);
    assert.deepEqual(rights.data_sources, asset.sources, `${asset.name}: ${format} source records disagree`);
    assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), rights.sha256, `${asset.name}: ${format} changed without a reviewed manifest update`);
    if (format === "png") {
      assert(bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), `${asset.name}: invalid PNG signature`);
      assert.equal(bytes.toString("ascii", 12, 16), "IHDR", `${asset.name}: missing PNG dimensions`);
      assert.equal(bytes.readUInt32BE(16), asset.width, `${asset.name}: PNG width mismatch`);
      assert.equal(bytes.readUInt32BE(20), asset.height, `${asset.name}: PNG height mismatch`);
    } else {
      const svg = bytes.toString("utf8");
      const root = svg.match(/<svg\b[^>]*>/)?.[0];
      assert(root, `${asset.name}: missing SVG root`);
      assert(root.includes(`width="${asset.width}"`) && root.includes(`height="${asset.height}"`) && root.includes(`viewBox="0 0 ${asset.width} ${asset.height}"`), `${asset.name}: SVG dimensions mismatch`);
      assert(root.includes('role="img"') && root.includes('aria-labelledby="title desc"'), `${asset.name}: missing SVG accessible name`);
      assert.match(svg, /<title id="title">[^<]+<\/title>/, `${asset.name}: missing SVG title`);
      assert.match(svg, /<desc id="desc">[^<]+<\/desc>/, `${asset.name}: missing SVG text description`);
      assert(!/<(?:image|script|foreignObject)\b/i.test(svg), `${asset.name}: original diagram contains a photograph or active external content`);
      assert(!/\b(?:href|xlink:href)\s*=/.test(svg), `${asset.name}: original SVG must not embed external resources`);
    }
  }
}
let appearances = 0;
let placedGraphics = 0;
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
  for (const graphic of graphicPlacements.filter((placement) => placement.chapterId === chapter.id)) {
    assert(graphicAssets.has(graphic.assetName), `Missing original graphic asset ${graphic.assetName}`);
    assert(["after-paragraph", "before-heading", "after-heading"].includes(graphic.anchor?.kind), `${graphic.id}: invalid anchor type`);
    assert(graphic.anchor.match?.trim(), `${graphic.id}: missing exact anchor text`);
    inserts.push({ id: `research-${graphic.id}`, kind: "graphic", start: anchorOffset(blocks, graphic.anchor, graphic.id) });
    placedGraphics++;
  }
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
assert(graphicPlacements.every((graphic) => chapters.some((chapter) => chapter.id === graphic.chapterId)), "Research graphic points to an unknown chapter");
assert.equal(placedGraphics, graphicPlacements.length, "Not every research graphic was placed and checked for prose retention");
const first = photos.get("base1-first-024");
assert.equal(first.listingId, "327483772606", "Charmeleon must use the corrected visibly stamped photograph");
for (const id of ["base1-printing-charmeleon-shadowless", "base1-printing-charmeleon-unlimited", "base1-printing-machamp-shadowed", "base1-package-black-triangle"]) assert(photos.has(id), `Missing printing comparison ${id}`);
console.log(`Base Set visuals: ${manifest.length} contextual exhibits, ${appearances} photo placements, ${placedGraphics} original graphics, 16 holo and 8 Trainer profiles; all 15 chapters covered, all graphic files/sources verified, complete manuscript retained.`);
