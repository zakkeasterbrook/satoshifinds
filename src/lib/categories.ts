import { reportMetas, type ReportMeta } from "./reports";
export type CollectionCategory = "pokemon" | "one-piece" | "spongebob" | "other";
const aliases = { pokemon: ["pokemon", "pocket monsters"], "one-piece": ["one piece", "onepiece"], spongebob: ["spongebob", "sponge bob"] };
function normalize(value: string) { return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
function matches(report: ReportMeta, category: keyof typeof aliases) {
  return [report.category, ...report.topics].some(value => aliases[category].some(alias => { const normalized = normalize(value); return normalized === alias || normalized.startsWith(`${alias} `); }));
}
export function reportsForCategory(category: CollectionCategory): ReportMeta[] {
  return reportMetas().filter(report => category === "other" ? !(Object.keys(aliases) as (keyof typeof aliases)[]).some(key => matches(report, key)) : matches(report, category));
}
