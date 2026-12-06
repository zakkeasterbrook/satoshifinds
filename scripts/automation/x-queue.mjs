// Templated X post queue, built mechanically from content/x/*.md hooks. It never posts.
// It decides which already-written hooks are eligible today and in what order, and why the rest are not:
//   - the status line is "ready" (not a draft or an unmerged staged article)
//   - the article is live (content/blog/<slug>.md exists, draft: false, date <= today in America/New_York)
//   - the hook is <= 280 weighted characters and contains the article URL
//   - it is not already in data/x-queue-ledger.json (posted) and not a duplicate hook
//   - the article URL answers 200 on the live site (with --check-live)
//   - a real, approved photo of the item is recorded in data/x-queue-approvals.json (owner rule: no photo, no post)
// Output is a report (markdown + JSON). Publishing to Buffer is a separate, disabled follow-up (see automation-plan).
//   node scripts/automation/x-queue.mjs [--check-live] [--today YYYY-MM-DD] [--out queue.md] [--json queue.json]
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { appendStepSummary, escapeCell, fetchWithRetry, parseArgs, pool } from "./lib.mjs";

export const MAX_WEIGHTED_LENGTH = 280;
const URL_WEIGHT = 23;

export function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: text };
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (/^".*"$/.test(value) || /^'.*'$/.test(value)) value = value.slice(1, -1);
    data[kv[1]] = value;
  }
  return { data, body: match[2] };
}

/** The first fenced block under the "# X hook" heading. */
export function extractHook(body) {
  const heading = body.search(/^#\s+X hook/im);
  if (heading < 0) return "";
  const fence = body.slice(heading).match(/```[^\n]*\n([\s\S]*?)\n```/);
  return fence ? fence[1].trim() : "";
}

/** X counts every URL as 23 characters; CJK, emoji and most symbols count as 2. */
export function weightedLength(text) {
  let total = 0;
  const withoutUrls = text.replace(/https?:\/\/\S+/g, () => { total += URL_WEIGHT; return ""; });
  for (const ch of withoutUrls) {
    const cp = ch.codePointAt(0);
    const single = cp <= 0x10ff || (cp >= 0x2000 && cp <= 0x200d) || (cp >= 0x2010 && cp <= 0x201f) || (cp >= 0x2032 && cp <= 0x2037);
    total += single ? 1 : 2;
  }
  return total;
}

export function easternDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

function isReadyStatus(status) {
  const s = status.toLowerCase();
  return s.startsWith("ready") && !/draft|unmerged|staged/.test(s);
}

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
}

export function classify(entry, ctx) {
  const reasons = [];
  if (!entry.hook) return { state: "invalid", reasons: ["no hook block under '# X hook'"] };
  if (!isReadyStatus(entry.status)) return { state: "blocked", reasons: [`status: ${entry.status || "(none)"}`] };
  if (!entry.url || !entry.hook.includes(entry.url)) return { state: "invalid", reasons: ["hook does not contain the article URL"] };
  if (entry.length > MAX_WEIGHTED_LENGTH) return { state: "invalid", reasons: [`hook is ${entry.length} weighted characters (max ${MAX_WEIGHTED_LENGTH})`] };
  if (!entry.article) return { state: "blocked", reasons: ["article is not live (no file, or draft: true)"] };
  if (entry.article.date > ctx.today) return { state: "scheduled", reasons: [`article publishes ${entry.article.date}`] };
  if (ctx.posted.has(entry.slug) || ctx.posted.has(entry.url)) return { state: "posted", reasons: ["already in the ledger"] };
  if (ctx.seenHooks.has(entry.hook)) return { state: "invalid", reasons: ["duplicate hook text"] };
  if (entry.live === false) return { state: "blocked", reasons: ["article URL did not return 200 on the live site yet"] };
  const photo = ctx.approvals[entry.slug];
  if (!photo || !photo.image || !photo.approved) return { state: "needs_photo", reasons: ["no approved real photo in data/x-queue-approvals.json"] };
  return { state: "ready", reasons, photo };
}

