/**
 * Frontmatter-driven "Buy on eBay" links for price-guide posts.
 * Queries stay author-controlled. Links are eBay search URLs wrapped
 * by the existing eBay Partner Network helper — never scraped HTML.
 */

import { AFFILIATE_REL, ebayLink, withEbayPlacement } from "./affiliates-core.mjs";

const GRADERS = new Set(["PSA", "CGC", "BGS", "TAG", "SGC", "ACE", "HGA", "PCA", "GSG"]);
const ALLOWED_KEYS = new Set(["raw", "graded", "grades"]);
const SHORT_VERSION = /^(?:\*\*)?(short version|tl;?dr)\b/i;
const SOURCE_HEADER = /item\s*no|item numbers|listing title|\bcert\b/i;
const PRICE_HEADER = /median|price|value|range|sold|unlimited|shadowless|1st edition|first edition/i;

const clean = (value) => (value == null ? "" : String(value)).trim();

/** Visible table-cell text without markdown emphasis or extra spaces. */
export function normalizeGradeLabel(value) {
  return clean(value)
    .replace(/[*_`]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isRawGrade(label) {
  const text = normalizeGradeLabel(label);
  if (!text) return false;
  return /^(raw|ungraded)\b/i.test(text) || /\bungraded\b/i.test(text);
}

/**
 * Join a graded search with a grade label without doubling the grader
 * ("… 4/102 PSA" + "PSA 9" → "… 4/102 PSA 9"; "… PSA" + "CGC 10" → "… CGC 10").
 */
export function joinGradeQuery(gradedQuery, gradeLabel) {
  const base = clean(gradedQuery).replace(/\s+/g, " ");
  const grade = normalizeGradeLabel(gradeLabel).replace(/\s+\([^)]*\)\s*$/, "").trim();
  if (!base) return grade;
  if (!grade) return base;
  const baseParts = base.split(" ");
  const gradeParts = grade.split(" ");
  const gradeGrader = gradeParts[0] ? gradeParts[0].toUpperCase() : "";
  if (GRADERS.has(gradeGrader) && GRADERS.has((baseParts[baseParts.length - 1] || "").toUpperCase())) {
    return `${baseParts.slice(0, -1).join(" ")} ${grade}`.trim();
  }
  const max = Math.min(baseParts.length, gradeParts.length);
  for (let n = max; n >= 1; n -= 1) {
    const suffix = baseParts.slice(-n).join(" ").toLowerCase();
    const prefix = gradeParts.slice(0, n).join(" ").toLowerCase();
    if (suffix === prefix) {
      return `${baseParts.slice(0, -n).join(" ")} ${grade}`.trim();
    }
  }
  return `${base} ${grade}`;
}

export function queryForGrade(config, gradeLabel) {
  if (!config) return "";
  const label = normalizeGradeLabel(gradeLabel);
  if (!label) return "";
  const mapped = config.grades && lookupGrade(config.grades, label);
  if (mapped) return mapped;
  if (isRawGrade(label)) return config.raw || "";
  return joinGradeQuery(config.graded || config.raw || "", label);
}

function lookupGrade(grades, label) {
  if (!grades || typeof grades !== "object") return "";
  if (typeof grades[label] === "string" && grades[label].trim()) return grades[label].trim();
  const needle = label.toLowerCase();
  for (const [key, value] of Object.entries(grades)) {
    if (normalizeGradeLabel(key).toLowerCase() === needle && typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return "";
}

function requireQuery(value, name, field) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${name}: ebayBuy.${field} must be a nonempty string.`);
  }
  const query = value.replace(/\s+/g, " ").trim();
  if (query.length > 180) {
    throw new Error(`${name}: ebayBuy.${field} must be at most 180 characters.`);
  }
  return query;
}

/**
 * Parse optional `ebayBuy` frontmatter. Missing / empty is off.
 * When present, `raw` is required; `graded` and `grades` are optional.
 */
