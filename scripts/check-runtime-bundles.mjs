// Verify the actual deployment traces, not just the source import graph.
// Image handlers intentionally read public images; ordinary routes serve
// asset URLs and must not package the archive's ZIPs, PDFs and scans.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const app = path.join(root, ".next", "server", "app");
const publicRoot = path.join(root, "public") + path.sep;
const imageHandlers = new Set([
  "share-image/route.js.nft.json",
  "share/blog/[slug]/card.jpg/route.js.nft.json",
  "share/page/[key]/card.jpg/route.js.nft.json",
]);
const maxRouteBytes = 64 * 1024 * 1024;
const sizes = new Map();

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });
}

if (!fs.existsSync(app)) {
  console.error("Runtime bundles: run next build before checking deployment traces.");
  process.exit(1);
}

const traces = walk(app).filter((file) => file.endsWith(".nft.json"));
if (!traces.length) {
  console.error("Runtime bundles: no deployment traces found; the check cannot verify this build.");
  process.exit(1);
}

const failures = [];
let checked = 0;
let largest = 0;
for (const trace of traces) {
  const route = path.relative(app, trace).split(path.sep).join("/");
  if (imageHandlers.has(route)) continue;
  checked++;
  const files = new Set(JSON.parse(fs.readFileSync(trace, "utf8")).files.map((file) => path.resolve(path.dirname(trace), file)));
  const assets = [...files].filter((file) => file.startsWith(publicRoot));
  if (assets.length) failures.push(`${route}: includes ${assets.length} public assets; keep image filesystem reads in image handlers.`);
  let bytes = 0;
  for (const file of files) {
    if (!sizes.has(file)) sizes.set(file, fs.statSync(file).size);
    bytes += sizes.get(file);
  }
  largest = Math.max(largest, bytes);
  if (bytes > maxRouteBytes) failures.push(`${route}: ${(bytes / 1e6).toFixed(2)} MB exceeds the 64 MiB ordinary-route budget.`);
}

if (!checked) failures.push("No ordinary route traces were checked.");
if (failures.length) {
  console.error(`Runtime bundle checks failed:\n${failures.join("\n")}`);
  process.exit(1);
}
console.log(`Runtime bundles: ${checked} ordinary routes pass; largest ${(largest / 1e6).toFixed(2)} MB, no public assets. Image handlers retain their required source images.`);
