import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import {
  CATEGORIES, GRADERS, MAX_FILE_BYTES, MIN_SECONDS_TO_SUBMIT, checkInputFile, findMetadata, inputType,
  parsePhotoPathname, photoPathname, spamVerdict, storedPhotoMatches, stripMetadata, submissionsFolder,
  validateFields, validatePhotos, readExifSummary, cleanExifSummary,
} from "../src/lib/submit-core.mjs";
import { CONSENT_TEXT, CONSENT_VERSION } from "../src/lib/submit-consent.mjs";

const fixture = (name) => new Uint8Array(readFileSync(new URL(`./fixtures/submit/${name}`, import.meta.url)));
const has = (bytes, text) => Buffer.from(bytes).includes(Buffer.from(text));
let sharp = null;
try { sharp = (await import("sharp")).default; } catch { /* optional */ }

const valid = {
  category: "trading-card", itemName: "1999 Base Set Charizard", setOrYear: "Base Set 1999", grader: "psa", grade: "9",
  cert: "12345678", lowPop: "unsure", story: "Pulled it in 1999.", publicDisplayName: "@collector", email: "Someone@Example.com", license: "on",
};

test("category is required and limited to the listed options", () => {
  assert.deepEqual(CATEGORIES.map((c) => c.label), ["Trading card", "Sealed product", "Video game", "Toy or figure", "LEGO", "Comic", "Other"]);
  assert.equal(validateFields({ ...valid, category: "" }).errors.category, "Choose a category.");
  assert.ok(validateFields({ ...valid, category: "cars" }).errors.category);
  for (const { id } of CATEGORIES) assert.equal(validateFields({ ...valid, category: id }).ok, true, id);
});

test("grader is generic and cert stays private unless opted in", () => {
  assert.deepEqual(GRADERS.map((g) => g.label), ["Raw/ungraded", "PSA", "BGS", "CGC", "SGC", "WATA", "VGA", "AFA", "Other"]);
  const result = validateFields(valid);
  assert.equal(result.ok, true);
  assert.equal(result.data.showCertNumber, false);
  assert.equal(validateFields({ ...valid, showCertNumber: "on" }).data.showCertNumber, true);
  assert.equal(validateFields({ ...valid, cert: "", showCertNumber: "on" }).data.showCertNumber, false);
  assert.equal(validateFields({ ...valid, grader: "beckett-ish" }).ok, false);
  assert.equal(validateFields({ ...valid, grader: undefined }).data.grader, "raw");
  assert.ok(validateFields({ ...valid, cert: "<script>" }).errors.cert);
});

test("required fields, email, license and lengths are validated", () => {
  const result = validateFields({ ...valid, itemName: "  ", email: "nope", license: "" });
  assert.equal(result.ok, false);
  assert.ok(result.errors.itemName && result.errors.email && result.errors.license);
  assert.equal(validateFields(valid).data.email, "someone@example.com");
  assert.ok(validateFields({ ...valid, story: "x".repeat(4001) }).errors.story);
  assert.ok(validateFields({ ...valid, lowPop: "maybe" }).errors.lowPop);
  assert.equal(validateFields({ ...valid, itemName: "Card\u0000\u0007 name" }).data.itemName, "Card name");
});