export function parseEbayBuy(value, name = "frontmatter") {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${name}: ebayBuy must be a mapping with a raw query, for example ebayBuy: { raw: "Umbreon VMAX 215/203", graded: "Umbreon VMAX 215/203 PSA" }.`);
  }
  const unknown = Object.keys(value).filter((key) => !ALLOWED_KEYS.has(key));
  if (unknown.length) {
    throw new Error(`${name}: ebayBuy has unknown key${unknown.length === 1 ? "" : "s"} "${unknown.join('", "')}". Use raw, graded, and optional grades.`);
  }
  if (value.raw === undefined || value.raw === null || value.raw === "") {
    throw new Error(`${name}: ebayBuy.raw is required when ebayBuy is set (the exact-card search for the primary button and the mobile bar).`);
  }
  const raw = requireQuery(value.raw, name, "raw");
  const graded = value.graded === undefined || value.graded === null || value.graded === ""
    ? undefined
    : requireQuery(value.graded, name, "graded");
  let grades;
  if (value.grades !== undefined && value.grades !== null && value.grades !== "") {
    if (typeof value.grades !== "object" || Array.isArray(value.grades)) {
      throw new Error(`${name}: ebayBuy.grades must be a mapping of grade labels to search queries.`);
    }
    grades = {};
    for (const [key, query] of Object.entries(value.grades)) {
      const label = normalizeGradeLabel(key);
      if (!label) {
        throw new Error(`${name}: ebayBuy.grades keys must be nonempty grade labels.`);
      }
      grades[label] = requireQuery(query, name, `grades.${key}`);
    }
  }
  return { raw, ...(graded ? { graded } : {}), ...(grades && Object.keys(grades).length ? { grades } : {}) };
}

/** True when this markdown table is a price-by-grade table we should add shop links to. */
export function isPriceByGradeTable(headers) {
  const labels = (headers || []).map((header) => normalizeGradeLabel(header));
  if (labels.length < 2) return false;
  if (!/^grade$/i.test(labels[0])) return false;
  if (labels.some((header) => SOURCE_HEADER.test(header))) return false;
  return labels.slice(1).some((header) => PRICE_HEADER.test(header)) || labels.length >= 2;
}

/**
 * Opening "Short version" / TL;DR block, or the preface before the first heading.
 * Stops before headings and fenced embeds so the Buy on eBay box can sit
 * immediately after that intro.
 */
export function splitArticleIntro(content) {
  const lines = String(content || "").split(/\r?\n/);
  let i = 0;
  while (i < lines.length && !lines[i].trim()) i += 1;
  const start = i;
  let cut = start;
  let seenShort = false;
  let inShort = false;

  const isBoundary = (line) => /^#{1,6}\s/.test(line) || /^```/.test(line.trim());

  while (i < lines.length) {
    const line = lines[i];
    if (isBoundary(line)) break;
    if (SHORT_VERSION.test(line.trim())) {
      seenShort = true;
      inShort = true;
      cut = i + 1;
      i += 1;
      continue;
    }
    if (inShort) {
      if (!line.trim()) {
        cut = i;
        break;
      }
      cut = i + 1;
      i += 1;
      continue;
    }
    cut = i + 1;
    i += 1;
  }

  if (!seenShort) {
    // Preface before the first heading or fence is the first section.
    cut = i;
  }

  const intro = lines.slice(start, cut).join("\n").trim();
  const rest = [...lines.slice(0, start), ...lines.slice(cut)].join("\n").replace(/^\s*\n/, "");
  return { intro, rest };
}

/** eBay search URL plus EPN wrap, always marked as a sponsored link. */
export function ebayBuyLink(query, placement, env = process.env) {
  const q = clean(query).replace(/\s+/g, " ");
  const result = withEbayPlacement(ebayLink(q, env), placement);
  return {
    href: result.href,
    affiliate: result.affiliate,
    rel: AFFILIATE_REL,
    query: q,
  };
}
