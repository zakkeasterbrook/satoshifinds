// Every post and share page must resolve a real card, so a link never shares as a gray placeholder.
// Rule: a post needs a JPEG heroImage or shareImage (licence-ledgered), or a shareStat for chart-only posts.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { PAGE_CARDS, loadLedger, postShareSpec } from "../src/lib/share-card.mjs";

const root = process.cwd();
const dir = path.join(root, "content", "blog");
const ledger = loadLedger(root);
const failures = [];
const photoOk = (file, label) => {
  if (!fs.existsSync(path.join(root, "public", file.replace(/^\//, "")))) failures.push(`${label}: share image missing on disk: ${file}`);
  else if (!file.startsWith("/archive/") && !file.startsWith("/before-the-booster/") && !ledger.has(file)) failures.push(`${label}: ${file} is not in data/image-rights.json (see docs/IMAGE-PLAYBOOK.md).`);
};
let posts = 0;
for (const name of fs.readdirSync(dir)) {
  if (!/\.(md|mdx)$/i.test(name) || name.toLowerCase() === "readme.md") continue;
  const { data } = matter(fs.readFileSync(path.join(dir, name), "utf8"));
  if (data.draft) continue;
  posts++;
  const spec = postShareSpec(data, ledger);
  if ("problem" in spec) { failures.push(`${name}: ${spec.problem}.`); continue; }
  spec.images.forEach((f) => photoOk(f, name));
  if (data.shareImage && !/\.jpe?g$/i.test(data.shareImage)) failures.push(`${name}: shareImage must be a ledgered JPEG.`);
  if (data.shareLayout && !["cover", "photograph"].includes(data.shareLayout)) failures.push(`${name}: unsupported shareLayout.`);
  if (spec.layout === "stat" && !spec.stat.label) failures.push(`${name}: shareStat needs a shareStatLabel saying what the number is.`);
  if (spec.title.length > 90) failures.push(`${name}: share headline is ${spec.title.length} characters; set a shorter shareTitle.`);
}
for (const [key, card] of Object.entries(PAGE_CARDS)) (card.images || []).forEach((f) => photoOk(f, `page card ${key}`));
for (const f of ["inter-latin-400-normal.woff", "inter-latin-600-normal.woff", "inter-latin-800-normal.woff", "playfair-display-latin-700-italic.woff"]) {
  if (!fs.existsSync(path.join(root, "src", "assets", "fonts", f))) failures.push(`share card font missing: src/assets/fonts/${f}`);
}
if (failures.length) { console.error("Share card check failed:\n" + failures.map((f) => "  - " + f).join("\n")); process.exit(1); }
console.log(`Share cards ready: ${posts} posts and ${Object.keys(PAGE_CARDS).length} pages resolve a card.`);