test("photo list and file checks enforce type, size and count", () => {
  assert.equal(validatePhotos([]), "Add at least one photo.");
  assert.equal(validatePhotos([{ kind: "front", type: "image/jpeg", size: 1000 }]), null);
  assert.match(validatePhotos([{ kind: "front", type: "image/gif", size: 1000 }]), /JPEG/);
  assert.match(validatePhotos([{ kind: "front", type: "image/jpeg", size: MAX_FILE_BYTES + 1 }]), /25 MB/);
  assert.match(validatePhotos(Array.from({ length: 9 }, () => ({ kind: "back", type: "image/png", size: 1 }))), /up to 8/);
  assert.match(validatePhotos([{ kind: "selfie", type: "image/png", size: 1 }]), /label/);
  assert.equal(checkInputFile({ name: "IMG_1.HEIC", type: "", size: 10 }), null);
  assert.equal(inputType({ name: "IMG_1.HEIC", type: "" }), "image/heic");
  assert.match(checkInputFile({ name: "a.gif", type: "image/gif", size: 10 }), /isn't/);
  assert.match(checkInputFile({ name: "a.jpg", type: "image/jpeg", size: MAX_FILE_BYTES + 1 }), /over 25 MB/);
});

test("honeypot and minimum time-to-submit block bots", () => {
  const now = 1_800_000_000_000;
  assert.equal(spamVerdict({ honeypot: "http://spam", issuedAt: now - 60_000, now }), "honeypot");
  assert.equal(spamVerdict({ honeypot: "", issuedAt: now - 1000, now }), "too-fast");
  assert.equal(spamVerdict({ honeypot: "", issuedAt: now - MIN_SECONDS_TO_SUBMIT * 1000, now }), null);
  assert.equal(spamVerdict({ honeypot: "", issuedAt: now - 3 * 3600_000, now }), "expired");
  assert.equal(spamVerdict({ honeypot: "", issuedAt: Number.NaN, now }), "bad-token");
});

test("upload pathnames stay inside the submission folder and never touch the newsletter", () => {
  assert.equal(submissionsFolder("production"), "submissions");
  assert.equal(submissionsFolder("preview"), "preview/submissions");
  for (const folder of ["submissions", "preview/submissions"]) {
    assert.ok(!"subscribers/".startsWith(`${folder}/`) && !"preview/subscribers/".startsWith(`${folder}/`));
  }
  const id = "AbCdEfGhIjKlMnOpQrStUv";
  const path = photoPathname("submissions", id, 0, "front", "image/jpeg");
  assert.equal(path, `submissions/${id}/originals/00-front.jpg`);
  assert.deepEqual(parsePhotoPathname("submissions", id, path), { index: 0, kind: "front", ext: "jpg" });
  assert.equal(parsePhotoPathname("submissions", id, `submissions/${id}/../subscribers/x.json`), null);
  assert.equal(parsePhotoPathname("submissions", id, `submissions/${id}/meta.json`), null);
  assert.equal(parsePhotoPathname("submissions", id, `submissions/${id}/originals/08-front.jpg`), null);
  assert.equal(parsePhotoPathname("submissions", id, `submissions/${id}/private.json`), null);
  assert.ok(storedPhotoMatches("submissions", id, `submissions/${id}/originals/03-label-Xy12AbCd.png`));
  assert.equal(storedPhotoMatches("submissions", id, `submissions/${id}/03-label.png`), null);
  assert.equal(storedPhotoMatches("submissions", id, `subscribers/${id}/03-label.png`), null);
});

test("GPS EXIF, XMP and comments are removed from a sample JPEG without re-encoding", async () => {
  const input = fixture("gps-sample.jpg");
  assert.ok(has(input, "TestCam"), "fixture should carry camera EXIF");
  assert.ok(findMetadata(input).includes("gps"), "fixture should carry GPS");
  const { type, bytes } = stripMetadata(input);
  assert.equal(type, "image/jpeg");
  assert.deepEqual(findMetadata(bytes), []);
  for (const marker of ["TestCam", "Model X", "xmpmeta", "GPSLatitude", "41.1N"]) assert.ok(!has(bytes, marker), marker);
  // The entropy-coded image data is byte-for-byte identical (lossless).
  const sos = (b) => Buffer.from(b).subarray(Buffer.from(b).indexOf(Buffer.from([0xff, 0xda])));
  assert.ok(sos(input).equals(sos(bytes)));
  if (sharp) {
    const meta = await sharp(Buffer.from(bytes)).metadata();
    assert.equal(meta.width, 64);
    assert.equal(meta.orientation, 6, "orientation is kept so phone photos stay upright");
    const exif = meta.exif ? Buffer.from(meta.exif) : Buffer.alloc(0);
    assert.ok(!exif.includes(Buffer.from([0x88, 0x25])) || exif.length < 40, "no GPS IFD pointer");
  }
});

test("PNG text/eXIf chunks and WebP EXIF/XMP chunks are removed", async () => {
  for (const name of ["gps-sample.png", "gps-sample.webp"]) {
    const input = fixture(name);
    assert.ok(findMetadata(input).length > 0, `${name} fixture has metadata`);
    const { bytes } = stripMetadata(input);
    assert.deepEqual(findMetadata(bytes), [], name);
    assert.ok(!has(bytes, "TestCam") && !has(bytes, "GPS"), name);
    if (sharp) assert.equal((await sharp(Buffer.from(bytes)).metadata()).width, 64, `${name} still decodes`);
  }
});

test("findMetadata flags data appended after the JPEG end marker", () => {
  const { bytes } = stripMetadata(fixture("gps-sample.jpg"));
  const padded = new Uint8Array(bytes.length + 64);
  padded.set(bytes);
  assert.ok(findMetadata(padded).includes("trailing-data"));
  assert.throws(() => stripMetadata(new Uint8Array([1, 2, 3, 4])), /Unsupported/);
});

test("public display name is required and per-platform grants are separate", () => {
  assert.ok(validateFields({ ...valid, publicDisplayName: "" }).errors.publicDisplayName);
  assert.match(validateFields({ ...valid, publicDisplayName: "me@example.com" }).errors.publicDisplayName, /not an email/);
  assert.deepEqual(validateFields(valid).data.grants, { site: true, x: false, instagram: false, facebook: false });
  assert.deepEqual(validateFields({ ...valid, grantX: "on", grantFacebook: "on" }).data.grants, { site: true, x: true, instagram: false, facebook: true });
  assert.equal(validateFields({ ...valid, license: "" }).data.grants.site, false);
});

test("consent text is versioned in one place", () => {
  assert.match(CONSENT_VERSION, /^sf-submit-consent-\d{4}-\d{2}-\d{2}\.\d+$/);
  assert.match(CONSENT_TEXT.site, /non-exclusive, perpetual, worldwide, royalty-free/);
  assert.match(CONSENT_TEXT.site, /satoshifinds\.org/);
});

test("EXIF summary keeps camera details for review but never GPS values", () => {
  const summary = readExifSummary(fixture("gps-sample.jpg"));
  assert.equal(summary.make, "TestCam");
  assert.equal(summary.model, "Model X");
  assert.equal(summary.hadGps, true);
  assert.ok(!JSON.stringify(summary).includes("41"), "no coordinates");
  assert.deepEqual(cleanExifSummary({ make: "A\u0000B", lat: 41.1, hadGps: "yes" }), { make: "AB", hadGps: false });
  assert.equal(readExifSummary(stripMetadata(fixture("gps-sample.jpg")).bytes)?.make, undefined);
});
