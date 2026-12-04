import { cache } from "react";
import fs from "node:fs";
import path from "node:path";

export type LuffyRecord = {
  id: string; name: string; series: string; set: string; number: string; language: string;
  year: number | null; era: string; kind: string; source: string;
  scan?: string; localScan?: string; localBack?: string; back?: string; variant?: string;
  note?: string; detail?: string; date?: string; artist?: string; stats?: string; evidence?: string; sources?: string[];
};
export type LuffyFile = { slug: string; records: LuffyRecord[] };

const base = path.join(process.cwd(), "data", "luffy");
export const records = cache(() => fs.readdirSync(base).filter(name => name.endsWith(".json")).sort()
  .flatMap(name => JSON.parse(fs.readFileSync(path.join(base, name), "utf8")) as LuffyRecord[]));

function slugPart(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function fileSlug(item: LuffyRecord) {
  if (item.era === "Modern Card Game") return "bandai-" + (slugPart(item.number) || item.id);
  return item.id;
}

export const files = cache(() => {
  const grouped = new Map<string, LuffyFile>();
  for (const item of records()) {
    const slug = fileSlug(item);
    let file = grouped.get(slug);
    if (!file) { file = { slug, records: [] }; grouped.set(slug, file); }
    file.records.push(item);
  }
  return grouped;
});

export function fileName(file: LuffyFile) {
  const first = file.records.find(r => r.language === "English") || file.records[0];
  return first.name;
}

export function fileUrl(item: LuffyRecord) {
  return "/luffy-files/cards/" + fileSlug(item);
}

export function recordUrl(item: LuffyRecord) {
  return fileUrl(item) + "#" + item.id;
}

export function isPromo(item: LuffyRecord) {
  return /promo|promotional|プロモ|プロモーション|promotionnel|championship|championnat|tournament|tourney|turnier|champion ship|super pre.release|jump fest|giveaway|winner|\bregionals?\b|participation pack|finalist|快闪活动|treasure cup|cinema ticket|参加記念|入場者|特典|大会|优胜|優勝|赠品|贈品|프로모/i.test([item.kind, item.set, item.variant].filter(Boolean).join(" ")) || /^P-[0-9]+$/i.test(item.number);
}

export function dateLabel(item: LuffyRecord) {
  return item.date || item.year?.toString() || "Release date unverified";
}

export function distinct(values: string[]) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

const normalize = (value: string) => value.toLocaleLowerCase().normalize("NFKC").replace(/luffey|luffi|ruffy|ルフィ|루피|路飞|路飛/g, "luffy");
const aliases: Record<string,string> = {
  "OP05-119": "Gear 5 Gear Five Gear Fifth Nika",
  "C01": "Future Pirate King", "C02": "Gum Gum Pistol Gomu Gomu no Pistol",
};
const searchIndex = cache(() => new Map(records().map(item => [item.id, normalize([item.number, aliases[item.number], item.id, item.name, item.series, item.set, item.kind, item.variant, item.date, item.year, item.language, item.artist, item.note, item.stats, item.detail, "Luffy"].filter(Boolean).join(" "))])));
export function matchingRecords(query: string, era: string, language: string, promo: boolean, series = "") {
  const needle = normalize(query.trim());
  const terms = needle.split(/\s+/).filter(Boolean);
  const exactNumber = Boolean(needle) && records().some(item => normalize(item.number) === needle);
  const text = searchIndex();
  return records().filter(item => (!era || item.era === era) && (!series || item.series === series) && (!language || item.language === language) && (!promo || isPromo(item)) && (exactNumber ? normalize(item.number) === needle : terms.every(word => text.get(item.id)?.includes(word))))
    .sort((a,b) => (a.year ?? 9999) - (b.year ?? 9999) || a.series.localeCompare(b.series) || a.number.localeCompare(b.number, "en", { numeric: true }) || a.id.localeCompare(b.id));
}

export const researchDate = "2026-12-04";
export const archiveBase = "/_projects/1999-bandai-one-piece/assets/scans/";
export const oldReport = "/research/1999-bandai-one-piece";
