#!/usr/bin/env node
// Build gate: public/ and content/ media must not carry personal author/creator/artist
// metadata, GPS coordinates, or the owner's real name in metadata packets.
// Failures say "real name found" and never print the matched name string.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ROOT = process.cwd();
const SCAN_DIRS = ["public", "content"];
const MEDIA_EXT = new Set([
  ".jpg", ".jpeg", ".png", ".webp", ".gif", ".tif", ".tiff",
  ".mp4", ".m4v", ".mov", ".webm",
  ".pdf",
]);
const SKIP_DIRS = new Set([".git", "node_modules", ".next", "dist", "build", "out", "coverage", "target"]);

// Substrings that must never appear in metadata. Kept only in this script.
const NAME_RE = /zakk|easterbrook/i;

const AUTHOR_XML_RE = /<(?:dc:creator|pdf:Author|photoshop:AuthorsPosition|tiff:Artist|Iptc4xmpCore:CreatorContactInfo)[^>]*>([^<]*)</gi;
const AUTHOR_FIELD_RE = /\b(artist|author|authors|xpauthor|ownername|by-line|byline|dc:creator|pdf:author)\b/i;

// Brand values that may remain on PDFs we produced ourselves.
// Brand bylines we stamp on our own PDFs. Includes the archived One Piece book
// Author "satoshi | @satoshifinds" (byte-identical download; do not rewrite).
const ALLOWED_AUTHOR = /^(Satoshi|Satoshi Finds(?:\s*·\s*@satoshifinds)?|satoshi\s*\|\s*@satoshifinds)$/i;

const GPS_EXIF_TAGS = new Set([
  0x0001, 0x0002, 0x0003, 0x0004, 0x0005, 0x0006, 0x0011, 0x0013, 0x0014, 0x0016, 0x0017, 0x001d, 0x001e,
]);
const EXIF_ARTIST = 0x013b;
const EXIF_XP_AUTHOR = 0x9c9d;
const EXIF_GPS_IFD = 0x8825;

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name.startsWith(".") && ent.name !== ".") continue;
    if (ent.isDirectory()) {
      if (SKIP_DIRS.has(ent.name)) continue;
      walk(path.join(dir, ent.name), out);
    } else if (ent.isFile() && MEDIA_EXT.has(path.extname(ent.name).toLowerCase())) {
      out.push(path.join(dir, ent.name));
    }
  }
  return out;
}

function rel(abs) {
  return path.relative(ROOT, abs).split(path.sep).join("/");
}

function redactedMessage(kind, file, detail) {
  return `${file}: ${kind}${detail ? ` (${detail})` : ""}`;
}

function nameIn(value) {
  return typeof value === "string" && NAME_RE.test(value);
}

function decodeUtf16le(buf) {
  try {
    let s = buf.toString("utf16le");
    s = s.replace(/\u0000+$/g, "");
    return s;
  } catch {
    return "";
  }
}

function inspectXmp(text, hits) {
  if (!text) return;
  if (nameIn(text)) hits.push({ kind: "real name found", detail: "XMP/XML metadata" });
  const gpsLike = /<(?:exif:GPS(?:Latitude|Longitude|Altitude|DestLatitude|DestLongitude)|tiff:GPS)/i.test(text)
    || /\bgps:(?:latitude|longitude|altitude)\b/i.test(text);
  if (gpsLike) hits.push({ kind: "GPS tags", detail: "XMP GPS" });
  let m;
  const re = /<(?:dc:creator|pdf:Author|tiff:Artist|photoshop:CaptionWriter)\b[^>]*>([\s\S]*?)<\//gi;
  while ((m = re.exec(text))) {
    const val = m[1].replace(/<[^>]+>/g, "").trim();
    if (!val) continue;
    if (nameIn(val)) hits.push({ kind: "real name found", detail: "XMP author/creator field" });
    else if (!ALLOWED_AUTHOR.test(val)) hits.push({ kind: "author/creator/artist metadata", detail: "XMP author/creator field" });
  }
}

