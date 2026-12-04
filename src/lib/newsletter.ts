import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { BlobNotFoundError, del, get, head, put } from "@vercel/blob";

const folder = process.env.VERCEL_ENV === "preview" ? "preview/subscribers" : "subscribers";
export const subscriptionMessage = "Thanks for signing up for Satoshi Finds updates.";
export const temporaryError = "We couldn't save your request. Please try again in a moment.";

export function normalizeEmail(value: string) {
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return null;
  return email;
}

export async function subscribe(email: string, topic: string) {
  const id = createHash("sha256").update(email).digest("hex");
  const key = randomBytes(32).toString("hex");
  const path = `${folder}/${id}.json`;
  const record = {
    email, topic, signedUpAt: new Date().toISOString(), consent: "Satoshi Finds email updates, v1",
    unsubscribeCode: `${id}.${key}`,
  };

  try {
    await put(path, JSON.stringify(record), {
      access: "private", addRandomSuffix: false, allowOverwrite: false,
      contentType: "application/json", cacheControlMaxAge: 0,
    });
  } catch (error) {
    // A retry must preserve both the original opt-in time and the private removal link.
    // Return the same response shape for existing and new addresses.
    try { await head(path); } catch { throw error; }
  }
  return `/api/newsletter/unsubscribe?code=${id}.${key}`;
}

export function validRemovalCode(code: string) {
  return /^[a-f0-9]{64}\.[a-f0-9]{64}$/.test(code);
}

export async function unsubscribe(code: string) {
  if (!validRemovalCode(code)) return false;
  const path = `${folder}/${code.split(".")[0]}.json`;
  try {
    const stored = await get(path, { access: "private", useCache: false });
    if (!stored || stored.statusCode !== 200) return false;
    const record = await new Response(stored.stream).json();
    if (typeof record.unsubscribeCode !== "string" || !validRemovalCode(record.unsubscribeCode)) return false;
    if (timingSafeEqual(Buffer.from(code), Buffer.from(record.unsubscribeCode))) {
      await del(path, { ifMatch: stored.blob.etag });
      return true;
    }
  } catch (error) {
    if (!(error instanceof BlobNotFoundError)) throw error;
  }
  return false;
}

// Ordinary browser forms and the inline signup both send small URL-encoded payloads.
export async function readForm(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return null;
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) return null;
  if (Number(request.headers.get("content-length")) > 4096 || !request.body) return null;
  const reader = request.body.getReader();
  const parts: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > 4096) { await reader.cancel(); return null; }
    parts.push(value);
  }
  return new URLSearchParams(Buffer.concat(parts).toString("utf8"));
}

export function privatePage(title: string, content: string, status = 200) {
  // Callers supply static markup, with private codes validated before interpolation.
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title} | Satoshi Finds</title><style>html{color-scheme:light}body{max-width:38rem;margin:12vh auto;padding:1.25rem;color:#1c2520;background:#f8f7f2;font:1.1rem/1.6 system-ui}h1{line-height:1.15}a{color:#185133}button{font:inherit;padding:.6rem 1rem;cursor:pointer}</style></head><body><main><p>Satoshi Finds</p><h1>${title}</h1>${content}<p><a href="/">Back to Satoshi Finds</a></p></main></body></html>`, {
    status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex, nofollow" },
  });
}
