// Run with Node 24: node --experimental-test-module-mocks --test scripts/newsletter-welcome-delivery.test.mjs
import assert from "node:assert/strict";
import { beforeEach, after, mock, test } from "node:test";

class BlobNotFoundError extends Error {}
class BlobPreconditionFailedError extends Error {}
const records = new Map();
let revision = 0;
let beforePut;
let beforeDelete;
let beforeGet;
let pageCursors;
function readValue(path) { return JSON.parse(records.get(path).body); }
function change(path, update) {
  records.set(path, { body: JSON.stringify(update(readValue(path))), etag: '"' + ++revision + '"' });
}
mock.module("@vercel/blob", { exports: {
  BlobNotFoundError, BlobPreconditionFailedError,
  async put(path, body, options) {
    assert.equal(options.access, "private");
    beforePut?.(path, JSON.parse(body));
    const found = records.get(path);
    if (options.ifMatch && options.ifMatch !== found?.etag) throw new BlobPreconditionFailedError();
    if (found && !options.ifMatch && !options.allowOverwrite) throw new Error("Already exists");
    const etag = '"' + ++revision + '"';
    records.set(path, { body, etag });
    return { etag };
  },
  async get(path, { access, useCache, headers }) {
    assert.equal(access, "private");
    assert.equal(useCache, false);
    beforeGet?.(path);
    const entry = records.get(path);
    if (!entry) return null;
    // Compressed responses have a weak validator, unusable for If-Match on the underlying blob.
    const compressed = Buffer.byteLength(entry.body) > 4096 && new Headers(headers).get("Accept-Encoding") !== "identity";
    const etag = compressed ? "W/" + entry.etag : entry.etag;
    return { statusCode: 200, stream: new Response(entry.body).body, blob: { etag } };
  },
  async head(path) { if (!records.has(path)) throw new BlobNotFoundError(); },
  async del(path, options) {
    beforeDelete?.(path);
    if (records.get(path)?.etag !== options.ifMatch) throw new BlobPreconditionFailedError();
    records.delete(path);
  },
  async list({ prefix, limit, cursor }) {
    pageCursors.push(cursor);
    if (cursor === "expired") throw new Error("Invalid pagination cursor");
    const all = [...records.keys()].filter(p => p.startsWith(prefix)).sort();
    const start = Number(cursor || 0), selected = all.slice(start, start + limit);
    const hasMore = start + limit < all.length;
    return { blobs: selected.map(pathname => ({ pathname })), hasMore, cursor: hasMore ? String(start + limit) : undefined };
  },
} });
const { subscribe, unsubscribe, readForm } = await import("../src/lib/newsletter.ts");
const { deliverWelcome, retryWelcomeBatch } = await import("../src/lib/newsletter-welcome-delivery.ts");
const oldFetch = globalThis.fetch;
const oldEnv = { VERCEL_ENV: process.env.VERCEL_ENV, NEWSLETTER_FROM_EMAIL: process.env.NEWSLETTER_FROM_EMAIL, RESEND_API_KEY: process.env.RESEND_API_KEY };
let requests, sent;
beforeEach(() => {
  records.clear(); revision = 0; requests = []; sent = new Map(); pageCursors = [];
  beforePut = undefined; beforeDelete = undefined; beforeGet = undefined;
  process.env.VERCEL_ENV = "production"; process.env.RESEND_API_KEY = "test-only";
  delete process.env.NEWSLETTER_FROM_EMAIL;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "https://api.resend.com/emails");
    assert.equal(options.headers.Authorization, "Bearer test-only");
    const key = options.headers["Idempotency-Key"], previous = sent.get(key);
    if (previous) assert.equal(previous.body, options.body, "A retry must use exactly the previous body");
    const id = previous?.id ?? "mail-" + (sent.size + 1);
    sent.set(key, { id, body: options.body }); requests.push(options);
    return Response.json({ id });
  };
});
after(() => {
  globalThis.fetch = oldFetch;
  for (const [key, value] of Object.entries(oldEnv)) {
    if (value === undefined) delete process.env[key]; else process.env[key] = value;
  }
});

