// Share cards: the 1200x630 image X, Facebook, LinkedIn, iMessage, Discord, Slack and Reddit show when a link is shared.
// This module only decides WHAT goes on each card (pure data, used by the renderer, the page metadata and `npm run check`).
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const SHARE_SIZE = { width: 1200, height: 630 };
const PHOTO = /\.(jpe?g)$/i;

/** Short, large-type headline: drop a trailing "(...)", then keep the part before the first ":" when the title is long. */
export function shareHeadline(title, override) {
  if (override && override.trim()) return override.trim();
  let t = String(title || "").replace(/\s*\([^)]*\)\s*$/, "").trim();
  if (t.length > 64) {
    const head = t.split(":")[0].trim();
    if (head.length >= 20 && head.length < t.length) t = head;
  }
  return t;
}

/** "POKÉMON · AUCTION RESULTS": first two tags, upper-cased. */
export function shareKicker(tags = []) {
  return tags.slice(0, 2).map((t) => String(t).toUpperCase()).join("  ·  ");
}

export function loadLedger(root = process.cwd()) {
  const file = path.join(root, "data", "image-rights.json");
  const list = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")).images : [];
  return new Map(list.map((e) => [e.file, e]));
}

const LICENSE_SHORT = (l) => String(l || "").replace(/^Public Domain.*/i, "Public domain");
export function creditLine(entry) {
  if (!entry || entry.kind === "original") return "";
  const who = String(entry.author || "").replace(/\s+from\s+.*$/i, "").trim().slice(0, 42);
  const changes = entry.changes || "";
  const cropped = /crop/i.test(changes) && !/(?:no|without|not) cropp?/i.test(changes);
  const change = cropped ? ", cropped" : /resiz/i.test(changes) ? ", resized" : "";
  return `Photo: ${who} · ${LICENSE_SHORT(entry.license)}${change}`;
}

/**
 * Card spec for a blog post.
 * Frontmatter (all optional): shareTitle, shareImage (a ledgered JPEG), shareLayout, shareStat, shareStatLabel.
 * An explicit cover layout uses a complete original cover or a licensed photograph with its credit and context; partner photos are excluded.
 * The photograph layout makes a licensed editorial photo the main subject, with a compact heading and attribution.
 * Photo card = shareImage, else a JPEG heroImage. Otherwise a "stat" card from shareStat (charts and graphics are not photos).
 * Returns { problem } when neither exists, so `npm run check` can fail the build before a gray card ships.
 */
export function postShareSpec(post, ledger) {
  const title = shareHeadline(post.title, post.shareTitle);
  const kicker = shareKicker(post.tags);
  const stat = post.shareStat ? { value: String(post.shareStat), label: String(post.shareStatLabel || "") } : undefined;
  const photo = post.shareImage || (post.heroImage && PHOTO.test(post.heroImage) ? post.heroImage : undefined);
  if (post.shareLayout === "photograph") {
    const entry = ledger.get(photo);
    if (!photo || !["third-party", "owner-scan"].includes(entry?.kind) || !entry.source_url || !entry.license_url) return { problem: "photograph layout requires a ledgered editorial photograph with source and licence URLs" };
    return {
      layout: "photograph", title, kicker, images: [photo],
      credit: creditLine(entry).replace(/, (?:cropped|resized)$/, "") + ", cropped",
      photoLabel: post.sharePhotoLabel || "",
      sourceUrl: entry.source_url, licenseUrl: entry.license_url,
      alt: post.heroAlt || title, ledgered: true,
    };
  }
  if (post.shareLayout === "cover") {
    const entry = ledger.get(photo);
    if (!photo || !["original", "third-party", "owner-scan"].includes(entry?.kind)) return { problem: "cover layout requires a licensed, ledgered JPEG shareImage or heroImage" };
    return { layout: "cover", title, kicker, images: [photo], credit: creditLine(entry), photoLabel: post.sharePhotoLabel || "", alt: post.heroAlt || title, ledgered: true };
  }
  if (photo) {
    const entry = ledger.get(photo);
    const alt = `${title}${post.heroAlt && photo === post.heroImage ? ": " + post.heroAlt : ""}`.slice(0, 400);
    return { layout: "photo", title, kicker, images: [photo], credit: creditLine(entry), stat, alt, ledgered: Boolean(entry) };
  }
  if (stat) {
    return { layout: "stat", title, kicker, stat, images: [], credit: "", alt: `${stat.value} ${stat.label}. ${title}`.slice(0, 400), ledgered: true };
  }
  return { problem: "has no JPEG heroImage or shareImage and no shareStat, so it would share with a generic card" };
}

/** Short stable hash so a changed card gets a new URL (social networks cache by image URL). */
// Bump TEMPLATE_VERSION when the card design in share-card-render.tsx changes, so every card gets a new URL.
const TEMPLATE_VERSION = 1;
export function shareVersion(spec) {
  return createHash("sha256").update(JSON.stringify([TEMPLATE_VERSION, spec])).digest("hex").slice(0, 10);
}

export const blogShareUrl = (slug, spec) => `/share/blog/${slug}/card.jpg${spec ? "?v=" + shareVersion(spec) : ""}`;
export const pageShareUrl = (key, spec) => `/share/page/${key}/card.jpg${spec ? "?v=" + shareVersion(spec) : ""}`;

const OWN = {
  cover: "/before-the-booster/cover.webp",
  p006: "/archive/pikachu/scans/P006.jpg",
  p010: "/archive/pikachu/scans/P010.jpg",
  p020: "/archive/pikachu/scans/P020.jpg",
};

