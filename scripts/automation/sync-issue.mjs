// Open, update or close one GitHub issue so a failing check alerts the owner (GitHub emails repo watchers)
// and a recovered check closes itself. Free: uses the workflow's GITHUB_TOKEN.
//   node scripts/automation/sync-issue.mjs --title "Site health alert" --label site-health --status fail --body-file report.md
//   status: fail (open or update) | ok (comment and close if open)
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { parseArgs } from "./lib.mjs";

function api(env, fetchImpl) {
  const repo = env.GITHUB_REPOSITORY;
  const headers = {
    authorization: `Bearer ${env.GITHUB_TOKEN}`,
    accept: "application/vnd.github+json",
    "x-github-api-version": "2022-11-28",
    "content-type": "application/json",
  };
  return async (method, path, body) => {
    const res = await fetchImpl(`https://api.github.com/repos/${repo}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (!res.ok) throw new Error(`GitHub ${method} ${path} failed: ${res.status} ${(await res.text()).slice(0, 200)}`);
    return res.status === 204 ? null : res.json();
  };
}

export async function syncIssue({ title, label, status, body, env = process.env, fetchImpl = fetch }) {
  if (!env.GITHUB_TOKEN || !env.GITHUB_REPOSITORY) return { action: "skipped", reason: "no GITHUB_TOKEN/GITHUB_REPOSITORY (local run)" };
  if (!["fail", "ok"].includes(status)) throw new Error("status must be fail or ok");
  const call = api(env, fetchImpl);
  const open = await call("GET", `/issues?state=open&labels=${encodeURIComponent(label)}&per_page=50`);
  const existing = open.find((issue) => !issue.pull_request && issue.title === title);
  const stamp = new Date().toISOString();
  if (status === "fail") {
    const text = `${body}\n\n_Last failing run: ${stamp} UTC. ${env.GITHUB_SERVER_URL && env.GITHUB_RUN_ID ? `[Run log](${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}). ` : ""}This issue closes itself when the check passes again._`;
    if (existing) {
      await call("PATCH", `/issues/${existing.number}`, { body: text });
      return { action: "updated", number: existing.number };
    }
    const created = await call("POST", "/issues", { title, body: text, labels: [label] });
    return { action: "created", number: created.number };
  }
  if (existing) {
    await call("POST", `/issues/${existing.number}/comments`, { body: `Recovered: the check passed at ${stamp} UTC. Closing.` });
    await call("PATCH", `/issues/${existing.number}`, { state: "closed", state_reason: "completed" });
    return { action: "closed", number: existing.number };
  }
  return { action: "none" };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  for (const key of ["title", "label", "status"]) if (typeof args[key] !== "string") throw new Error(`--${key} is required`);
  const body = typeof args["body-file"] === "string" && fs.existsSync(args["body-file"]) ? fs.readFileSync(args["body-file"], "utf8") : "No report body was produced; see the run log.";
  console.log(JSON.stringify(await syncIssue({ title: args.title, label: args.label, status: args.status, body })));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
