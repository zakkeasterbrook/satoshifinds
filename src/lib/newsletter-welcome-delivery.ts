import { createHash } from "node:crypto";
import { BlobNotFoundError, BlobPreconditionFailedError, get, list, put } from "@vercel/blob";
import { buildWelcomeEmail } from "./welcome-email.mjs";

const origin = "https://www.satoshifinds.org";
const retryInterval = 15 * 60_000;
// Resend retains idempotency keys for 24 hours. Leave room for network/clock skew.
const safeRetryWindow = 23 * 60 * 60_000;
const cursorPath = "newsletter-jobs/welcome-cursor.json";
const batchSize = 15;
// Resend messages and unrecognized error names can include recipient or request data.
const providerErrors = new Set([
  "validation_error", "missing_api_key", "restricted_api_key", "suspended_api_key",
  "invalid_permission", "missing_required_field", "invalid_idempotency_key",
  "concurrent_idempotent_requests", "invalid_idempotent_request", "rate_limit_exceeded",
  "daily_quota_exceeded", "monthly_quota_exceeded", "application_error", "internal_server_error",
]);

type Welcome =
  | { status: "pending"; firstAttemptAt?: number; retryAfter?: number; requestBody?: string }
  | { status: "accepted"; providerId: string; acceptedAt: string }
  | { status: "review"; reason: "retry-window-expired" | "payload-mismatch" };
type Subscriber = {
  email: string;
  signedUpAt: string;
  unsubscribeCode: string;
  welcome?: Welcome;
};

function canSend() {
  return process.env.VERCEL_ENV === "production" && Boolean(process.env.RESEND_API_KEY?.trim());
}