/** Fixed pages. `path` is the route whose metadata uses the card. Own scans and graphics only, or a ledgered photo. */
export const PAGE_CARDS = {
  shop: { path: "/shop", layout: "stat", title: "Find the right gift or collecting supply.", kicker: "SHOP THE FINDS", stat: { value: "Find your fit", label: "Product photos, practical guides and retailer comparisons." }, alt: "Satoshi Finds product picks for gifts, games, card storage, protection and grading." },
  tools: { path: "/tools", layout: "stat", title: "Better questions. Better collecting decisions.", kicker: "FREE COLLECTOR TOOLS", stat: { value: "Know more", label: "Population worksheet. Full purchase cost. Source-linked archive data." }, alt: "Satoshi Finds free collector tools with visible methods." },
  population: { path: "/tools/population", layout: "stat", title: "Put a population number in context.", kicker: "THE POPULATION WORKSHEET", stat: { value: "Pop ≠ print run", label: "Dated observations, explicit scope and downloadable evidence." }, alt: "Population is not a print run. Satoshi Finds population report worksheet." },
  "buying-cost": { path: "/tools/buying-cost", layout: "stat", title: "The price is only the beginning.", kicker: "TOTAL PURCHASE COST CALCULATOR", stat: { value: "Before you bid", label: "Premium, shipping, tax and the maximum item price within your budget." }, alt: "Calculate the full purchase cost before bidding." },
  data: { path: "/data", layout: "photo", title: "The evidence, in the open.", kicker: "DOWNLOADABLE ARCHIVE DATA", images: [OWN.p006, OWN.p010, OWN.p020], alt: "Pikachu archive metadata, reverse evidence and complete CSV download." },
  "buying-guides": { path: "/buying-guides", layout: "stat", title: "A better collection starts with better choices.", kicker: "SOURCE-BASED BUYING GUIDES", stat: { value: "Buy with context", label: "Protection, fit, evidence and the complete cost." }, alt: "Satoshi Finds buying guides: protect, identify and compare before buying." },
  home: { path: "/", layout: "photo", title: "Know what you collect.", kicker: "INDEPENDENT COLLECTIBLE RESEARCH", images: [OWN.cover, OWN.p006, OWN.p020], alt: "Satoshi Finds: Rare finds. Real history. The Before the Booster cover and Pikachu card scans." },
  blog: { path: "/blog", layout: "stat", title: "The Satoshi Finds blog", kicker: "GUIDES  ·  PRICE DATA  ·  NEWS", stat: { value: "{posts}", label: "sourced guides and market reports on Pokémon cards" }, alt: "The Satoshi Finds blog: sourced guides and market reports on Pokémon cards." },
  gifts: { path: "/gifts", layout: "photo", title: "Pokémon Christmas gifts, chosen with care.", kicker: "GIFT GUIDE  ·  CHRISTMAS 2026", images: ["/images/blog/last-minute-pokemon-gifts-2026/poke-mon-center-shibuya-52506444605.jpg"], alt: "Satoshi Finds Christmas gift guide: compare 30th Celebration products, playable decks and last-minute ideas." },
  pikachu: { path: "/pikachu", layout: "photo", title: "The Pikachu timeline & archive", kicker: "THE PIKACHU ARCHIVE", images: [OWN.p006, OWN.p010, OWN.p020], alt: "The Pikachu archive: Japanese and English Pikachu cards, variants and scans from 1996 on." },
  pokemon: { path: "/pokemon", layout: "photo", title: "Pokémon research & archives", kicker: "THE RESEARCH COLLECTIONS", images: [OWN.p006, OWN.cover, OWN.p020], alt: "Pokémon research and archives: Pikachu timeline, 1996 Carddass and Before the Booster." },
  "one-piece": { path: "/one-piece", layout: "stat", title: "One Piece collecting", kicker: "THE RESEARCH COLLECTIONS", stat: { value: "One Piece", label: "A dedicated home for documented finds. Coming soon." }, alt: "One Piece collecting hub on Satoshi Finds. Coming soon." },
  "sports-cards": { path: "/sports-cards", layout: "stat", title: "Sports cards", kicker: "THE RESEARCH COLLECTIONS", stat: { value: "Sports cards", label: "A dedicated home for documented finds. Coming soon." }, alt: "Sports cards hub on Satoshi Finds. Coming soon." },
  spongebob: { path: "/spongebob", layout: "stat", title: "SpongeBob collectibles", kicker: "THE RESEARCH COLLECTIONS", stat: { value: "SpongeBob", label: "A dedicated home for documented finds. Coming soon." }, alt: "SpongeBob collectibles hub on Satoshi Finds. Coming soon." },
  other: { path: "/other", layout: "stat", title: "Other collectibles", kicker: "THE RESEARCH COLLECTIONS", stat: { value: "More finds", label: "Games, toys and pop culture. Coming soon." }, alt: "Other collectibles hub on Satoshi Finds. Coming soon." },
};

export function pageShareSpec(key, ctx = {}) {
  const base = PAGE_CARDS[key];
  if (!base) return undefined;
  const spec = { ...base };
  if (spec.stat) spec.stat = { ...spec.stat, value: spec.stat.value.replace("{posts}", String(ctx.posts ?? "")) };
  spec.credit = spec.images?.[0] && ctx.ledger?.get(spec.images[0]) ? creditLine(ctx.ledger.get(spec.images[0])) : "";
  return spec;
}
export const pageKeyForPath = (p) => Object.entries(PAGE_CARDS).find(([, c]) => c.path === p)?.[0];
