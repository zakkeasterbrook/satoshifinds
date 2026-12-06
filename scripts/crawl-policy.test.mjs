import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { isThinLuffyFile } from "../src/lib/luffy-thin.mjs";
import { SEARCH_AND_ASSISTANT_BOTS, TRAINING_BOTS, robotsRules } from "../src/lib/robots-policy.mjs";
import { buildLlmsTxt, llmsGeneratedSections } from "../src/lib/llms.mjs";

const origin = "https://www.satoshifinds.org";
const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");

test("a Luffy file is thin only when every record lacks a printed number", () => {
  assert.equal(isThinLuffyFile({ records: [{ number: "Number unlisted" }] }), true);
  assert.equal(isThinLuffyFile({ records: [{ number: "Number unlisted" }, { number: "OP05-119" }] }), false);
  assert.equal(isThinLuffyFile({ records: [{ number: "ST01-001" }] }), false);
  assert.equal(isThinLuffyFile({ records: [] }), false);
  assert.equal(isThinLuffyFile(undefined), false);
});

test("the thin set in the real data matches the spec's 'Number unlisted' definition", () => {
  const dir = new URL("../data/luffy/", import.meta.url);
  const records = fs.readdirSync(dir).filter((n) => n.endsWith(".json")).flatMap((n) => JSON.parse(fs.readFileSync(new URL(n, dir), "utf8")));
  const unlisted = records.filter((r) => r.number === "Number unlisted");
  assert.ok(unlisted.length >= 1, "fixture data still has unlisted records");
  assert.ok(unlisted.length < records.length * 0.1, "only a small minority is thin");
});

test("thin card pages are noindex,follow and absent from the sitemap; others untouched", () => {
  const page = read("../src/app/luffy-files/cards/[slug]/page.tsx");
  assert.match(page, /isThinLuffyFile\(file\)\?\{robots:\{index:false,follow:true\}\}/);
  const sitemap = read("../src/lib/sitemap-entries.ts");
  assert.match(sitemap, /if \(!isThinLuffyFile\(file\)\) entries\.push/);
});

test("robots allows every named crawler, search and training alike, and has no Disallow", () => {
  const rules = robotsRules();
  const named = rules.flatMap((rule) => [rule.userAgent].flat());
  for (const bot of ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot", "Bytespider", "Meta-ExternalAgent", "Googlebot", "Bingbot", "*"]) {
    assert.ok(named.includes(bot), `${bot} is listed`);
  }
  assert.ok(rules.every((rule) => rule.allow === "/" && !("disallow" in rule)));
  assert.equal(new Set(named).size, named.length, "no duplicate user agents");
  assert.ok(SEARCH_AND_ASSISTANT_BOTS.length && TRAINING_BOTS.length);
  assert.match(read("../src/app/robots.ts"), /new URL\("\/sitemap\.xml", origin\)/);
});

const posts = [
  { slug: "a-price-guide", title: "A price guide", description: "Prices for A.", date: "2026-12-01", updated: "2026-12-04", tags: ["Price guide"] },
  { slug: "b-value", title: "B value", description: "B sold prices ".repeat(30), date: "2026-12-03", tags: [] },
  { slug: "how-to-ship", title: "How to ship", description: "Shipping advice.", date: "2026-11-01", tags: ["Guides"] },
];

test("llms.txt gets generated Price guides and Guides sections from the posts", () => {
  const text = buildLlmsTxt("# Site\n\n> intro\n\n## Site information\n\n- [About](https://x/about)\n", posts, origin);
  assert.match(text, /## Price guides\n/);
  assert.match(text, /- \[B value\]\(https:\/\/www\.satoshifinds\.org\/blog\/b-value\): /);
  assert.match(text, /- \[A price guide\]\(https:\/\/www\.satoshifinds\.org\/blog\/a-price-guide\): Prices for A\. Updated 2026-12-04\./);
  assert.match(text, /## Guides and articles\n[\s\S]*how-to-ship/);
  assert.ok(text.indexOf("## Price guides") < text.indexOf("## Guides and articles"));
  assert.ok(text.indexOf("## Guides and articles") < text.indexOf("## Site information"), "site info stays last");
  assert.ok(!/## Guides and articles[\s\S]*a-price-guide[\s\S]*## Site information/.test(text), "price guides are not repeated");
  for (const lineText of text.split("\n").filter((l) => l.startsWith("- [B value]"))) assert.ok(lineText.length < 400);
});

test("llms.txt generation is empty-safe and the base file keeps the hand-written content", () => {
  assert.equal(llmsGeneratedSections([], origin), "");
  const base = read("../src/data/llms-base.txt");
  assert.match(base, /^# Satoshi Finds/);
  assert.match(base, /## Site information/);
  assert.doesNotMatch(base, /## Price guides/, "generated section is not hand-written");
  assert.equal(fs.existsSync(new URL("../public/llms.txt", import.meta.url)), false, "public/llms.txt would shadow the generated route");
});
