import {
  CONSENT_VERSION, MAX_FILES, cleanExifSummary, cleanFilename, inputType, ACCEPTED_INPUT_TYPES, MAX_FILE_BYTES, UPLOAD_TYPES, extensionFor, findMetadata, parsePhotoPathname,
  sniffType, spamVerdict, storedPhotoMatches, validateFields,
} from "../../../lib/submit-core.mjs";
import {
  type PhotoRecord, type SubmissionMeta, type SubmissionPrivate, checkReviewToken, ipHash, clientIp, deleteFiles, durableCount, folder, headFile,
  isReviewer, issueFormToken, listSubmissionMeta, overMemoryLimit, presignPhotoUpload, readFileBytes, readFormToken,
  readJson, reviewCookie, reviewEnabled, reviewSessionValue, storageMode, streamFile, submissionsEnabled, writeJson,
  writeLocalUpload,
} from "../../../lib/submit-server";

// One function serves the whole feature (form token, upload presign, finalize,
// and the private review queue) to stay inside the Hobby function budget.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const HOUR = 3600_000;
const SUBMISSIONS_PER_HOUR = 5;
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" };
const json = (body: unknown, status = 200, extra: Record<string, string> = {}) => Response.json(body, { status, headers: { ...headers, ...extra } });
const closed = () => json({ message: "Submissions open soon." }, 503);

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}

