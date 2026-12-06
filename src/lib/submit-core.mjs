// Shared, dependency-free rules for "Submit your rare collectible".
// Runs in the browser (validation + metadata stripping before upload) and on
// the server (the same validation, plus a metadata re-check of stored files).

export const MAX_FILE_BYTES = 25 * 1024 * 1024;
export const MAX_FILES = 8;
export const MIN_SECONDS_TO_SUBMIT = 5;
export const FORM_TOKEN_TTL_MS = 2 * 60 * 60 * 1000;
export { CONSENT_VERSION } from "./submit-consent.mjs";

export const CATEGORIES = [
  { id: "trading-card", label: "Trading card" },
  { id: "sealed-product", label: "Sealed product" },
  { id: "video-game", label: "Video game" },
  { id: "toy-figure", label: "Toy or figure" },
  { id: "lego", label: "LEGO" },
  { id: "comic", label: "Comic" },
  { id: "other", label: "Other" },
];
export const GRADERS = [
  { id: "raw", label: "Raw/ungraded" },
  { id: "psa", label: "PSA" },
  { id: "bgs", label: "BGS" },
  { id: "cgc", label: "CGC" },
  { id: "sgc", label: "SGC" },
  { id: "wata", label: "WATA" },
  { id: "vga", label: "VGA" },
  { id: "afa", label: "AFA" },
  { id: "other", label: "Other" },
];
export const LOW_POP = [
  { id: "yes", label: "Yes" },
  { id: "no", label: "No" },
  { id: "unsure", label: "Not sure" },
];
export const PHOTO_KINDS = [
  { id: "front", label: "Front" },
  { id: "back", label: "Back" },
  { id: "label", label: "Label or box" },
  { id: "closeup", label: "Close-ups" },
];
/** Types accepted by the browser picker. HEIC/HEIF is converted to JPEG before upload. */
export const ACCEPTED_INPUT_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
/** Types allowed in storage (after conversion). */
export const UPLOAD_TYPES = ["image/jpeg", "image/png", "image/webp"];
const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export const LIMITS = { itemName: 140, setOrYear: 120, grade: 40, cert: 40, story: 4000, publicDisplayName: 60, email: 254, filename: 200 };

const ids = (list) => new Set(list.map((item) => item.id));
const categoryIds = ids(CATEGORIES);
const graderIds = ids(GRADERS);
const lowPopIds = ids(LOW_POP);
const kindIds = ids(PHOTO_KINDS);

export function labelFor(list, id) {
  return list.find((item) => item.id === id)?.label || "";
}

export function extensionFor(type) {
  return EXT[type] || "";
}

/** Storage folder for submissions. Never overlaps the newsletter's subscribers/ prefixes. */
export function submissionsFolder(vercelEnv) {
  return vercelEnv === "preview" ? "preview/submissions" : "submissions";
}

export function isSubmissionId(value) {
  return typeof value === "string" && /^[A-Za-z0-9_-]{22}$/.test(value);
}

/** Pathname the browser asks to upload to (Blob then adds a random suffix). */
export function photoPathname(folder, id, index, kind, type) {
  return `${folder}/${id}/originals/${String(index).padStart(2, "0")}-${kind}.${extensionFor(type)}`;
}

/** Validates the requested upload pathname; returns {index, kind, ext} or null. */
export function parsePhotoPathname(folder, id, pathname) {
  if (typeof pathname !== "string" || !isSubmissionId(id)) return null;
  const prefix = `${folder}/${id}/originals/`;
  if (!pathname.startsWith(prefix)) return null;
  const match = /^(\d{2})-(front|back|label|closeup)\.(jpg|png|webp)$/.exec(pathname.slice(prefix.length));
  if (!match) return null;
  const index = Number(match[1]);
  if (index >= MAX_FILES) return null;
  return { index, kind: match[2], ext: match[3] };
}

