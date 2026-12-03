import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {getProjects} from "./projects";
import imageRights from "../../data/image-rights.json";

export type ReportMeta = {
  slug: string; href?: string; searchText?: string; title: string; excerpt: string; date: string; category: string;
  topics: string[]; kind: string; minutes: number; image?: string; imageAlt?: string;
  imageCredit?: { title: string; author: string; source_url: string; license: string; license_url: string; caption: string };
  pdf?: string; affiliate: boolean; collection?: string; objects: string[];
  scans: {title: string; front: string; back?: string; note?: string}[];
  visuals: {src: string; alt: string; caption?: string}[];
  sources: {title: string; url: string; note?: string}[];
};
export type Report = ReportMeta & { content: string };

// Content is local and trusted. URL slugs never become filesystem paths.
export function getReports(): Report[] {
  const directory = path.join(process.cwd(), "content", "reports");
  if (!fs.existsSync(directory)) return [];
  const reports = fs.readdirSync(directory).filter((name) => name.endsWith(".md")).flatMap((name) => {
    const { data, content } = matter(fs.readFileSync(path.join(directory, name), "utf8"));
    if (data.draft === true) return [];
    for (const key of ["title", "excerpt", "date", "category"]) {
      if (typeof data[key] !== "string" || !data[key].trim()) throw new Error(`${name}: ${key} must be a nonempty quoted string.`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || Number.isNaN(Date.parse(data.date))) throw new Error(`${name}: use a valid YYYY-MM-DD date.`);
    const slug = typeof data.slug === "string" ? data.slug : name.replace(/\.md$/, "");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`${name}: slug must use lowercase words separated by hyphens.`);
    if (data.topics && (!Array.isArray(data.topics) || data.topics.some((topic: unknown) => typeof topic !== "string"))) throw new Error(`${name}: topics must be a list of strings.`);
    return [{ slug, title: data.title, excerpt: data.excerpt, date: data.date, category: data.category,
      topics: (data.topics || [data.category]) as string[], kind: typeof data.kind === "string" ? data.kind : "Report",
      minutes: Math.max(1, Math.ceil(content.split(/\s+/).length / 220)), image: typeof data.image === "string" ? data.image : undefined,
      imageAlt: typeof data.imageAlt === "string" ? data.imageAlt : undefined,
      imageCredit: reportImageCredit(data.image), pdf: typeof data.pdf === "string" ? data.pdf : undefined,
      affiliate: data.affiliate === true, collection: typeof data.collection === "string" ? data.collection : undefined,
      objects: stringList(data.objects, name, "objects"), scans: mediaList(data.scans, name, "scans", ["title", "front"]),
      visuals: mediaList(data.visuals, name, "visuals", ["src", "alt"]), sources: mediaList(data.sources, name, "sources", ["title", "url"]), content } satisfies Report];
  });
  if (new Set(reports.map((report) => report.slug)).size !== reports.length) throw new Error("Report slugs must be unique.");
  return reports.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

function reportImageCredit(image: unknown): ReportMeta["imageCredit"] {
  if (typeof image !== "string") return undefined;
  const entry = imageRights.images.find((item) => item.file === image && item.kind === "third-party");
  return entry ? { title: entry.title, author: entry.author, source_url: entry.source_url, license: entry.license, license_url: entry.license_url, caption: entry.caption.replace(` (${entry.source_url})`, "") } : undefined;
}

export function getReport(slug: string) { return getReports().find((report) => report.slug === slug); }
export function reportMetas(): ReportMeta[] {
 const reports=getReports().map(({content:_content,...meta})=>meta);
 const projects:ReportMeta[]=getProjects().map(p=>({slug:p.slug,href:`/research/${p.slug}`,title:p.title,excerpt:p.excerpt,date:p.updated||p.date,category:p.category,topics:p.topics,kind:p.kind,minutes:Math.max(1,Math.ceil(p.content.split(/\s+/).length/220)),image:p.cover||undefined,imageAlt:p.coverAlt,affiliate:p.affiliate,objects:[],scans:[],visuals:[],sources:[],searchText:p.cards.map(c=>`${c.title} ${c.number}`).join(" ")}));
 return [...reports,...projects].sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title));
}
export function displayDate(date: string) { return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`)); }

function stringList(value: unknown, name:string, field:string): string[] { if(value===undefined) return []; if(!Array.isArray(value)||value.some(x=>typeof x!=="string")) throw new Error(`${name}: ${field} must be a list of strings.`); return value; }
function mediaList<T>(value:unknown,name:string,field:string,required:string[]):T[] {if(value===undefined)return [];if(!Array.isArray(value)||value.some(v=>!v||typeof v!=="object"||required.some(k=>typeof v[k]!=="string"||!v[k].trim())))throw new Error(`${name}: ${field} requires ${required.join(", ")}.`);return value as T[];}
export function reportsForObject(object: string) { return reportMetas().filter(r=>r.objects.includes(object)); }