async function readBody(request: Request, max = 64 * 1024): Promise<Record<string, unknown> | null> {
  if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) return null;
  const text = await request.text();
  if (text.length > max) return null;
  try {
    const value = JSON.parse(text);
    return value && typeof value === "object" && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

function idFromPath(pathname: string) {
  const id = pathname.slice(folder.length + 1).split("/")[0] || "";
  return storedPhotoMatches(folder, id, pathname) ? id : null;
}

/** Shared checks for one requested upload. Returns an error message or the parsed upload. */
async function checkUpload(request: Request, pathname: unknown, clientPayload: unknown) {
  let payload: Record<string, unknown> = {};
  try { payload = typeof clientPayload === "string" ? JSON.parse(clientPayload) : {}; } catch { return { error: "Bad request", status: 400 }; }
  const form = readFormToken(payload.token);
  if (!form) return { error: "This form expired. Reload the page and try again.", status: 400 };
  const verdict = spamVerdict({ honeypot: payload.website, issuedAt: form.issuedAt });
  if (verdict) return { error: verdict === "too-fast" ? "Please take a moment to fill in the form." : "Please reload the page and try again.", status: 400 };
  const parsed = parsePhotoPathname(folder, form.id, pathname);
  const type = String(payload.type || "");
  const size = Number(payload.size);
  if (!parsed || !UPLOAD_TYPES.includes(type) || extensionFor(type) !== parsed.ext) return { error: "Photos must be JPEG, PNG, WebP or HEIC.", status: 400 };
  if (!Number.isFinite(size) || size <= 0 || size > MAX_FILE_BYTES) return { error: "Each photo must be 25 MB or smaller.", status: 400 };
  const ip = clientIp(request);
  if (overMemoryLimit("upload-id", form.id, MAX_FILES + 4, 2 * HOUR) || overMemoryLimit("upload-ip", ip, SUBMISSIONS_PER_HOUR * (MAX_FILES + 2), HOUR)) {
    return { error: "Too many uploads. Please try again in an hour.", status: 429 };
  }
  if (await durableCount(ip, false) >= SUBMISSIONS_PER_HOUR) return { error: "Too many submissions. Please try again in an hour.", status: 429 };
  return { form, type, pathname: pathname as string };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const op = url.searchParams.get("op");

  if (op === "start") {
    if (!submissionsEnabled()) return closed();
    if (overMemoryLimit("start", clientIp(request), 30, HOUR)) return json({ message: "Too many attempts. Please try again later." }, 429);
    const { id, token } = issueFormToken();
    return json({ id, token, folder, mode: storageMode() });
  }

  if (!reviewEnabled()) return json({ message: "Review is locked." }, 503);
  if (!isReviewer(request)) return json({ message: "Enter the review token." }, 401);

  if (op === "list") {
    const metas = await Promise.all((await listSubmissionMeta()).map(async (p) => {
      const meta = await readJson<SubmissionMeta>(p);
      if (!meta) return null;
      const contact = await readJson<SubmissionPrivate>(p.replace(/meta\.json$/, "private.json"));
      return { ...meta, private: contact };
    }));
    const submissions = metas.filter((m): m is NonNullable<typeof m> => Boolean(m)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return json({ submissions });
  }

  if (op === "file") {
    const pathname = url.searchParams.get("path") || "";
    if (!idFromPath(pathname)) return json({ message: "Not found" }, 404);
    const file = await streamFile(pathname);
    if (!file) return json({ message: "Not found" }, 404);
    return new Response(file.body as BodyInit, { headers: { ...headers, "Content-Type": file.contentType, "Cache-Control": "private, max-age=300", "Content-Security-Policy": "default-src 'none'; img-src 'self'; sandbox" } });
  }

  return json({ message: "Unknown request" }, 400);
}

export async function PUT(request: Request) {
  // Local-only upload target used when testing without Blob credentials.
  if (storageMode() !== "local" || !submissionsEnabled()) return json({ message: "Not available" }, 404);
  const url = new URL(request.url);
  const checked = await checkUpload(request, url.searchParams.get("pathname"), request.headers.get("x-client-payload"));
  if ("error" in checked) return json({ message: checked.error }, checked.status);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX_FILE_BYTES) return json({ message: "Too large" }, 413);
  const stored = checked.pathname.replace(/\.(\w+)$/, `-${Math.random().toString(36).slice(2, 10)}.$1`);
  await writeLocalUpload(stored, bytes);
  return json({ pathname: stored, contentType: checked.type, url: "" });
}

export async function POST(request: Request) {
  const op = new URL(request.url).searchParams.get("op");
  if (!sameOrigin(request)) return json({ message: "Forbidden" }, 403);

  if (op === "upload") {
    if (!submissionsEnabled()) return closed();
    const body = await readBody(request);
    const payload = (body?.payload || {}) as Record<string, unknown>;
    if (body?.type !== "blob.generate-presigned-url" || payload.multipart) return json({ message: "Bad request" }, 400);
    const checked = await checkUpload(request, payload.pathname, payload.clientPayload);
    if ("error" in checked) return json({ message: checked.error }, checked.status);
    try {
      const presignedUrlPayload = await presignPhotoUpload(checked.pathname, checked.type);
      return json({ type: "blob.generate-presigned-url", presignedUrlPayload });
    } catch {
      return json({ message: "Uploads are unavailable right now. Please try again later." }, 503);
    }
  }

  if (op === "finalize") {
    if (!submissionsEnabled()) return closed();
    const body = await readBody(request);
    if (!body) return json({ message: "Bad request" }, 400);
    const form = readFormToken(body.token);
    if (!form) return json({ message: "This form expired. Reload the page and try again." }, 400);
    const verdict = spamVerdict({ honeypot: body.website, issuedAt: form.issuedAt });
    if (verdict === "honeypot") return json({ ok: true }); // Look successful; store nothing.
    if (verdict) return json({ message: verdict === "too-fast" ? "Please take a moment to fill in the form." : "Reload the page and try again." }, 400);

    const { ok, errors, data } = validateFields((body.fields || {}) as Record<string, unknown>);
    if (!ok) return json({ message: "Please fix the highlighted fields.", errors }, 400);

    const photosIn = Array.isArray(body.photos) ? body.photos as Array<Record<string, unknown>> : [];
    if (photosIn.length === 0 || photosIn.length > MAX_FILES) return json({ message: "Add between one and eight photos." }, 400);
    const seen = new Set<string>();
    for (const photo of photosIn) {
      const match = storedPhotoMatches(folder, form.id, photo.pathname);
      if (!match || match.kind !== photo.kind || seen.has(String(photo.pathname))) return json({ message: "A photo didn't upload correctly. Please try again." }, 400);
      seen.add(String(photo.pathname));
    }

    const ip = clientIp(request);
    if (overMemoryLimit("finalize", ip, SUBMISSIONS_PER_HOUR, HOUR) || await durableCount(ip, false) >= SUBMISSIONS_PER_HOUR) {
      return json({ message: "Too many submissions. Please try again in an hour." }, 429);
    }
    const metaPath = `${folder}/${form.id}/meta.json`;
    if (await readJson(metaPath)) return json({ message: "This submission was already received." }, 409);

    // Verify every stored file: size, type, real format, and no leftover metadata.
    const photos: PhotoRecord[] = [];
    const privatePhotos: SubmissionPrivate["photos"] = [];
    const paths = [...seen];
    for (const photo of photosIn) {
      const pathname = String(photo.pathname);
      const info = await headFile(pathname);
      const bytes = info && info.size <= MAX_FILE_BYTES && UPLOAD_TYPES.includes(info.contentType) ? await readFileBytes(pathname) : null;
      const problems = bytes ? findMetadata(bytes) : ["missing"];
      if (!info || !bytes || sniffType(bytes) !== info.contentType || problems.length) {
        await deleteFiles(paths).catch(() => undefined);
        return json({ message: "We couldn't verify one of the photos (it may still carry location or camera data). Please try again in a current browser." }, 400);
      }
      photos.push({ pathname, kind: String(photo.kind), contentType: info.contentType, size: info.size });
      const originalType = inputType({ name: cleanFilename(photo.originalFilename), type: String(photo.originalType || "") });
      privatePhotos.push({
        pathname, originalFilename: cleanFilename(photo.originalFilename),
        originalType: ACCEPTED_INPUT_TYPES.includes(originalType) ? originalType : "",
        convertedToJpeg: photo.convertedToJpeg === true, exif: cleanExifSummary(photo.exif),
      });
    }

    const now = new Date().toISOString();
    const meta: SubmissionMeta = {
      schema: "sf-submission/1", id: form.id, status: "pending", createdAt: now, updatedAt: now,
      consentVersion: CONSENT_VERSION, grants: data.grants, showCertNumber: data.showCertNumber,
      publicDisplayName: data.publicDisplayName, category: data.category, itemName: data.itemName,
      setOrYear: data.setOrYear, grader: data.grader, grade: data.grade,
      ...(data.showCertNumber ? { certNumber: data.cert } : {}),
      lowPop: data.lowPop, story: data.story, photos,
    };
    const contact: SubmissionPrivate = {
      schema: "sf-submission-private/1", id: form.id, createdAt: now, email: data.email, certNumber: data.cert,
      photos: privatePhotos, ipHash: ipHash(ip),
    };
    try {
      // private.json first, so a meta.json (what the queue lists) always has its contact record.
      await writeJson(`${folder}/${form.id}/private.json`, contact, false);
      await writeJson(metaPath, meta, false);
    } catch {
      return json({ message: "This submission was already received." }, 409);
    }
    await durableCount(ip, true).catch(() => undefined);
    return json({ ok: true });
  }

  if (op === "login") {
    if (!reviewEnabled()) return json({ message: "Review is locked." }, 503);
    const body = await readBody(request, 1024);
    if (overMemoryLimit("login", clientIp(request), 10, HOUR) || !checkReviewToken(body?.token)) return json({ message: "That token didn't match." }, 401);
    const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
    return json({ ok: true }, 200, { "Set-Cookie": `${reviewCookie}=${reviewSessionValue()}; Path=/api/submit; HttpOnly; SameSite=Strict; Max-Age=28800${secure}` });
  }

  if (op === "logout") {
    return json({ ok: true }, 200, { "Set-Cookie": `${reviewCookie}=; Path=/api/submit; HttpOnly; SameSite=Strict; Max-Age=0` });
  }

  if (op === "status") {
    if (!reviewEnabled()) return json({ message: "Review is locked." }, 503);
    if (!isReviewer(request)) return json({ message: "Enter the review token." }, 401);
    const body = await readBody(request, 1024);
    const status = body?.status;
    const id = String(body?.id || "");
    if (!/^[A-Za-z0-9_-]{22}$/.test(id) || (status !== "approved" && status !== "rejected" && status !== "pending")) return json({ message: "Bad request" }, 400);
    const metaPath = `${folder}/${id}/meta.json`;
    const meta = await readJson<SubmissionMeta>(metaPath);
    if (!meta) return json({ message: "Not found" }, 404);
    const updated = { ...meta, status, updatedAt: new Date().toISOString() };
    await writeJson(metaPath, updated, true);
    return json({ submission: updated });
  }

  return json({ message: "Unknown request" }, 400);
}