/** A stored pathname: the requested one plus Blob's random suffix before the extension. */
export function storedPhotoMatches(folder, id, pathname) {
  if (typeof pathname !== "string" || !isSubmissionId(id)) return null;
  const prefix = `${folder}/${id}/originals/`;
  if (!pathname.startsWith(prefix)) return null;
  const match = /^(\d{2})-(front|back|label|closeup)(?:-[A-Za-z0-9]{1,40})?\.(jpg|png|webp)$/.exec(pathname.slice(prefix.length));
  if (!match || Number(match[1]) >= MAX_FILES) return null;
  return { index: Number(match[1]), kind: match[2], ext: match[3] };
}

export function normalizeEmail(value) {
  const email = String(value ?? "").trim().toLowerCase();
  if (!email || email.length > LIMITS.email || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return null;
  return email;
}

function text(value, max) {
  // Strip control characters except newlines and tabs; collapse runaway whitespace.
  const clean = String(value ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/\r\n?/g, "\n").trim();
  return { value: clean, tooLong: clean.length > max };
}

const truthy = (value) => value === true || value === "true" || value === "on" || value === "1" || value === "yes";

/**
 * Validates every text field. Returns { ok, errors, data } where errors maps
 * field name -> message and data is the cleaned submission.
 */
export function validateFields(input) {
  const errors = {};
  const data = {};
  const src = input || {};

  data.category = String(src.category ?? "");
  if (!categoryIds.has(data.category)) errors.category = "Choose a category.";

  for (const field of ["itemName", "setOrYear", "grade", "story", "publicDisplayName"]) {
    const { value, tooLong } = text(src[field], LIMITS[field]);
    data[field] = value;
    if (tooLong) errors[field] = `Keep this under ${LIMITS[field]} characters.`;
  }
  if (!data.itemName) errors.itemName = "Tell us what the item is.";
  if (!data.publicDisplayName) errors.publicDisplayName = "Add the name or handle we should credit.";
  else if (/@[^\s@]+\.[^\s@]+/.test(data.publicDisplayName)) errors.publicDisplayName = "Use a name or handle, not an email address.";

  data.grader = String(src.grader || "raw");
  if (!graderIds.has(data.grader)) errors.grader = "Choose a grader, or Raw/ungraded.";

  const cert = text(src.cert, LIMITS.cert);
  data.cert = cert.value;
  if (cert.tooLong) errors.cert = `Keep this under ${LIMITS.cert} characters.`;
  else if (data.cert && !/^[A-Za-z0-9][A-Za-z0-9 .\-/]*$/.test(data.cert)) errors.cert = "Use letters, numbers, spaces and dashes only.";
  data.showCertNumber = Boolean(data.cert) && truthy(src.showCertNumber);

  data.lowPop = String(src.lowPop || "unsure");
  if (!lowPopIds.has(data.lowPop)) errors.lowPop = "Choose yes, no or not sure.";

  const email = normalizeEmail(src.email);
  data.email = email || "";
  if (!email) errors.email = "Enter an email address we can reach you at.";

  data.license = truthy(src.license);
  if (!data.license) errors.license = "Please confirm you own the photos and accept the license.";
  data.grants = { site: data.license, x: truthy(src.grantX), instagram: truthy(src.grantInstagram), facebook: truthy(src.grantFacebook) };

  return { ok: Object.keys(errors).length === 0, errors, data };
}

/** Validates the photo list ({kind, type, size}) sent with a submission. */
export function validatePhotos(photos) {
  if (!Array.isArray(photos) || photos.length === 0) return "Add at least one photo.";
  if (photos.length > MAX_FILES) return `Add up to ${MAX_FILES} photos.`;
  for (const photo of photos) {
    if (!photo || !kindIds.has(photo.kind)) return "Each photo needs a label: front, back, label or box, or close-up.";
    if (!UPLOAD_TYPES.includes(photo.type)) return "Photos must be JPEG, PNG, WebP or HEIC.";
    if (!Number.isFinite(photo.size) || photo.size <= 0 || photo.size > MAX_FILE_BYTES) return "Each photo must be 25 MB or smaller.";
  }
  return null;
}

export function checkInputFile(file) {
  if (!file) return "Choose a photo.";
  const type = inputType(file);
  if (!ACCEPTED_INPUT_TYPES.includes(type)) return `${file.name || "This file"} isn't a JPEG, PNG, WebP or HEIC photo.`;
  if (file.size > MAX_FILE_BYTES) return `${file.name || "This photo"} is over 25 MB.`;
  if (file.size === 0) return `${file.name || "This photo"} is empty.`;
  return null;
}

/** Some browsers leave HEIC type blank; fall back to the extension. */
export function inputType(file) {
  const type = String(file?.type || "").toLowerCase();
  if (type) return type === "image/jpg" ? "image/jpeg" : type;
  const ext = String(file?.name || "").toLowerCase().split(".").pop();
  return { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", heic: "image/heic", heif: "image/heif" }[ext] || "";
}

/** Spam gate shared by the token and finalize steps. */
export function spamVerdict({ honeypot, issuedAt, now = Date.now() }) {
  if (honeypot) return "honeypot";
  if (!Number.isFinite(issuedAt) || issuedAt > now + 5000) return "bad-token";
  if (now - issuedAt > FORM_TOKEN_TTL_MS) return "expired";
  if (now - issuedAt < MIN_SECONDS_TO_SUBMIT * 1000) return "too-fast";
  return null;
}

/* ------------------------------------------------------------------ */
/* Metadata removal (lossless) and detection                           */
/* ------------------------------------------------------------------ */

export function sniffType(bytes) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes.length >= 12 && ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return "image/webp";
  return "";
}

function ascii(bytes, start, length) {
  let out = "";
  for (let i = start; i < start + length && i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
  return out;
}

function concat(parts) {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) { out.set(part, offset); offset += part.length; }
  return out;
}

/** Reads EXIF orientation (1–8) from an APP1 "Exif\0\0" payload, or 0. */
function exifOrientation(payload) {
  if (payload.length < 14 || ascii(payload, 0, 6) !== "Exif\u0000\u0000") return 0;
  const tiff = payload.subarray(6);
  const little = tiff[0] === 0x49;
  const u16 = (o) => (o + 2 <= tiff.length ? (little ? tiff[o] | (tiff[o + 1] << 8) : (tiff[o] << 8) | tiff[o + 1]) : -1);
  const u32 = (o) => (o + 4 <= tiff.length ? (little ? (tiff[o] | (tiff[o + 1] << 8) | (tiff[o + 2] << 16)) + tiff[o + 3] * 0x1000000 : tiff[o] * 0x1000000 + ((tiff[o + 1] << 16) | (tiff[o + 2] << 8) | tiff[o + 3])) : -1);
  const ifd = u32(4);
  const count = u16(ifd);
  if (ifd < 0 || count < 0) return 0;
  for (let i = 0; i < count; i++) {
    const entry = ifd + 2 + i * 12;
    if (u16(entry) === 0x0112) {
      const value = u16(entry + 8);
      return value >= 1 && value <= 8 ? value : 0;
    }
  }
  return 0;
}

/** Lists the tags in IFD0 of an EXIF payload, and whether GPS is referenced. */
function exifTags(payload) {
  if (payload.length < 14 || ascii(payload, 0, 6) !== "Exif\u0000\u0000") return { tags: [], gps: false };
  const tiff = payload.subarray(6);
  const little = tiff[0] === 0x49;
  const u16 = (o) => (o + 2 <= tiff.length ? (little ? tiff[o] | (tiff[o + 1] << 8) : (tiff[o] << 8) | tiff[o + 1]) : -1);
  const ifd = little ? tiff[4] | (tiff[5] << 8) | (tiff[6] << 16) | (tiff[7] << 24) : (tiff[4] << 24) | (tiff[5] << 16) | (tiff[6] << 8) | tiff[7];
  const count = u16(ifd);
  const tags = [];
  for (let i = 0; i < Math.max(0, count); i++) tags.push(u16(ifd + 2 + i * 12));
  return { tags, gps: tags.includes(0x8825) };
}

/** A minimal EXIF block holding only Orientation, so phone photos stay upright. */
export function orientationOnlyExif(orientation) {
  const payload = new Uint8Array([
    0x45, 0x78, 0x69, 0x66, 0x00, 0x00, // "Exif\0\0"
    0x4d, 0x4d, 0x00, 0x2a, 0x00, 0x00, 0x00, 0x08, // big-endian TIFF, IFD0 at 8
    0x00, 0x01, // one entry
    0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, 0x00, orientation, 0x00, 0x00, // Orientation SHORT
    0x00, 0x00, 0x00, 0x00, // no next IFD
  ]);
  const length = payload.length + 2;
  return concat([new Uint8Array([0xff, 0xe1, length >> 8, length & 0xff]), payload]);
}

function isOrientationOnly(payload) {
  const { tags } = exifTags(payload);
  return tags.length === 1 && tags[0] === 0x0112;
}

/** Walks JPEG segments. Calls visit(marker, start, end, payloadStart) for each header segment. Returns end of image (after EOI) or -1. */
function walkJpeg(bytes, visit) {
  if (sniffType(bytes) !== "image/jpeg") throw new Error("Not a JPEG");
  let i = 2;
  while (i < bytes.length) {
    if (bytes[i] !== 0xff) throw new Error("Corrupt JPEG marker");
    let marker = bytes[i + 1];
    while (marker === 0xff) { i++; marker = bytes[i + 1]; } // fill bytes
    if (marker === 0xd9) { visit(marker, i, i + 2, i + 2); return i + 2; }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { visit(marker, i, i + 2, i + 2); i += 2; continue; }
    if (i + 4 > bytes.length) throw new Error("Truncated JPEG");
    const length = (bytes[i + 2] << 8) | bytes[i + 3];
    if (length < 2) throw new Error("Corrupt JPEG length");
    let end = i + 2 + length;
    if (end > bytes.length) throw new Error("Truncated JPEG segment");
    if (marker === 0xda) {
      // Start of scan: entropy-coded data runs until the next real marker.
      let j = end;
      while (j < bytes.length - 1) {
        if (bytes[j] === 0xff) {
          const next = bytes[j + 1];
          if (next === 0x00 || (next >= 0xd0 && next <= 0xd7) || next === 0xff) { j += next === 0xff ? 1 : 2; continue; }
          break;
        }
        j++;
      }
      end = j;
    }
    visit(marker, i, end, i + 4);
    i = end;
  }
  return -1;
}

const KEEP_APP2 = "ICC_PROFILE\u0000";

/** Removes EXIF/XMP/IPTC/comments and any trailing data from a JPEG without re-encoding. Keeps Orientation, ICC and Adobe color info. */
export function stripJpeg(bytes) {
  const parts = [bytes.subarray(0, 2)];
  let orientation = 0;
  let wroteOrientation = false;
  const end = walkJpeg(bytes, (marker, start, stop, payloadStart) => {
    const payload = bytes.subarray(payloadStart, stop);
    if (marker === 0xe1) { // EXIF or XMP
      orientation = orientation || exifOrientation(payload);
      return;
    }
    if (marker === 0xe2 && ascii(payload, 0, KEEP_APP2.length) !== KEEP_APP2) return; // MPF/FlashPix
    if (marker >= 0xe3 && marker <= 0xed) return; // APP3–APP13 (IPTC/Photoshop in APP13)
    if (marker === 0xef || marker === 0xfe) return; // APP15, comments
    if (!wroteOrientation && orientation > 1 && marker !== 0xe0) {
      parts.push(orientationOnlyExif(orientation));
      wroteOrientation = true;
    }
    parts.push(bytes.subarray(start, stop));
  });
  if (end < 0) throw new Error("JPEG has no end marker");
  return concat(parts);
}

const PNG_DROP = new Set(["tEXt", "zTXt", "iTXt", "eXIf", "tIME"]);

export function stripPng(bytes) {
  if (sniffType(bytes) !== "image/png") throw new Error("Not a PNG");
  const parts = [bytes.subarray(0, 8)];
  let i = 8;
  while (i + 12 <= bytes.length) {
    const length = ((bytes[i] << 24) >>> 0) + (bytes[i + 1] << 16) + (bytes[i + 2] << 8) + bytes[i + 3];
    const type = ascii(bytes, i + 4, 4);
    const end = i + 12 + length;
    if (end > bytes.length) throw new Error("Truncated PNG chunk");
    if (!PNG_DROP.has(type)) parts.push(bytes.subarray(i, end));
    i = end;
    if (type === "IEND") return concat(parts);
  }
  throw new Error("PNG has no IEND chunk");
}

export function stripWebp(bytes) {
  if (sniffType(bytes) !== "image/webp") throw new Error("Not a WebP");
  const parts = [];
  let i = 12;
  while (i + 8 <= bytes.length) {
    const type = ascii(bytes, i, 4);
    const size = bytes[i + 4] | (bytes[i + 5] << 8) | (bytes[i + 6] << 16) | (bytes[i + 7] * 0x1000000);
    const end = i + 8 + size + (size & 1);
    if (i + 8 + size > bytes.length) throw new Error("Truncated WebP chunk");
    if (type !== "EXIF" && type !== "XMP ") {
      const chunk = bytes.slice(i, Math.min(end, bytes.length));
      if (type === "VP8X" && chunk.length > 8) chunk[8] &= ~(0x08 | 0x04); // clear EXIF + XMP flags
      parts.push(chunk);
    }
    i = end;
  }
  const body = concat(parts);
  const size = body.length + 4;
  const header = new Uint8Array([0x52, 0x49, 0x46, 0x46, size & 0xff, (size >> 8) & 0xff, (size >> 16) & 0xff, (size >>> 24) & 0xff, 0x57, 0x45, 0x42, 0x50]);
  return concat([header, body]);
}

/** Strips metadata losslessly by detected format. Throws when the file can't be parsed. */
export function stripMetadata(bytes) {
  const type = sniffType(bytes);
  if (type === "image/jpeg") return { type, bytes: stripJpeg(bytes) };
  if (type === "image/png") return { type, bytes: stripPng(bytes) };
  if (type === "image/webp") return { type, bytes: stripWebp(bytes) };
  throw new Error("Unsupported image format");
}

/** Returns a list of metadata problems found (empty means clean). Used server-side to re-check stored files. */
export function findMetadata(bytes) {
  const issues = new Set();
  const type = sniffType(bytes);
  if (type === "image/jpeg") {
    let end;
    try {
      end = walkJpeg(bytes, (marker, start, stop, payloadStart) => {
        const payload = bytes.subarray(payloadStart, stop);
        if (marker === 0xe1) {
          if (ascii(payload, 0, 6) === "Exif\u0000\u0000") {
            if (exifTags(payload).gps) issues.add("gps");
            if (!isOrientationOnly(payload)) issues.add("exif");
          } else issues.add("xmp");
        } else if (marker === 0xe2 && ascii(payload, 0, KEEP_APP2.length) !== KEEP_APP2) issues.add("app2");
        else if (marker === 0xed) issues.add("iptc");
        else if ((marker >= 0xe3 && marker <= 0xec) || marker === 0xef) issues.add("app-segment");
        else if (marker === 0xfe) issues.add("comment");
      });
    } catch { issues.add("unparseable"); }
    if (end !== undefined && end < 0) issues.add("unparseable");
    if (end > 0 && bytes.length - end > 16) issues.add("trailing-data");
  } else if (type === "image/png") {
    let i = 8;
    while (i + 12 <= bytes.length) {
      const length = ((bytes[i] << 24) >>> 0) + (bytes[i + 1] << 16) + (bytes[i + 2] << 8) + bytes[i + 3];
      const chunk = ascii(bytes, i + 4, 4);
      if (chunk === "eXIf") issues.add("exif");
      else if (PNG_DROP.has(chunk)) issues.add("text");
      i += 12 + length;
      if (chunk === "IEND") break;
    }
  } else if (type === "image/webp") {
    let i = 12;
    while (i + 8 <= bytes.length) {
      const chunk = ascii(bytes, i, 4);
      const size = bytes[i + 4] | (bytes[i + 5] << 8) | (bytes[i + 6] << 16) | (bytes[i + 7] * 0x1000000);
      if (chunk === "EXIF") issues.add("exif");
      if (chunk === "XMP ") issues.add("xmp");
      i += 8 + size + (size & 1);
    }
  } else issues.add("unknown-format");
  return [...issues];
}

/* ------------------------------------------------------------------ */
/* EXIF summary (read before stripping; never includes GPS values)     */
/* ------------------------------------------------------------------ */

function tiffSummary(tiff) {
  const little = tiff[0] === 0x49 && tiff[1] === 0x49;
  if (!little && !(tiff[0] === 0x4d && tiff[1] === 0x4d)) return null;
  const u16 = (o) => (o >= 0 && o + 2 <= tiff.length ? (little ? tiff[o] | (tiff[o + 1] << 8) : (tiff[o] << 8) | tiff[o + 1]) : -1);
  const u32 = (o) => (o >= 0 && o + 4 <= tiff.length ? (little ? (tiff[o] | (tiff[o + 1] << 8) | (tiff[o + 2] << 16)) + tiff[o + 3] * 0x1000000 : tiff[o] * 0x1000000 + ((tiff[o + 1] << 16) | (tiff[o + 2] << 8) | tiff[o + 3])) : -1);
  const read = (ifd) => {
    const out = new Map();
    const count = u16(ifd);
    for (let i = 0; i < Math.min(Math.max(count, 0), 500); i++) {
      const entry = ifd + 2 + i * 12;
      const tag = u16(entry); const type = u16(entry + 2); const n = u32(entry + 4);
      if (type === 2 && n > 0 && n < 256) {
        const start = n <= 4 ? entry + 8 : u32(entry + 8);
        if (start >= 0 && start + n <= tiff.length) out.set(tag, ascii(tiff, start, n).replace(/\u0000+$/, "").trim().slice(0, 120));
      } else if (type === 4 || type === 3) out.set(tag, type === 3 ? u16(entry + 8) : u32(entry + 8));
    }
    return out;
  };
  const ifd0 = read(u32(4));
  const exif = typeof ifd0.get(0x8769) === "number" ? read(ifd0.get(0x8769)) : new Map();
  const str = (v) => (typeof v === "string" && v ? v : undefined);
  return {
    make: str(ifd0.get(0x010f)), model: str(ifd0.get(0x0110)), software: str(ifd0.get(0x0131)),
    dateTime: str(ifd0.get(0x0132)), dateTimeOriginal: str(exif.get(0x9003)), hadGps: ifd0.has(0x8825),
  };
}

/** Camera make/model/software/dates and whether GPS was present. GPS coordinates are never read. */
export function readExifSummary(bytes) {
  const type = sniffType(bytes);
  try {
    if (type === "image/jpeg") {
      let found = null;
      walkJpeg(bytes, (marker, start, stop, payloadStart) => {
        const payload = bytes.subarray(payloadStart, stop);
        if (!found && marker === 0xe1 && ascii(payload, 0, 6) === "Exif\u0000\u0000") found = tiffSummary(payload.subarray(6));
      });
      return found;
    }
    if (type === "image/png" || type === "image/webp") {
      let i = type === "image/png" ? 8 : 12;
      while (i + 8 <= bytes.length) {
        const png = type === "image/png";
        const size = png ? ((bytes[i] << 24) >>> 0) + (bytes[i + 1] << 16) + (bytes[i + 2] << 8) + bytes[i + 3] : bytes[i + 4] | (bytes[i + 5] << 8) | (bytes[i + 6] << 16) | (bytes[i + 7] * 0x1000000);
        const name = png ? ascii(bytes, i + 4, 4) : ascii(bytes, i, 4);
        if (name === "eXIf" || name === "EXIF") {
          let tiff = bytes.subarray(i + 8, i + 8 + size);
          if (ascii(tiff, 0, 6) === "Exif\u0000\u0000") tiff = tiff.subarray(6);
          return tiffSummary(tiff);
        }
        i += png ? 12 + size : 8 + size + (size & 1);
      }
    }
  } catch { /* unreadable EXIF is reported as none */ }
  return null;
}

/** Cleans a client-sent EXIF summary before it is stored. */
export function cleanExifSummary(value) {
  if (!value || typeof value !== "object") return null;
  const out = {};
  for (const key of ["make", "model", "software", "dateTime", "dateTimeOriginal"]) {
    const v = value[key];
    if (typeof v === "string" && v.trim()) out[key] = v.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 120);
  }
  out.hadGps = value.hadGps === true;
  return out;
}

export function cleanFilename(value) {
  return String(value ?? "").replace(/[\u0000-\u001F\u007F/\\]/g, "").trim().slice(0, LIMITS.filename);
}
