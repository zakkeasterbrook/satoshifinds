// Post-build SEO gate: scans prerendered HTML in .next/server/app.
// Fails the build when an indexable page is missing a title, meta description,
// canonical, H1 or valid JSON-LD, or when a blog post breaks the length rules.
// Rules: docs/SEO-PLAYBOOK.md
import fs from "node:fs";
import path from "node:path";

const root = path.join(process.cwd(), ".next", "server", "app");
if (!fs.existsSync(root)) { console.log("SEO HTML: no .next build output; skipped."); process.exit(0); }
const ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.satoshifinds.org").replace(/\/$/, "");
const failures = [];
const warnings = [];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".html") ? [path.join(dir, e.name)] : []));
}
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");

// Drafts render on local/preview builds only; production never serves them.
const blogDir = path.join(process.cwd(), "content", "blog");
const drafts = new Set(fs.existsSync(blogDir) ? fs.readdirSync(blogDir).filter((f) => /^draft:\s*true\s*$/m.test(fs.readFileSync(path.join(blogDir, f), "utf8"))).map((f) => `/blog/${f.replace(/\.mdx?$/, "")}`) : []);

let checked = 0;
for (const file of walk(root)) {
  const route = "/" + path.relative(root, file).replace(/\\/g, "/").replace(/\.html$/, "").replace(/(^|\/)index$/, "");
  if (/^\/(_not-found|_global-error|404|500)/.test(route)) continue;
  if (drafts.has(route)) continue;
  const html = fs.readFileSync(file, "utf8");
  if (/NEXT_REDIRECT|http-equiv="refresh"/.test(html)) continue;
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue;
  checked += 1;
  const blogPost = /^\/blog\/(?!tag\/)[^/]+$/.test(route);
  const fail = (msg) => failures.push(`${route}: ${msg}`);
  const warn = (msg) => warnings.push(`${route}: ${msg}`);

  const titles = [...html.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => decode(m[1]));
  if (titles.length !== 1 || !titles[0].trim()) fail(`needs exactly one non-empty <title> (found ${titles.length})`);
  else if (titles[0].length > 60) (blogPost ? fail : warn)(`title is ${titles[0].length} chars (max 60): "${titles[0]}"`);

  const desc = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] || "");
  if (!desc) fail("missing meta description");
  else if (desc.length > 160) (blogPost ? fail : warn)(`meta description is ${desc.length} chars (max 155)`);
  else if (blogPost && desc.length < 70) fail(`meta description is only ${desc.length} chars (min 70)`);

  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (!canonical) fail("missing canonical");
  else if (!canonical.startsWith(ORIGIN)) fail(`canonical ${canonical} is not on ${ORIGIN}`);

  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) (blogPost ? fail : warn)(`has ${h1} <h1> elements (want 1)`);

  const types = new Set();
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  for (const [, raw] of blocks) {
    try {
      const data = JSON.parse(raw);
      for (const node of [data, ...(data["@graph"] || [])]) if (node["@type"]) types.add(node["@type"]);
    } catch { fail("JSON-LD block does not parse"); }
  }
  if (!blocks.length) fail("no JSON-LD");
  if (blogPost) for (const t of ["BlogPosting", "BreadcrumbList"]) if (!types.has(t)) fail(`missing ${t} JSON-LD`);
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt="/.test(m[0]) && !/aria-hidden="true"/.test(m[0])) { (blogPost ? fail : warn)(`image without alt text: ${m[0].slice(0, 120)}`); break; }
}

if (warnings.length) console.warn(`SEO HTML warnings (${warnings.length}):\n  ${warnings.slice(0, 25).join("\n  ")}${warnings.length > 25 ? "\n  …" : ""}`);
if (failures.length) { console.error(`SEO HTML check failed (${failures.length}):\n  ${failures.join("\n  ")}`); process.exit(1); }
if (!checked) { console.log("SEO HTML: no prerendered HTML found in this build output (Vercel stores it elsewhere); the local build is the gate."); process.exit(0); }
console.log(`SEO HTML: ${checked} indexable prerendered pages pass (title, description, canonical, H1, JSON-LD).`);
