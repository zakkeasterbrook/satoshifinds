import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, head, issueSignedToken, list, presignUrl, put } from "@vercel/blob";
import { reviewEnabled, reviewToken, storageMode, submissionsEnabled } from "./submit-config";
import { FORM_TOKEN_TTL_MS, MAX_FILE_BYTES, isSubmissionId, submissionsFolder, type ExifSummary, type PlatformGrants } from "./submit-core.mjs";

/**
 * Storage for photo submissions. Production reuses the project's existing
 * private Vercel Blob store (the one the newsletter uses) under its own
 * submissions/ prefix. Credentials follow the newsletter: BLOB_READ_WRITE_TOKEN
 * or BLOB_STORE_ID (+ Vercel OIDC), whichever the store connection provides.
 *
 * A local filesystem store (SUBMIT_LOCAL_STORE) exists only for local testing
 * and screenshots; it is ignored on Vercel.
 */

export type PhotoRecord = { pathname: string; kind: string; contentType: string; size: number };
export type SubmissionStatus = "pending" | "approved" | "rejected";

/** submissions/<id>/meta.json: the review record. Never holds contact details. */
export type SubmissionMeta = {
  schema: "sf-submission/1";
  id: string;
  status: SubmissionStatus;
  createdAt: string;
  updatedAt: string;
  consentVersion: string;
  grants: PlatformGrants;
  showCertNumber: boolean;
  publicDisplayName: string;
  category: string;
  itemName: string;
  setOrYear: string;
  grader: string;
  grade: string;
  /** Present only when showCertNumber is true. */
  certNumber?: string;
  lowPop: string;
  story: string;
  photos: PhotoRecord[];
};

/** submissions/<id>/private.json: contact and verification data. Reviewer-only. */
export type SubmissionPrivate = {
  schema: "sf-submission-private/1";
  id: string;
  createdAt: string;
  email: string;
  certNumber: string;
  photos: Array<{ pathname: string; originalFilename: string; originalType: string; convertedToJpeg: boolean; exif: ExifSummary | null }>;
  ipHash: string;
};

export const folder = submissionsFolder(process.env.VERCEL_ENV);
const rateFolder = `${folder}/_ratelimit`;
export { reviewEnabled, storageMode, submissionsEnabled };
const localRoot = !process.env.VERCEL && process.env.SUBMIT_LOCAL_STORE ? path.resolve(process.env.SUBMIT_LOCAL_STORE) : "";

function key(purpose: string) {
  return createHmac("sha256", reviewToken()).update(`satoshifinds-submit:${purpose}`).digest();
}

