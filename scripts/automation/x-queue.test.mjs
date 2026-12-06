import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { buildQueue, extractHook, parseFrontmatter, renderQueue, weightedLength } from "./x-queue.mjs";

const hookFile = (slug, status, hook) => `---\nslug: "${slug}"\nurl: "https://satoshifinds.org/blog/${slug}"\narticle: "content/blog/${slug}.md"\narticleDate: "2026-12-05"\nstatus: "${status}"\n---\n\n# X hook: ${slug}\n\nAngle: x.\n\n\`\`\`\n${hook}\n\`\`\`\n\n## Thread (2 posts)\n\n1/\n\`\`\`\nthread one\n\`\`\`\n`;
const article = (date, draft = false) => `---\ntitle: "T"\ndate: "${date}"\ndraft: ${draft}\n---\nBody`;

function fixture(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "xq-"));
  for (const dir of ["content/x", "content/blog", "data"]) fs.mkdirSync(path.join(root, dir), { recursive: true });
  for (const [file, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), text); }
  return root;
}
const url = (s) => `https://satoshifinds.org/blog/${s}`;

test("frontmatter, hook extraction and weighted length", () => {
  const { data, body } = parseFrontmatter(hookFile("a", "ready, not posted", `Hello\n\n${url("a")}`));
  assert.equal(data.slug, "a");
  assert.equal(extractHook(body), `Hello\n\n${url("a")}`, "takes the hook, not the thread blocks");
  assert.equal(weightedLength(`Hi ${url("a")}`), 3 + 23);
  assert.equal(weightedLength("é🔥"), 1 + 2);
  assert.equal(weightedLength("x".repeat(300)), 300);
});

test("queue classifies ready, photo-gated, scheduled, blocked, invalid and posted hooks", async () => {
  const root = fixture({
    "content/x/ok.md": hookFile("ok", "ready, not posted", `Real hook\n${url("ok")}`),
    "content/x/nophoto.md": hookFile("nophoto", "ready, not posted", `Another hook\n${url("nophoto")}`),
    "content/x/future.md": hookFile("future", "ready, not posted", `Future\n${url("future")}`),
    "content/x/draft.md": hookFile("draft", "draft, not posted", `Draft\n${url("draft")}`),
    "content/x/unmerged.md": hookFile("unmerged", "ready, not posted (article staged for Jan 3, 2027 in an unmerged PR)", `Staged\n${url("unmerged")}`),
    "content/x/long.md": hookFile("long", "ready, not posted", `${"x".repeat(270)} ${url("long")}`),
    "content/x/nolink.md": hookFile("nolink", "ready, not posted", "No link here"),
    "content/x/done.md": hookFile("done", "ready, not posted", `Done\n${url("done")}`),
    "content/x/zdupe.md": hookFile("zdupe", "ready, not posted", `Real hook\n${url("ok")}`).replace(url("zdupe"), url("ok")),
    "content/blog/ok.md": article("2026-12-05"), "content/blog/nophoto.md": article("2026-12-05"),
    "content/blog/future.md": article("2026-12-20"), "content/blog/draft.md": article("2026-12-05", true),
    "content/blog/unmerged.md": article("2026-12-05"), "content/blog/long.md": article("2026-12-05"),
    "content/blog/nolink.md": article("2026-12-05"), "content/blog/done.md": article("2026-12-05"), "content/blog/zdupe.md": article("2026-12-05"),
    "data/x-queue-approvals.json": JSON.stringify({ ok: { image: "/images/x/ok.jpg", approved: "2026-12-05" }, done: { image: "/images/x/done.jpg", approved: "2026-12-05" } }),
    "data/x-queue-ledger.json": JSON.stringify({ posted: [{ slug: "done", url: url("done") }] }),
  });
  const q = await buildQueue({ root, today: "2026-12-06" });
  const state = Object.fromEntries(q.entries.map((e) => [e.slug, e.state]));
  assert.deepEqual(state, {
    done: "posted", draft: "blocked", future: "scheduled", long: "invalid",
    nolink: "invalid", nophoto: "needs_photo", ok: "ready", unmerged: "blocked", zdupe: "invalid",
  });
  assert.deepEqual(q.counts, { ready: 1, needs_photo: 1, scheduled: 1, blocked: 2, invalid: 3, posted: 1 });
  assert.match(renderQueue(q), /Nothing is posted by this job/);
});

test("live check blocks an article that is not reachable yet", async () => {
  const root = fixture({
    "content/x/ok.md": hookFile("ok", "ready, not posted", `Hook\n${url("ok")}`),
    "content/blog/ok.md": article("2026-12-05"),
    "data/x-queue-approvals.json": JSON.stringify({ ok: { image: "/i.jpg", approved: "2026-12-05" } }),
  });
  const q = await buildQueue({ root, today: "2026-12-06", checkLive: true, fetchImpl: async () => ({ status: 404, ok: false, url: "", body: null, headers: new Headers() }) });
  assert.equal(q.entries[0].state, "blocked");
  const q2 = await buildQueue({ root, today: "2026-12-06", checkLive: true, fetchImpl: async () => ({ status: 200, ok: true, url: "", body: null, headers: new Headers() }) });
  assert.equal(q2.entries[0].state, "ready");
});