export function loadEntries({ root = process.cwd(), today = easternDate() } = {}) {
  const xDir = path.join(root, "content/x");
  const entries = [];
  for (const file of fs.readdirSync(xDir).filter((f) => f.endsWith(".md")).sort()) {
    const { data, body } = parseFrontmatter(fs.readFileSync(path.join(xDir, file), "utf8"));
    const slug = data.slug || file.replace(/\.md$/, "");
    const hook = extractHook(body);
    const articleFile = path.join(root, "content/blog", `${slug}.md`);
    let article = null;
    if (fs.existsSync(articleFile)) {
      const fm = parseFrontmatter(fs.readFileSync(articleFile, "utf8")).data;
      if (String(fm.draft).toLowerCase() !== "true") article = { date: (fm.date || "").slice(0, 10), title: fm.title || slug, heroImage: fm.heroImage || "" };
    }
    entries.push({ slug, file: `content/x/${file}`, url: data.url || "", status: data.status || "", articleDate: data.articleDate || "", hook, length: weightedLength(hook), article });
  }
  return { entries, today };
}

export async function buildQueue({ root = process.cwd(), today = easternDate(), checkLive = false, fetchImpl = fetch } = {}) {
  const { entries } = loadEntries({ root, today });
  const ledger = readJson(path.join(root, "data/x-queue-ledger.json"), { posted: [] });
  const approvals = readJson(path.join(root, "data/x-queue-approvals.json"), {});
  const posted = new Set((ledger.posted || []).flatMap((p) => [p.slug, p.url].filter(Boolean)));

  if (checkLive) {
    const candidates = entries.filter((e) => isReadyStatus(e.status) && e.article && e.article.date <= today && e.url);
    await pool(candidates, 4, async (e) => {
      const res = await fetchWithRetry(e.url, { attempts: 2, backoffMs: 1000, method: "HEAD", fetchImpl });
      e.live = res.status === 200;
    });
  }

  // Oldest live article first, then slug, so the order is stable and reviewable.
  entries.sort((a, b) => (a.article?.date || a.articleDate).localeCompare(b.article?.date || b.articleDate) || a.slug.localeCompare(b.slug));
  const seenHooks = new Set();
  for (const entry of entries) {
    const result = classify(entry, { today, posted, approvals, seenHooks });
    Object.assign(entry, result);
    if (entry.hook) seenHooks.add(entry.hook);
  }
  const count = (state) => entries.filter((e) => e.state === state).length;
  return {
    today, checkLive, total: entries.length,
    counts: Object.fromEntries(["ready", "needs_photo", "scheduled", "blocked", "invalid", "posted"].map((s) => [s, count(s)])),
    entries,
  };
}

export function renderQueue(queue) {
  const c = queue.counts;
  const lines = [
    `## X post queue for ${queue.today} (America/New_York)`,
    "",
    `${queue.total} hooks scanned: ${c.ready} ready to post, ${c.needs_photo} waiting on an approved photo, ${c.scheduled} scheduled for a later article date, ${c.blocked} blocked, ${c.invalid} invalid, ${c.posted} already posted. Nothing is posted by this job.`,
    "",
  ];
  const table = (title, state) => {
    const rows = queue.entries.filter((e) => e.state === state);
    if (!rows.length) return;
    lines.push(`### ${title} (${rows.length})`, "| Article date | Slug | Chars | Note |", "| --- | --- | --- | --- |");
    for (const e of rows) lines.push(`| ${e.article?.date || e.articleDate} | ${e.slug} | ${e.length} | ${escapeCell(e.reasons.join("; ") || (e.photo ? `photo: ${e.photo.image}` : ""))} |`);
    lines.push("");
  };
  table("Ready to post (photo approved, article live)", "ready");
  table("Live and valid, waiting for an approved photo", "needs_photo");
  table("Invalid hooks (fix the file)", "invalid");
  table("Blocked", "blocked");
  table("Scheduled", "scheduled");
  return lines.join("\n");
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const queue = await buildQueue({ today: typeof args.today === "string" ? args.today : easternDate(), checkLive: Boolean(args["check-live"]) });
  const markdown = renderQueue(queue);
  console.log(markdown);
  appendStepSummary(markdown);
  if (typeof args.out === "string") fs.writeFileSync(args.out, markdown);
  if (typeof args.json === "string") fs.writeFileSync(args.json, JSON.stringify(queue, null, 2));
  // Invalid hooks are the only failure: they are bugs in content/x that a human or agent must fix.
  process.exitCode = queue.counts.invalid > 0 && args.strict ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