async function readJson<T>(path: string) {
  try {
    // Read the uncompressed representation so the ETag matches the conditional Blob writes.
    const blob = await get(path, { access: "private", useCache: false, headers: { "Accept-Encoding": "identity" } });
    if (blob?.statusCode !== 200) return null;
    const value = await new Response(blob.stream).json() as T;
    return { value, etag: blob.blob.etag };
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
}

function writeJson(path: string, value: unknown, etag?: string) {
  return put(path, JSON.stringify(value), {
    access: "private", contentType: "application/json", cacheControlMaxAge: 0,
    addRandomSuffix: false, ...(etag ? { ifMatch: etag } : { allowOverwrite: false }),
  });
}

function renderRequest(subscriber: Subscriber) {
  const unsubscribeUrl = origin + "/api/newsletter/unsubscribe?code=" + subscriber.unsubscribeCode;
  const { subject, html, text } = buildWelcomeEmail({ unsubscribeUrl, now: new Date(subscriber.signedUpAt) });
  const address = process.env.NEWSLETTER_FROM_EMAIL?.trim() || "welcome@satoshifinds.org";
  return JSON.stringify({
    from: "Satoshi from Satoshi Finds <" + address + ">",
    reply_to: "Satoshi@satoshifinds.org",
    to: [subscriber.email], subject, html, text,
    headers: { "List-Unsubscribe": "<" + unsubscribeUrl + ">", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  });
}

export async function deliverWelcome(path: string, expectedCode?: string) {
  let stage = "read-subscriber";
  try {
    const current = await readJson<Subscriber>(path);
    if (!current || (expectedCode && current.value.unsubscribeCode !== expectedCode)) return "removed";
    const subscriber = current.value;
    const welcome = subscriber.welcome;
    if (!welcome) return "legacy";
    if (welcome.status !== "pending") return welcome.status;
    if (!canSend()) return "awaitingSender";

    const now = Date.now();
    if (welcome.firstAttemptAt !== undefined && now - welcome.firstAttemptAt >= safeRetryWindow) {
      stage = "record-expired-attempt";
      await writeJson(path, { ...subscriber, welcome: { status: "review", reason: "retry-window-expired" } }, current.etag);
      return "review";
    }
    if (welcome.retryAfter && now < welcome.retryAfter) return "deferred";

    // Freeze the exact body including sender and unsubscribe URL across deployments and retries.
    stage = "render-email";
    const requestBody = welcome.requestBody || renderRequest(subscriber);
    const attempt: Welcome = {
      status: "pending", firstAttemptAt: welcome.firstAttemptAt ?? now,
      retryAfter: now + retryInterval, requestBody,
    };
    stage = "claim-attempt";
    const claimed = await writeJson(path, { ...subscriber, welcome: attempt }, current.etag);
    stage = "verify-claim";
    const live = await readJson<Subscriber>(path);
    if (!live || live.etag !== claimed.etag) {
      console.warn("Newsletter welcome", { stage, reason: live ? "record-changed" : "record-removed" });
      return "changed";
    }

    const key = createHash("sha256").update(subscriber.unsubscribeCode).digest("hex");
    stage = "send-to-resend";
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(6000),
      headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json", "Idempotency-Key": "sf-welcome/" + key },
      body: requestBody,
    });
    const result = await response.json().catch(() => ({}));
    if (response.ok && typeof result?.id === "string" && result.id) {
      const accepted: Welcome = { status: "accepted", providerId: result.id, acceptedAt: new Date().toISOString() };
      stage = "record-acceptance";
      await writeJson(path, { ...subscriber, welcome: accepted }, claimed.etag);
      return "accepted";
    }
    const reason = response.ok ? "missing-provider-id" : providerErrors.has(result?.name) ? result.name : "unrecognized-provider-error";
    console.warn("Newsletter welcome", { stage, httpStatus: response.status, reason });
    stage = "record-rejection";
    if (response.status === 409 && result?.name === "invalid_idempotent_request") {
      await writeJson(path, { ...subscriber, welcome: { status: "review", reason: "payload-mismatch" } }, claimed.etag);
      return "review";
    }
    // A rejected authorization or unverified domain never accepted this request. If this is
    // the first attempt, allow configuration to be corrected before freezing the next send.
    if (welcome.firstAttemptAt === undefined && (response.status === 401 || response.status === 403)) {
      await writeJson(path, { ...subscriber, welcome: { status: "pending", retryAfter: now + retryInterval } }, claimed.etag);
    }
    return "deferred";
  } catch (error) {
    if (error instanceof BlobNotFoundError || error instanceof BlobPreconditionFailedError) {
      console.warn("Newsletter welcome", { stage, reason: error instanceof BlobNotFoundError ? "record-removed" : "record-changed" });
      return "changed";
    }
    const timeout = error instanceof Error && error.name === "TimeoutError";
    console.warn("Newsletter welcome", { stage, reason: timeout ? "timeout" : "request-failed" });
    // The original record is durable. The scheduled pass retries and keeps recipient data out of logs.
    return "deferred";
  }
}

export async function retryWelcomeBatch() {
  const cursor = await readJson<{ next?: string }>(cursorPath);
  const pageOptions = { prefix: "subscribers/", limit: batchSize };
  let page;
  try {
    page = await list({ ...pageOptions, cursor: cursor?.value.next });
  } catch (error) {
    if (!cursor?.value.next) throw error;
    // If a stored cursor has expired, re-enter the listing at the beginning.
    page = await list(pageOptions);
  }
  const counts: Record<string, number> = {};
  for (const blob of page.blobs) {
    if (!/^subscribers\/[a-f0-9]{64}\.json$/.test(blob.pathname)) continue;
    const status = await deliverWelcome(blob.pathname);
    counts[status] = (counts[status] || 0) + 1;
  }
  // CAS keeps overlapping cron invocations from setting the sweep back to an older page.
  const next = page.hasMore ? page.cursor : undefined;
  if (cursor || next) {
    try {
      await writeJson(cursorPath, { next }, cursor?.etag);
    } catch (error) {
      if (cursor && !(error instanceof BlobPreconditionFailedError)) throw error;
      if (!cursor && !await readJson(cursorPath)) throw error;
    }
  }
  return { senderConfigured: canSend(), scanned: page.blobs.length, morePages: Boolean(next), counts };
}