function parseTiffIfds(buf, offset, tiffStart, little, hits, depth = 0) {
  if (depth > 6) return;
  if (offset + 2 > buf.length) return;
  const u16 = (o) => (little ? buf.readUInt16LE(o) : buf.readUInt16BE(o));
  const u32 = (o) => (little ? buf.readUInt32LE(o) : buf.readUInt32BE(o));
  const n = u16(offset);
  if (n > 2000) return;
  let gpsOffset = 0;
  for (let i = 0; i < n; i++) {
    const p = offset + 2 + i * 12;
    if (p + 12 > buf.length) break;
    const tag = u16(p);
    const type = u16(p + 2);
    const count = u32(p + 4);
    const valOff = p + 8;
    const typeSize = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1 }[type] || 1;
    const size = typeSize * count;
    let dataOff = valOff;
    if (size > 4) {
      const relOff = u32(valOff);
      dataOff = tiffStart + relOff;
    }
    if (tag === EXIF_GPS_IFD && type === 4 && count === 1) {
      gpsOffset = tiffStart + u32(valOff);
    }
    if (tag === EXIF_ARTIST || tag === EXIF_XP_AUTHOR) {
      if (dataOff >= 0 && dataOff + size <= buf.length) {
        const slice = buf.subarray(dataOff, dataOff + size);
        const text = tag === EXIF_XP_AUTHOR ? decodeUtf16le(slice) : slice.toString("utf8").replace(/\u0000+$/g, "");
        if (nameIn(text)) hits.push({ kind: "real name found", detail: tag === EXIF_ARTIST ? "EXIF Artist" : "EXIF XPAuthor" });
        else if (text.trim() && !ALLOWED_AUTHOR.test(text.trim())) {
          hits.push({ kind: "author/creator/artist metadata", detail: tag === EXIF_ARTIST ? "EXIF Artist" : "EXIF XPAuthor" });
        }
      } else {
        hits.push({ kind: "author/creator/artist metadata", detail: "EXIF artist/author tag" });
      }
    }
  }
  if (gpsOffset && gpsOffset + 2 < buf.length) {
    const gn = u16(gpsOffset);
    let hasCoord = false;
    const coordTags = [];
    for (let i = 0; i < gn && i < 200; i++) {
      const p = gpsOffset + 2 + i * 12;
      if (p + 2 > buf.length) break;
      const tag = u16(p);
      if (GPS_EXIF_TAGS.has(tag)) {
        hasCoord = true;
        coordTags.push("0x" + tag.toString(16));
      }
    }
    if (hasCoord) hits.push({ kind: "GPS tags", detail: "EXIF GPS IFD" });
  }
}

function inspectJpeg(buf, hits) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return;
  let i = 2;
  while (i + 4 < buf.length) {
    if (buf[i] !== 0xff) break;
    const marker = buf[i + 1];
    if (marker === 0xda) break; // SOS
    const len = buf.readUInt16BE(i + 2);
    const start = i + 4;
    const end = start + len - 2;
    if (end > buf.length) break;
    const seg = buf.subarray(start, end);
    if (marker === 0xe1) {
      if (seg.length > 6 && seg.subarray(0, 4).toString("ascii") === "Exif" && seg[4] === 0 && seg[5] === 0) {
        const tiff = seg.subarray(6);
        if (tiff.length > 8) {
          const little = tiff.toString("ascii", 0, 2) === "II";
          const tiffStart = start + 6;
          const firstIfd = (little ? tiff.readUInt32LE(4) : tiff.readUInt32BE(4));
          parseTiffIfds(buf, tiffStart + firstIfd, tiffStart, little, hits);
        }
      } else {
        const asText = seg.toString("utf8", 0, Math.min(seg.length, 20));
        if (asText.startsWith("http://ns.adobe.com/xap") || asText.includes("xmp")) {
          inspectXmp(seg.toString("utf8"), hits);
        }
      }
    }
    if (marker === 0xe1 || marker === 0xe2 || (marker >= 0xe0 && marker <= 0xef)) {
      const text = seg.toString("latin1");
      if (text.includes("xmpmeta") || text.includes("dc:creator") || text.includes("pdf:Author")) {
        inspectXmp(text, hits);
      }
    }
    i = end;
  }
}

function inspectPng(buf, hits) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (buf.length < 8 || !buf.subarray(0, 8).equals(sig)) return;
  let i = 8;
  while (i + 8 <= buf.length) {
    const len = buf.readUInt32BE(i);
    const type = buf.toString("ascii", i + 4, i + 8);
    const dataStart = i + 8;
    const dataEnd = dataStart + len;
    if (dataEnd + 4 > buf.length) break;
    const data = buf.subarray(dataStart, dataEnd);
    if (type === "tEXt") {
      const z = data.indexOf(0);
      const key = data.toString("latin1", 0, z < 0 ? data.length : z);
      const val = z < 0 ? "" : data.toString("latin1", z + 1);
      checkTextChunk(key, val, hits);
    } else if (type === "iTXt") {
      const z = data.indexOf(0);
      const key = data.toString("latin1", 0, z < 0 ? data.length : z);
      if (z >= 0 && data.length > z + 3) {
        const compressed = data[z + 1];
        // skip compress method, language, translated key
        let p = z + 3;
        const z2 = data.indexOf(0, p);
        if (z2 >= 0) {
          p = z2 + 1;
          const z3 = data.indexOf(0, p);
          if (z3 >= 0) {
            let valBuf = data.subarray(z3 + 1);
            if (compressed) {
              try { valBuf = zlib.inflateSync(valBuf); } catch { valBuf = Buffer.alloc(0); }
            }
            const val = valBuf.toString("utf8");
            checkTextChunk(key, val, hits);
            if (key === "XML:com.adobe.xmp" || val.includes("xmpmeta")) inspectXmp(val, hits);
          }
        }
      }
    } else if (type === "zTXt") {
      const z = data.indexOf(0);
      const key = data.toString("latin1", 0, z < 0 ? data.length : z);
      if (z >= 0 && data.length > z + 2) {
        try {
          const val = zlib.inflateSync(data.subarray(z + 2)).toString("latin1");
          checkTextChunk(key, val, hits);
        } catch { /* ignore bad zlib */ }
      }
    } else if (type === "eXIf") {
      if (data.length > 8) {
        const little = data.toString("ascii", 0, 2) === "II";
        const firstIfd = little ? data.readUInt32LE(4) : data.readUInt32BE(4);
        // parse relative to eXIf chunk as its own TIFF
        parseTiffIfds(data, firstIfd, 0, little, hits);
      }
    }
    i = dataEnd + 4;
    if (type === "IEND") break;
  }
}

