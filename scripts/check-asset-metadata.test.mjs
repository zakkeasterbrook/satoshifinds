import test from "node:test";
import assert from "node:assert/strict";
import zlib from "node:zlib";
import { inspectBuffer } from "./check-asset-metadata.mjs";

function crc32(buf) {
  let c = ~0 >>> 0;
  for (const b of buf) {
    c ^= b;
    for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return (~c) >>> 0;
}

function pngWithText(key, value) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(1, 0);
  ihdrData.writeUInt32BE(1, 4);
  ihdrData[8] = 8;
  ihdrData[9] = 2;
  const ihdr = chunk("IHDR", ihdrData);
  const text = chunk("tEXt", Buffer.from(`${key}\0${value}`, "latin1"));
  // 1x1 black RGB pixel
  const raw = Buffer.from([0, 0, 0, 0]);
  const idat = chunk("IDAT", zlib.deflateSync(raw));
  const iend = chunk("IEND", Buffer.alloc(0));
  return Buffer.concat([sig, ihdr, text, idat, iend]);
}

function chunk(type, data) {
  const t = Buffer.from(type, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crcBuf]);
}

test("flags a PNG Author text chunk without printing the value", () => {
  const buf = pngWithText("Author", "Example Person");
  const hits = inspectBuffer(buf, "card.png");
  assert.ok(hits.some((h) => h.kind === "author/creator/artist metadata"));
  const dumped = JSON.stringify(hits);
  assert.equal(/Example Person/.test(dumped), false);
});

test("allows a clean PNG with no text chunks", () => {
  const buf = pngWithText("Comment", "chart");
  const hits = inspectBuffer(buf, "clean.png");
  assert.deepEqual(hits, []);
});

test("flags JPEG GPS EXIF without treating GPSVersionID as a location", () => {
  // Minimal JPEG with APP1 Exif / GPS IFD containing Latitude.
  const jpeg = buildJpegWithGps();
  const hits = inspectBuffer(jpeg, "photo.jpg");
  assert.ok(hits.some((h) => h.kind === "GPS tags"), JSON.stringify(hits));
});

function buildJpegWithGps() {
  // TIFF little-endian: II 2A 00, IFD0 at 8
  // IFD0: 1 entry, tag GPS IFD (0x8825), type LONG, count 1, offset to GPS IFD
  // GPS IFD: 1 entry, tag GPSLatitude (0x0002)
  const tiff = Buffer.alloc(64);
  tiff.write("II", 0);
  tiff.writeUInt16LE(0x002a, 2);
  tiff.writeUInt32LE(8, 4);
  tiff.writeUInt16LE(1, 8); // 1 IFD0 entry
  tiff.writeUInt16LE(0x8825, 10);
  tiff.writeUInt16LE(4, 12); // LONG
  tiff.writeUInt32LE(1, 14);
  tiff.writeUInt32LE(26, 18); // GPS IFD offset from tiff start
  tiff.writeUInt32LE(0, 22); // next IFD
  tiff.writeUInt16LE(1, 26); // 1 GPS entry
  tiff.writeUInt16LE(0x0002, 28); // GPSLatitude
  tiff.writeUInt16LE(5, 30); // RATIONAL
  tiff.writeUInt32LE(3, 32);
  tiff.writeUInt32LE(40, 36);
  // 3 rationals dummy
  tiff.writeUInt32LE(40, 40);
  tiff.writeUInt32LE(1, 44);
  tiff.writeUInt32LE(0, 48);
  tiff.writeUInt32LE(1, 52);
  tiff.writeUInt32LE(0, 56);
  tiff.writeUInt32LE(1, 60);
  const app1Body = Buffer.concat([Buffer.from("Exif\0\0", "latin1"), tiff]);
  const app1Len = Buffer.alloc(2);
  app1Len.writeUInt16BE(app1Body.length + 2);
  return Buffer.concat([
    Buffer.from([0xff, 0xd8, 0xff, 0xe1]),
    app1Len,
    app1Body,
    Buffer.from([0xff, 0xd9]),
  ]);
}

test("allows the archived Satoshi Finds PDF Author byline", () => {
  const body = "%PDF-1.4\n1 0 obj\n<< /Author (satoshi | @satoshifinds) /Title (Test) >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n";
  const hits = inspectBuffer(Buffer.from(body, "latin1"), "book.pdf");
  assert.deepEqual(hits, []);
});

test("flags a non-brand PDF Author without printing the value", () => {
  const body = "%PDF-1.4\n1 0 obj\n<< /Author (Example Person) >>\nendobj\n%%EOF\n";
  const hits = inspectBuffer(Buffer.from(body, "latin1"), "other.pdf");
  assert.ok(hits.some((h) => h.kind === "author/creator/artist metadata"));
  assert.equal(/Example Person/.test(JSON.stringify(hits)), false);
});