function sign(purpose: string, value: string) {
  return createHmac("sha256", key(purpose)).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/* ---------------- form tokens ---------------- */

export function issueFormToken(now = Date.now()) {
  const id = randomBytes(16).toString("base64url");
  const body = `${id}.${now}`;
  return { id, token: `${body}.${sign("form", body)}` };
}

export function readFormToken(token: unknown): { id: string; issuedAt: number } | null {
  if (typeof token !== "string" || token.length > 120) return null;
  const [id, issued, signature] = token.split(".");
  if (!isSubmissionId(id) || !/^\d{13}$/.test(issued || "") || !signature) return null;
  if (!safeEqual(signature, sign("form", `${id}.${issued}`))) return null;
  const issuedAt = Number(issued);
  if (Date.now() - issuedAt > FORM_TOKEN_TTL_MS) return null;
  return { id, issuedAt };
}

/* ---------------- review auth ---------------- */

export const reviewCookie = "sf_review";

export function reviewSessionValue() {
  return sign("review-session", "v1");
}

export function checkReviewToken(candidate: unknown) {
  const token = reviewToken();
  return Boolean(token) && typeof candidate === "string" && safeEqual(candidate, token);
}

export function isReviewer(request: Request) {
  if (!reviewToken()) return false;
  const header = request.headers.get("x-review-token");
  if (header) return checkReviewToken(header);
  const cookie = (request.headers.get("cookie") || "").split(/;\s*/).find((part) => part.startsWith(`${reviewCookie}=`));
  return Boolean(cookie) && safeEqual(cookie!.slice(reviewCookie.length + 1), reviewSessionValue());
}

/* ---------------- client IP + rate limiting ---------------- */

export function clientIp(request: Request) {
  return (request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
}

export function ipHash(ip: string) {
  return createHash("sha256").update(key("ip")).update(ip).digest("hex").slice(0, 32);
}

const buckets = new Map<string, { count: number; resetAt: number }>();

/** In-memory fixed window per function instance. Returns true when over the limit. */
export function overMemoryLimit(scope: string, ip: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (buckets.size > 10_000) for (const [name, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(name);
  const name = `${scope}:${ip}`;
  const bucket = buckets.get(name);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(name, { count: 1, resetAt: now + windowMs });
    return false;
  }
  bucket.count++;
  return bucket.count > limit;
}

/** Durable hourly counter in storage so the limit holds across instances. */
export async function durableCount(ip: string, increment: boolean) {
  const hour = new Date().toISOString().slice(0, 13).replace(/[-T]/g, "");
  const pathname = `${rateFolder}/${ipHash(ip)}-${hour}.json`;
  const current = (await readJson<{ count: number }>(pathname))?.count || 0;
  if (increment) await writeJson(pathname, { count: current + 1 }, true);
  return current;
}

/* ---------------- storage primitives ---------------- */

function localPath(pathname: string) {
  const resolved = path.resolve(localRoot, pathname);
  if (!resolved.startsWith(localRoot + path.sep)) throw new Error("Bad path");
  return resolved;
}

export async function readJson<T>(pathname: string): Promise<T | null> {
  if (storageMode() === "local") {
    try { return JSON.parse(await readFile(localPath(pathname), "utf8")) as T; } catch { return null; }
  }
  try {
    const stored = await get(pathname, { access: "private", useCache: false });
    if (!stored || stored.statusCode !== 200) return null;
    return (await new Response(stored.stream).json()) as T;
  } catch {
    return null;
  }
}

export async function writeJson(pathname: string, value: unknown, overwrite: boolean) {
  const body = JSON.stringify(value, null, 2);
  if (storageMode() === "local") {
    const file = localPath(pathname);
    await mkdir(path.dirname(file), { recursive: true });
    if (!overwrite) { try { await stat(file); throw new Error("exists"); } catch (error) { if ((error as Error).message === "exists") throw error; } }
    await writeFile(file, body);
    return;
  }
  await put(pathname, body, {
    access: "private", addRandomSuffix: false, allowOverwrite: overwrite,
    contentType: "application/json", cacheControlMaxAge: 60,
  });
}

export async function headFile(pathname: string): Promise<{ size: number; contentType: string } | null> {
  if (storageMode() === "local") {
    try {
      const info = await stat(localPath(pathname));
      const ext = pathname.split(".").pop();
      return { size: info.size, contentType: ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg" };
    } catch { return null; }
  }
  try {
    const info = await head(pathname);
    return { size: info.size, contentType: info.contentType };
  } catch {
    return null;
  }
}

/** Reads a whole stored file (bounded) for the server-side metadata re-check. */
export async function readFileBytes(pathname: string): Promise<Uint8Array | null> {
  if (storageMode() === "local") {
    try { return new Uint8Array(await readFile(localPath(pathname))); } catch { return null; }
  }
  const stored = await get(pathname, { access: "private", useCache: false });
  if (!stored || stored.statusCode !== 200) return null;
  const reader = stored.stream.getReader();
  const parts: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > MAX_FILE_BYTES + 1024) { await reader.cancel(); return null; }
    parts.push(value);
  }
  return new Uint8Array(Buffer.concat(parts));
}

export async function streamFile(pathname: string): Promise<{ body: ReadableStream<Uint8Array> | Uint8Array; contentType: string } | null> {
  if (storageMode() === "local") {
    const bytes = await readFileBytes(pathname);
    const info = await headFile(pathname);
    return bytes && info ? { body: bytes, contentType: info.contentType } : null;
  }
  const stored = await get(pathname, { access: "private", useCache: false });
  if (!stored || stored.statusCode !== 200) return null;
  return { body: stored.stream, contentType: stored.blob.contentType || "application/octet-stream" };
}

export async function deleteFiles(pathnames: string[]) {
  if (!pathnames.length) return;
  if (storageMode() === "local") {
    await Promise.all(pathnames.map((p) => rm(localPath(p), { force: true })));
    return;
  }
  await del(pathnames);
}

/** Lists submission meta.json pathnames, newest first. Only ever lists under the submissions folder. */
export async function listSubmissionMeta(): Promise<string[]> {
  const out: string[] = [];
  if (storageMode() === "local") {
    try {
      for (const id of await readdir(localPath(folder))) {
        if (isSubmissionId(id)) {
          try { await stat(localPath(`${folder}/${id}/meta.json`)); out.push(`${folder}/${id}/meta.json`); } catch { /* incomplete */ }
        }
      }
    } catch { /* empty */ }
    return out;
  }
  let cursor: string | undefined;
  for (let page = 0; page < 20; page++) {
    const result = await list({ prefix: `${folder}/`, cursor, limit: 1000 });
    for (const blob of result.blobs) {
      const parts = blob.pathname.slice(folder.length + 1).split("/");
      if (parts.length === 2 && isSubmissionId(parts[0]) && parts[1] === "meta.json") out.push(blob.pathname);
    }
    if (!result.hasMore || !result.cursor) break;
    cursor = result.cursor;
  }
  return out;
}

/* ---------------- presigned uploads ---------------- */

/**
 * Issues a presigned PUT for one exact pathname in the private store. Works
 * with either BLOB_READ_WRITE_TOKEN or BLOB_STORE_ID + OIDC, so no extra
 * credential is needed. Returns the payload @vercel/blob/client uploadPresigned()
 * expects from its handleUploadUrl.
 */
export async function presignPhotoUpload(pathname: string, contentType: string) {
  const validUntil = Date.now() + 15 * 60 * 1000;
  const signed = await issueSignedToken({
    pathname, operations: ["put"], validUntil, allowedContentTypes: [contentType], maximumSizeInBytes: MAX_FILE_BYTES,
  });
  const { presignedUrl } = await presignUrl(signed, {
    operation: "put", access: "private", pathname, validUntil,
    allowedContentTypes: [contentType], maximumSizeInBytes: MAX_FILE_BYTES,
    addRandomSuffix: true, allowOverwrite: false, cacheControlMaxAge: 60,
  });
  const url = new URL(presignedUrl);
  const params: Record<string, string> = {};
  for (const [name, value] of url.searchParams) {
    if (name !== "pathname" && name !== "vercel-blob-delegation" && name !== "vercel-blob-signature") params[name] = value;
  }
  return {
    delegationToken: url.searchParams.get("vercel-blob-delegation") || "",
    signature: url.searchParams.get("vercel-blob-signature") || "",
    params,
  };
}

export async function writeLocalUpload(pathname: string, bytes: Uint8Array) {
  const file = localPath(pathname);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, bytes);
}
