import assert from "node:assert/strict";
import test from "node:test";
import { syncIssue } from "./sync-issue.mjs";

function fakeGithub(openIssues) {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    const method = init.method || "GET";
    calls.push({ method, path: url.replace("https://api.github.com/repos/o/r", ""), body: init.body ? JSON.parse(init.body) : undefined });
    const json = method === "GET" ? openIssues : { number: 7 };
    return { ok: true, status: 200, json: async () => json, text: async () => "" };
  };
  return { calls, fetchImpl };
}
const env = { GITHUB_TOKEN: "t", GITHUB_REPOSITORY: "o/r" };

test("failing check opens an issue when none exists", async () => {
  const { calls, fetchImpl } = fakeGithub([]);
  const r = await syncIssue({ title: "Site health alert", label: "site-health", status: "fail", body: "down", env, fetchImpl });
  assert.equal(r.action, "created");
  const post = calls.find((c) => c.method === "POST");
  assert.deepEqual(post.body.labels, ["site-health"]);
  assert.match(post.body.body, /down/);
});

test("failing check updates the existing issue instead of opening a second one", async () => {
  const { calls, fetchImpl } = fakeGithub([{ number: 3, title: "Site health alert" }, { number: 4, title: "other" }]);
  const r = await syncIssue({ title: "Site health alert", label: "site-health", status: "fail", body: "still down", env, fetchImpl });
  assert.deepEqual(r, { action: "updated", number: 3 });
  assert.ok(!calls.some((c) => c.method === "POST"));
});

test("recovery comments and closes; nothing happens when already healthy", async () => {
  let g = fakeGithub([{ number: 3, title: "Site health alert" }]);
  assert.deepEqual(await syncIssue({ title: "Site health alert", label: "site-health", status: "ok", body: "", env, fetchImpl: g.fetchImpl }), { action: "closed", number: 3 });
  assert.equal(g.calls.at(-1).body.state, "closed");
  g = fakeGithub([]);
  assert.deepEqual(await syncIssue({ title: "Site health alert", label: "site-health", status: "ok", body: "", env, fetchImpl: g.fetchImpl }), { action: "none" });
});

test("local runs without a token skip safely", async () => {
  const r = await syncIssue({ title: "t", label: "l", status: "fail", body: "b", env: {}, fetchImpl: async () => { throw new Error("must not call"); } });
  assert.equal(r.action, "skipped");
});
