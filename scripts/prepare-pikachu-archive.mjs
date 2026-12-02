import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const records = require("../src/data/pikachu/cards.json");
const details = require("../src/data/pikachu/details.json");

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function timelineDate(card) {
  const text = String(card.date || "").trim().toUpperCase();
  let month = null;
  let day = null;
  const iso = text.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);
  const namedDay = text.match(/^(\d{1,2})\s+([A-Z]{3,9})\s+(\d{4})/);
  const namedMonth = text.match(/^([A-Z]{3,9})(?:[–-][A-Z]{3,9})?\s+(\d{4})/);
  if (iso && Number(iso[1]) === card.year) {
    month = Number(iso[2]);
    day = iso[3] ? Number(iso[3]) : null;
  } else if (namedDay && Number(namedDay[3]) === card.year) {
    month = MONTHS.findIndex((value) => value.toUpperCase().startsWith(namedDay[2])) + 1;
    day = Number(namedDay[1]);
  } else if (namedMonth && Number(namedMonth[2]) === card.year) {
    month = MONTHS.findIndex((value) => value.toUpperCase().startsWith(namedMonth[1])) + 1;
  }
  if (month === null || month < 1 || month > 12 || (day !== null && (day < 1 || day > 31))) {
    month = null;
    day = null;
  }
  return { month, day };
}

function sortTimeline(input) {
  return [...input].sort((a, b) => {
    const first = timelineDate(a);
    const second = timelineDate(b);
    return a.year - b.year || (first.month ?? 13) - (second.month ?? 13) || (first.day ?? 0) - (second.day ?? 0);
  });
}

function slimBack(back) {
  if (!back) return back;
  return {
    image: back.image,
    width: back.width,
    height: back.height,
    rotation: back.rotation,
    crop: back.crop,
    kind: back.kind,
    note: back.note,
  };
}

function slim(card) {
  const extra = details[card.id] || {};
  return {
    id: card.id,
    year: card.year,
    title: card.title,
    date: card.date,
    language: card.language,
    kind: card.kind,
    note: card.note,
    variants: card.variants,
    width: card.width,
    height: card.height,
    thumbnail: card.thumbnail,
    image: card.image,
    imageRotation: card.imageRotation,
    timelineRole: extra.timelineRole,
    back: extra.back ? slimBack(extra.back) : extra.back,
  };
}

const yearNotes = {
  1996: "The beginning: licensed cards, early promotions, and the Japanese TCG.",
  1997: "New artwork, stamp rallies, prizes, and a growing world of licensed cards.",
  1998: "Vending cards, travel promotions, special distributions, KFC, and the English Demo Game.",
  1999: "English Base Set, the first movie, and an expanding international audience.",
  2000: "New sets, foil parallels, anniversary collections, and personalized awards.",
};

const cards = records.map((card) => slim({ ...card, ...details[card.id] }));
const years = [...new Set(cards.map((card) => card.year))].sort((a, b) => a - b);
const coverageLabel = years.length === 0 ? "Catalog in progress" : years.length === 1 ? String(years[0]) : `${years[0]}–${years[years.length - 1]}`;

const marketingSource = {
  ...details.P004,
  id: "P004",
  year: 1996,
  title: "Ivy Pikachu · marketing sample",
  date: "1996 marketing appearance · printing date unknown",
  language: "JP",
  kind: "Marketing sample",
  note: "A documented physical variant with shifted artwork, exposed leaves below the foot, and the correct Kinebuchi credit. No documented public release. The advertising appearance does not establish an earliest printing or a distribution date.",
  variants: ["Shifted illustration; visible leaves below the foot; correct Kinebuchi credit."],
  width: 268,
  height: 353,
  thumbnail: "/archive/pikachu/thumbs/P004.webp",
  image: "/archive/pikachu/scans/P004.jpg",
};

const payload = {
  coverageLabel,
  yearNotes,
  marketing: slim(marketingSource),
  cards: sortTimeline(cards),
};

const out = path.resolve(process.cwd(), "src/data/pikachu/archive.json");
await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, `${JSON.stringify(payload)}\n`);
console.log(`Pikachu archive index ready: ${payload.cards.length} entries + marketing specimen (${Buffer.byteLength(JSON.stringify(payload))} bytes).`);
