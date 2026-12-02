#!/usr/bin/env node
// Builds original SVG charts from our own data specs.
//   node scripts/make-charts.mjs            (all specs in data/charts/*.json)
//   node scripts/make-charts.mjs name       (one spec)
// Output: public/images/blog/<post>/<name>.svg, and the ledger entry is created/refreshed automatically.
// Spec types: "bar" (horizontal bars) and "line" (price history). Every number must come from a source
// already cited in the post (put the lot/source URLs in data_sources).
import fs from "node:fs";
import path from "node:path";
import { barChartSvg, lineChartSvg } from "../src/lib/svg-charts.mjs";
import { BLOG_IMAGE_ROOT, upsertOriginal, svgToPng } from "../src/lib/image-ledger.mjs";

const dir = path.join(process.cwd(), "data", "charts");
const only = process.argv[2];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
  const spec = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  if (only && spec.name !== only && f !== only) continue;
  for (const k of ["post", "name", "type", "title", "alt", "caption", "source"]) if (!spec[k]) throw new Error(`${f}: missing ${k}`);
  const svg = spec.type === "bar" ? barChartSvg(spec) : spec.type === "line" ? lineChartSvg(spec) : null;
  if (!svg) throw new Error(`${f}: unknown type ${spec.type}`);
  const out = path.join(BLOG_IMAGE_ROOT, spec.post, `${spec.name}.svg`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, svg);
  upsertOriginal(out, { post: spec.post, title: spec.title, alt: spec.alt, caption: spec.caption, data_sources: spec.data_sources || [] });
  console.log("wrote", path.relative(process.cwd(), out));
  // "png": true also writes a 1600px PNG copy, for use as a heroImage (social cards cannot show SVG).
  if (spec.png) {
    const png = out.replace(/\.svg$/, ".png");
    await svgToPng(svg, png);
    upsertOriginal(png, { post: spec.post, title: spec.title, alt: spec.alt, caption: spec.caption, data_sources: spec.data_sources || [] });
    console.log("wrote", path.relative(process.cwd(), png));
  }
}