test("a new registration creates a durable welcome job and simultaneous duplicates receive no job", async () => {
  process.env.NEWSLETTER_FROM_EMAIL = "welcome@news.satoshifinds.org";
  const signups = await Promise.all([subscribe("qa@example.org", "home"), subscribe("qa@example.org", "start")]);
  const active = signups.find(x => x.delivery), duplicate = signups.find(x => !x.delivery);
  assert.notEqual(active.removal, duplicate.removal);
  const { path, code } = active.delivery;
  assert.equal(readValue(path).welcome.status, "pending");
  assert.match(readValue(path).consent, /two free collector reads/);
  await Promise.all([deliverWelcome(path, code), deliverWelcome(path, code)]);
  assert.equal(requests.length, 1);
  assert.deepEqual(readValue(path).welcome.providerId, "mail-1");
  const body = JSON.parse(requests[0].body);
  assert.equal(body.from, "Satoshi from Satoshi Finds <welcome@news.satoshifinds.org>");
  assert.deepEqual(body.to, ["qa@example.org"]);
  assert.match(body.headers["List-Unsubscribe"], new RegExp(code.replace(".", "\\.")));
  assert.equal(body.headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
  assert.ok(body.html.includes("https://www.satoshifinds.org/"));
  assert.equal(await deliverWelcome(path, code), "accepted");
  assert.equal(requests.length, 1);
});

test("the scanner can report queued requests with the sender disconnected, and never mails legacy rows", async () => {
  const { delivery } = await subscribe("qa@example.org", "home");
  const legacy = (await subscribe("old@example.org", "home")).delivery;
  change(legacy.path, row => { delete row.welcome; return row; });
  delete process.env.RESEND_API_KEY;
  assert.deepEqual((await retryWelcomeBatch()).counts, { awaitingSender: 1, legacy: 1 });
  process.env.RESEND_API_KEY = "test-only";
  process.env.VERCEL_ENV = "preview";
  assert.equal(await deliverWelcome(delivery.path, delivery.code), "awaitingSender");
  assert.equal(requests.length, 0);
  process.env.VERCEL_ENV = "production";
  assert.equal((await retryWelcomeBatch()).counts.accepted, 1);
  assert.equal(sent.size, 1);
});

test("when storage fails after provider acceptance, retry the frozen payload with one logical send", async () => {
  const { path, code } = (await subscribe("qa@example.org", "home")).delivery;
  beforePut = (_path, row) => { if (row.welcome?.status === "accepted") throw new Error("storage temporarily unavailable"); };
  assert.equal(await deliverWelcome(path, code), "deferred");
  const first = readValue(path);
  assert.equal(first.welcome.status, "pending");
  beforePut = undefined;
  process.env.NEWSLETTER_FROM_EMAIL = "other@satoshifinds.org";
  change(path, row => { row.welcome.retryAfter = 0; return row; });
  assert.equal(await deliverWelcome(path, code), "accepted");
  assert.equal(requests.length, 2);
  assert.equal(sent.size, 1);
  assert.equal(requests[0].body, requests[1].body);
  assert.equal(readValue(path).welcome.providerId, "mail-1");
});

test("an unresolved send past the idempotency window goes to review", async () => {
  const { path, code } = (await subscribe("qa@example.org", "home")).delivery;
  change(path, row => { row.welcome.firstAttemptAt = Date.now() - 24 * 60 * 60_000; return row; });
  assert.equal(await deliverWelcome(path, code), "review");
  assert.equal(readValue(path).welcome.reason, "retry-window-expired");
  assert.equal(requests.length, 0);
});

test("a subscriber can unsubscribe while a full-size welcome email is pending", async () => {
  const { path, code } = (await subscribe("qa@example.org", "home")).delivery;
  globalThis.fetch = async () => Response.json({ name: "application_error" }, { status: 503 });
  assert.equal(await deliverWelcome(path, code), "deferred");
  assert.ok(Buffer.byteLength(records.get(path).body) > 4096);
  assert.equal(await unsubscribe(code), true);
  assert.equal(await deliverWelcome(path, code), "removed");
});

test("a changed claim is diagnosed before the provider is contacted", async t => {
  const warnings = t.mock.method(console, "warn", () => {});
  const { path, code } = (await subscribe("qa@example.org", "home")).delivery;
  beforeGet = () => {
    if (readValue(path).welcome.firstAttemptAt) {
      change(path, row => ({ ...row, note: "concurrent update" }));
    }
  };
  assert.equal(await deliverWelcome(path, code), "changed");
  assert.equal(requests.length, 0);
  assert.deepEqual(warnings.mock.calls[0].arguments, [
    "Newsletter welcome", { stage: "verify-claim", reason: "record-changed" },
  ]);
});

test("provider diagnostics distinguish rejections and timeouts without logging raw errors", async t => {
  const warnings = t.mock.method(console, "warn", () => {});
  for (const [index, [response, expected]] of [
    [Response.json({ name: "validation_error", message: "private@example.org" }, { status: 403 }), { httpStatus: 403, reason: "validation_error" }],
    [Response.json({ name: "private@example.org", message: "private" }, { status: 400 }), { httpStatus: 400, reason: "unrecognized-provider-error" }],
    [Response.json(null), { httpStatus: 200, reason: "missing-provider-id" }],
    [new DOMException("private@example.org", "TimeoutError"), { reason: "timeout" }],
  ].entries()) {
    const { path, code } = (await subscribe("qa" + index + "@example.org", "home")).delivery;
    globalThis.fetch = async () => { if (response instanceof Error) throw response; return response; };
    assert.equal(await deliverWelcome(path, code), "deferred");
    assert.deepEqual(warnings.mock.calls[index].arguments, [
      "Newsletter welcome", { stage: "send-to-resend", ...expected },
    ]);
  }
});

test("unsubscribed rows stay deleted and a new signup has a new delivery identity", async () => {
  const first = (await subscribe("qa@example.org", "home")).delivery;
  await deliverWelcome(first.path, first.code);
  beforeDelete = path => {
    beforeDelete = undefined;
    change(path, row => row); // Model a concurrent provider-status update.
  };
  assert.equal(await unsubscribe(first.code), true);
  assert.equal(await deliverWelcome(first.path, first.code), "removed");
  const second = (await subscribe("qa@example.org", "start")).delivery;
  assert.equal(first.path, second.path); assert.notEqual(first.code, second.code);
  assert.equal(await deliverWelcome(first.path, first.code), "removed");
  assert.equal(await deliverWelcome(second.path, second.code), "accepted");
  assert.equal(sent.size, 2);
});

test("a late provider response cannot recreate a deleted record or mutate a replacement registration", async () => {
  const first = (await subscribe("qa@example.org", "home")).delivery;
  let second;
  const provider = globalThis.fetch;
  globalThis.fetch = async (...args) => {
    await unsubscribe(first.code);
    second = (await subscribe("qa@example.org", "start")).delivery;
    return provider(...args);
  };
  assert.equal(await deliverWelcome(first.path, first.code), "changed");
  assert.equal(readValue(second.path).welcome.status, "pending");
  assert.equal(readValue(second.path).unsubscribeCode, second.code);
});

test("persisted cursor covers the whole list, wraps and recovers after expiration", async () => {
  delete process.env.RESEND_API_KEY;
  for (let i = 0; i < 17; ++i) await subscribe("qa" + i + "@example.org", "home");
  assert.equal((await retryWelcomeBatch()).scanned, 15);
  assert.equal((await retryWelcomeBatch()).scanned, 2);
  assert.equal((await retryWelcomeBatch()).scanned, 15);
  change("newsletter-jobs/welcome-cursor.json", () => ({ next: "expired" }));
  assert.equal((await retryWelcomeBatch()).scanned, 15);
  assert.deepEqual(pageCursors, [undefined, "15", undefined, "expired", undefined]);
});

test("one-click accepts both RFC 8058 encodings while ordinary foreign-origin forms are rejected", async () => {
  const url = "https://www.satoshifinds.org/api/newsletter/unsubscribe";
  for (const multipart of [false, true]) {
    const data = multipart ? new FormData() : new URLSearchParams();
    data.set("List-Unsubscribe", "One-Click");
    const req = new Request(url, { method: "POST", body: data, headers: { Origin: "https://mail.example.org" } });
    assert.equal(await readForm(req.clone()), null);
    assert.equal((await readForm(req, true)).get("List-Unsubscribe"), "One-Click");
  }
});