function checkTextChunk(key, val, hits) {
  const k = String(key || "");
  const v = String(val || "");
  if (nameIn(k) || nameIn(v)) hits.push({ kind: "real name found", detail: "PNG text chunk" });
  if (/^(author|artist|owner|creator|xpauthor|by-line|byline)$/i.test(k) || /tiff.?artist/i.test(k)) {
    if (v.trim() && !ALLOWED_AUTHOR.test(v.trim())) {
      hits.push({ kind: "author/creator/artist metadata", detail: `PNG ${k}` });
    }
  }
}

function sliceAscii(buf, start, len) {
  const end = Math.min(buf.length, start + len);
  if (start >= end) return "";
  return buf.toString("latin1", start, end);
}

function findAscii(buf, needle, from = 0) {
  return buf.indexOf(needle, from);
}

function inspectPdf(buf, hits) {
  if (sliceAscii(buf, 0, 5) !== "%PDF-") return;
  let from = 0;
  while (from < buf.length) {
    const xmpStart = findAscii(buf, "<x:xmpmeta", from);
    if (xmpStart < 0) break;
    const xmpEnd = findAscii(buf, "</x:xmpmeta>", xmpStart);
    const end = xmpEnd >= 0 ? xmpEnd + 12 : Math.min(buf.length, xmpStart + 200000);
    inspectXmp(sliceAscii(buf, xmpStart, end - xmpStart), hits);
    from = end;
  }
  let aFrom = 0;
  while (aFrom < buf.length) {
    const i = findAscii(buf, "/Author", aFrom);
    if (i < 0) break;
    const window = sliceAscii(buf, i, 300);
    const author = /\/Author\s*\(([^)\\]*)\)/.exec(window);
    if (author) {
      const val = author[1];
      if (nameIn(val)) hits.push({ kind: "real name found", detail: "PDF Author" });
      else if (val.trim() && !ALLOWED_AUTHOR.test(val.trim())) {
        hits.push({ kind: "author/creator/artist metadata", detail: "PDF Author" });
      }
    }
    aFrom = i + 7;
  }
}

function inspectMp4(buf, hits) {
  let from = 0;
  while (from < buf.length) {
    const xmpStart = findAscii(buf, "<x:xmpmeta", from);
    if (xmpStart < 0) break;
    const xmpEnd = findAscii(buf, "</x:xmpmeta>", xmpStart);
    const end = xmpEnd >= 0 ? xmpEnd + 12 : Math.min(buf.length, xmpStart + 200000);
    inspectXmp(sliceAscii(buf, xmpStart, end - xmpStart), hits);
    from = end;
  }
}

export function inspectBuffer(buf, fileName = "file") {
  const hits = [];
  const ext = path.extname(fileName).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") inspectJpeg(buf, hits);
  else if (ext === ".png") inspectPng(buf, hits);
  else if (ext === ".pdf") inspectPdf(buf, hits);
  else if (ext === ".mp4" || ext === ".m4v" || ext === ".mov" || ext === ".webm") inspectMp4(buf, hits);
  else if (ext === ".webp" || ext === ".tif" || ext === ".tiff" || ext === ".gif") {
    const text = buf.toString("latin1");
    if (text.includes("xmpmeta") || text.includes("pdf:Author") || text.includes("dc:creator")) {
      inspectXmp(text, hits);
    }
    inspectJpeg(buf, hits);
  }
  // Raw-byte name matches inside compressed pixel/stream data are ignored;
  // those can be coincidental. Metadata packets are what this gate checks.
  return hits;
}

export function inspectFile(abs) {
  const buf = fs.readFileSync(abs);
  return inspectBuffer(buf, abs);
}

function main() {
  const files = [];
  for (const d of SCAN_DIRS) walk(path.join(ROOT, d), files);
  files.sort();
  const failures = [];
  for (const abs of files) {
    let hits;
    try {
      hits = inspectFile(abs);
    } catch (err) {
      failures.push(redactedMessage("metadata scan error", rel(abs), err.name || "error"));
      continue;
    }
    for (const h of hits) {
      failures.push(redactedMessage(h.kind, rel(abs), h.detail));
    }
  }
  if (failures.length) {
    console.error("Asset metadata check failed:\n" + failures.map((f) => "  - " + f).join("\n"));
    process.exit(1);
  }
  console.log(`Asset metadata: ${files.length} file(s) OK (no author/creator/artist, no GPS, no personal name in metadata).`);
}

const invoked = process.argv[1] ? path.basename(process.argv[1]) : "";
if (invoked === "check-asset-metadata.mjs") {
  main();
}
