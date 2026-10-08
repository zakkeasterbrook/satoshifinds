import { createHash } from "node:crypto";
import { findCard } from "./pikachu";
import { getReport, reportMetas } from "./reports";
import { getProject, projectAssetUrl } from "./projects";
import { reportsForCategory, type CollectionCategory } from "./categories";
import catalog from "../data/carddass/catalog.json";
import specials from "../data/carddass/specials.json";
import book from "../data/carddass/book.json";

export type PagePreview = { title: string; description: string; label: string; image?: string; rotation?: number; date?: string; path: string };
const cover = "/before-the-booster/cover.webp";
const fixed: Record<string, Omit<PagePreview, "path">> = {
  "/": { title: "Rare finds. Real history.", description: "Independent research into cards, games, toys, and the stories behind the finds.", label: "SATOSHI FINDS", image: cover },
  "/pikachu": { title: "The Pikachu timeline & archive", description: "Japanese and English cards, variants, scans, history, and sources.", label: "THE PIKACHU ARCHIVE", image: "/archive/pikachu/scans/P006.jpg" },
  "/carddass": { title: "Before the Booster", description: "1996 Pocket Monsters Carddass Parts 1 and 2. The illustrated book, catalog, and reverse photographs.", label: "POCKET MONSTERS / BANDAI / 1996", image: cover },
  "/carddass/catalog": { title: "1996 Pocket Monsters Carddass Catalog", description: "Explore the cards, compare red and green, and inspect the photographed reverses.", label: "THE CARDDASS ARCHIVE", image: cover },
  "/collections": { title: "The research collections", description: "Dedicated archives, documented objects, and illustrated histories from Satoshi Finds.", label: "RESEARCH ARCHIVES", image: cover },
  "/about": { title: "About Satoshi Finds", description: "The collector, the curiosity, and the research behind cards, games, toys, and unexpected discoveries.", label: "COLLECTOR / RESEARCHER / ALWAYS CURIOUS" },
  "/support": { title: "Help make the next find possible", description: "Support buying and documenting collectibles for Satoshi Finds. Bitcoin and Solana donations help keep the research going.", label: "SUPPORT THE RESEARCH" },
};
export function getPagePreview(route: string): PagePreview | undefined {
  let parsed: URL;
  try { parsed = new URL(route, "https://satoshifinds.invalid"); } catch { return; }
  const pathname = parsed.pathname.length > 1 ? parsed.pathname.replace(/\/$/, "") : "/";
  let segments: string[];
  try { segments = pathname.split("/").filter(Boolean).map(decodeURIComponent); } catch { return; }
  if (segments[0] === "pikachu" && segments[1] && (segments.length === 2 || segments[2] === "scan")) {
    const card = findCard(segments[1]);
    if (card) return { title: card.title, description: card.note, label: `THE PIKACHU ARCHIVE / ${card.id}`, image: card.image, rotation: card.imageRotation, date: card.date, path: pathname };
    return;
  }
  if (pathname === "/carddass/read") {
    const requested = Number(parsed.searchParams.get("page") || 1);
    const number = Math.min(book.pageCount, Math.max(1, Number.isFinite(requested) ? Math.trunc(requested) : 1));
    return { title: `Before the Booster · Page ${number}`, description: "The original illustrated page from the Satoshi Finds Pocket Monsters Carddass reference.", label: "THE RESEARCH LIBRARY", image: `/archive/carddass/pages/${String(number).padStart(3, "0")}.webp`, path: `/carddass/read?page=${number}` };
  }
  if (segments[0] === "carddass" && segments.length === 2) {
    const card = [...catalog, ...specials].find(item => item.id === segments[1]);
    if (card) return { title: `${card.title} · 1996 Carddass`, description: "Front scans, reverse photographs, and the illustrated research record.", label: `POCKET MONSTERS / PART ${card.part}`, image: "prism" in card ? `/archive/carddass/fronts/${card.id}-green.png` : card.front, path: pathname };
  }
  if (segments[0] === "stories" && segments.length === 2) {
    const report = getReport(segments[1]);
    if (report) return { title: report.title, description: report.excerpt, label: report.category.toUpperCase(), image: report.image || report.scans[0]?.front, date: report.date, path: pathname };
  }
  if (segments[0] === "research" && segments[1]) {
    const project = getProject(segments[1]);
    if (!project) return;
    if (segments[2] === "cards" && segments[3]) {
      const card = project.cards.find(item => item.id === segments[3]);
      if (!card) return;
      return { title: card.title, description: card.note || project.excerpt, label: project.title, image: card.front ? projectAssetUrl(project.slug, card.front) : undefined, rotation: card.frontRotation, path: pathname };
    }
    if (segments[2] === "read") {
      if (!project.book) return;
      const requested = Number(parsed.searchParams.get("page") || 1);
      const index = Math.max(0, Number.isFinite(requested) ? Math.trunc(requested) - 1 : 0);
      const page = project.book.pages[Math.min(index, project.book.pages.length - 1)];
      return { title: page ? `${project.book.title} · Page ${page.number}` : project.book.title, description: project.excerpt, label: "THE RESEARCH LIBRARY", image: page ? projectAssetUrl(project.slug, page.image) : project.cover || undefined, path: `${pathname}${page ? `?page=${page.number}` : ""}` };
    }
    if (segments.length === 2) {
      const image = project.cover || project.cards[0]?.front;
      return { title: project.title, description: project.excerpt, label: project.category.toUpperCase(), image: image ? projectAssetUrl(project.slug, image) : undefined, date: project.updated || project.date, path: pathname };
    }
    return;
  }
  const categoryNames: Record<string, string> = { pokemon: "Pokémon", "one-piece": "One Piece", spongebob: "SpongeBob", other: "Other Finds" };
  if (segments.length === 1 && categoryNames[segments[0]]) {
    const category = segments[0] as CollectionCategory;
    const reports = reportsForCategory(category);
    return { title: `${categoryNames[category]} · Satoshi Finds`, description: reports.length ? "Collectible discoveries, documented objects, and detailed research reports." : "Coming soon. A dedicated home for documented finds and their stories.", label: reports.length ? "THE RESEARCH COLLECTIONS" : "COMING SOON", image: category === "pokemon" ? "/archive/pikachu/scans/P006.jpg" : reports.find(report => report.image)?.image, path: pathname };
  }
  if (pathname === "/stories") {
    const report = reportMetas().find(item => item.image);
    return { title: "Stories & reports", description: "The research behind collectibles, rare finds, and the details worth preserving.", label: "FROM THE RESEARCH DESK", image: report?.image, path: pathname };
  }
  if (fixed[pathname]) return { ...fixed[pathname], path: pathname };
}
export function pagePreviewUrl(preview: PagePreview) {
  const version = createHash("sha256").update(JSON.stringify(["page-preview-v1", preview])).digest("hex").slice(0, 12);
  return `/share-image?${new URLSearchParams({ page: preview.path, v: version })}`;
}
