/**
 * Frontmatter-driven "Buy on eBay" links for price-guide posts.
 * Queries stay author-controlled. Links are eBay search URLs wrapped
 * by the existing eBay Partner Network helper — never scraped HTML.
 */

import { AFFILIATE_REL, ebayLink, withEbayPlacement, withAffiliateTags, buildTcgplayerLink, tcgplayerCanonicalUrl, tcgplayerSearchUrl } from "./affiliates-core.mjs";

const GRADERS = new Set(["PSA", "CGC", "BGS", "TAG", "SGC", "ACE", "HGA", "PCA", "GSG"]);
const ALLOWED_KEYS = new Set(["raw", "graded", "grades", "buttons", "replace", "off", "tcgplayerUrl", "tcgplayerProductId", "tcgplayerPrinting", "pagePrinting"]);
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

const GENERIC_BUTTON_LABEL = /^(?:live|current|available|shop|browse)?\s*(?:listings|listed now|shop now|buy(?: on eBay)?)\s*$/i;
const DISCLOSURE_LINE = /^(?:\*|_)?\s*we may earn a commission\b/i;

/**
 * Parse optional `ebayBuy` frontmatter. Missing / empty is off unless the
 * article already has {{EBAY:...}} tokens (resolved later). `ebayBuy: false`
 * forces the feature off. `raw` is optional when buttons or body tokens exist.
 */
export function parseEbayBuy(value, name = "frontmatter") {
  if (value === undefined || value === null || value === "") return undefined;
  if (value === false) return { off: true };
  if (typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${name}: ebayBuy must be a mapping, for example ebayBuy: { raw: "Umbreon VMAX 215/203", graded: "Umbreon VMAX 215/203 PSA" }.`);
  }
  const unknown = Object.keys(value).filter((key) => !ALLOWED_KEYS.has(key));
  if (unknown.length) {
    throw new Error(`${name}: ebayBuy has unknown key${unknown.length === 1 ? "" : "s"} "${unknown.join('", "')}". Use raw, graded, grades, buttons, replace, tcgplayerUrl, tcgplayerProductId, and tcgplayerPrinting.`);
  }
  if (value.off === true) return { off: true };
  const raw = value.raw === undefined || value.raw === null || value.raw === ""
    ? undefined
    : requireQuery(value.raw, name, "raw");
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
  let buttons;
  if (value.buttons !== undefined && value.buttons !== null && value.buttons !== "") {
    if (!Array.isArray(value.buttons)) {
      throw new Error(`${name}: ebayBuy.buttons must be a list of { label, query } mappings.`);
    }
    buttons = value.buttons.map((item, index) => parseButton(item, name, index));
  }
  const replace = value.replace === true;
  if (replace && !(buttons && buttons.length)) {
    throw new Error(`${name}: ebayBuy.replace is true, but ebayBuy.buttons is empty.`);
  }
  const tcg = parseTcgplayerFields(value, name, "ebayBuy");
  if (!raw && !graded && !(buttons && buttons.length) && !grades && !tcg.tcgplayerUrl && !tcg.tcgplayerProductId) {
    // Empty mapping is allowed: the box is filled from {{EBAY:...}} tokens in the article.
  }
  return {
    ...(raw ? { raw } : {}),
    ...(graded ? { graded } : {}),
    ...(grades && Object.keys(grades).length ? { grades } : {}),
    ...(buttons && buttons.length ? { buttons } : {}),
    ...(replace ? { replace: true } : {}),
    ...tcg,
  };
}

function parseTcgplayerFields(item, name, prefix) {
  const result = {};
  if (item.tcgplayerUrl !== undefined && item.tcgplayerUrl !== null && item.tcgplayerUrl !== "") {
    const url = clean(item.tcgplayerUrl);
    const canonical = tcgplayerCanonicalUrl(url);
    if (!canonical) {
      throw new Error(`${name}: ${prefix}.tcgplayerUrl must be an https TCGplayer product URL, a prices.pokemontcg.io/tcgplayer/<id> URL, or a numeric product id.`);
    }
    result.tcgplayerUrl = canonical;
  }
  if (item.tcgplayerProductId !== undefined && item.tcgplayerProductId !== null && item.tcgplayerProductId !== "") {
    const id = clean(item.tcgplayerProductId);
    if (!/^\d+$/.test(id)) {
      throw new Error(`${name}: ${prefix}.tcgplayerProductId must be a numeric TCGplayer product id.`);
    }
    result.tcgplayerProductId = id;
  }
  if (item.tcgplayerPrinting !== undefined && item.tcgplayerPrinting !== null && item.tcgplayerPrinting !== "") {
    const printing = clean(item.tcgplayerPrinting);
    if (!printing) {
      throw new Error(`${name}: ${prefix}.tcgplayerPrinting must be a nonempty printing label, such as Unlimited or 1st Edition.`);
    }
    result.tcgplayerPrinting = printing;
  }
  if (item.pagePrinting !== undefined && item.pagePrinting !== null && item.pagePrinting !== "") {
    const printing = clean(item.pagePrinting);
    if (printing) result.pagePrinting = printing;
  }
  return result;
}

function parseButton(item, name, index) {
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    throw new Error(`${name}: ebayBuy.buttons[${index}] must be a { label, query } mapping.`);
  }
  const label = normalizeGradeLabel(item.label ?? item.title ?? item.text);
  const query = requireQuery(item.query ?? item.search, name, `buttons[${index}].query`);
  if (!label) {
    throw new Error(`${name}: ebayBuy.buttons[${index}] needs a nonempty label.`);
  }
  return { label, query, ...parseTcgplayerFields(item, name, `ebayBuy.buttons[${index}]`) };
}

export function normalizePrinting(value) {
  const text = clean(value).replace(/[_-]+/g, " ");
  if (!text) return "";
  if (/^1st\b|^first edition$/i.test(text)) return "1st Edition";
  if (/^shadowless$/i.test(text)) return "Shadowless";
  if (/^unlimited$/i.test(text)) return "Unlimited";
  return text;
}

export function isFirstOrShadowlessPrinting(value) {
  const printing = normalizePrinting(value).toLowerCase();
  return printing === "1st edition" || printing === "shadowless";
}

export function isUnlimitedPrinting(value) {
  return normalizePrinting(value).toLowerCase() === "unlimited";
}

/** Never attach an Unlimited product to a 1st Edition or Shadowless page, or the reverse. */
export function tcgplayerExactIdAllowed(productPrinting, pagePrinting) {
  if (!pagePrinting) return true;
  if (isFirstOrShadowlessPrinting(pagePrinting) && isUnlimitedPrinting(productPrinting)) return false;
  if (isUnlimitedPrinting(pagePrinting) && isFirstOrShadowlessPrinting(productPrinting)) return false;
  return true;
}

/** Edition mentioned on a buy button, so an Unlimited product is not used for 1st Edition or Shadowless listings. */
export function inferButtonPrinting(button) {
  if (!button) return "";
  if (button.pagePrinting) return normalizePrinting(button.pagePrinting);
  const text = `${clean(button.label)} ${clean(button.query)}`;
  if (/\bshadowless\b/i.test(text)) return "Shadowless";
  if (/\b1st edition\b|\bfirst edition\b/i.test(text)) return "1st Edition";
  if (/\bunlimited\b/i.test(text)) return "Unlimited";
  return "";
}

export function tcgplayerPagePrinting(button, config) {
  return normalizePrinting(button?.pagePrinting || inferButtonPrinting(button) || config?.pagePrinting);
}

export function tcgplayerHasExactId(button, config) {
  if (!tcgplayerExactIdAllowed(button?.tcgplayerPrinting || config?.tcgplayerPrinting, tcgplayerPagePrinting(button, config))) {
    return false;
  }
  const url = button?.tcgplayerUrl || config?.tcgplayerUrl;
  const id = button?.tcgplayerProductId || config?.tcgplayerProductId;
  return Boolean((url && tcgplayerCanonicalUrl(url)) || (id && tcgplayerCanonicalUrl(id)));
}

export function shortenCardName(value) {
  return clean(value)
    .replace(/\s+/g, " ")
    .replace(/\b(base set(?:\s*2)?|jungle|fossil|team rocket|evolving skies|gym heroes|gym challenge|neo genesis)\b/gi, " ")
    .replace(/\d+\s*\/\s*\d+/g, " ")
    .replace(/\b(?:19|20)\d{2}\b/g, " ")
    .replace(/\b(?:pokemon|pokémon|holo(?:foil)?|reverse holo|unlimited|shadowless|1st edition|first edition|psa|bgs|cgc|sgc|raw|listings?|current)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tcgplayerCardName(button, config) {
  const explicit = clean(button?.tcgplayerName || config?.tcgplayerName);
  if (explicit) return shortenCardName(explicit) || explicit.replace(/\s*\([^)]*\)\s*$/, "").replace(/\s+/g, " ").trim();
  // Prefer the article card query, not a grade- or edition-specific eBay button query.
  const fromConfig = shortenCardName(config?.raw);
  if (fromConfig) return fromConfig;
  return shortenCardName(button?.query || button?.label || "");
}

/** Search fallback stays generic. An exact product that is one printing names that printing. */
export function tcgplayerButtonLabel(button, config) {
  if (!tcgplayerHasExactId(button, config)) return "Buy on TCGplayer";
  const printing = normalizePrinting(button?.tcgplayerPrinting || config?.tcgplayerPrinting);
  const name = tcgplayerCardName(button, config);
  if (printing && name) return `${printing} ${name} on TCGplayer`;
  if (printing) return `${printing} on TCGplayer`;
  return "Buy on TCGplayer";
}

/** Exact product URL when we can map it; otherwise a TCGplayer search for the card. */
export function tcgplayerDestination(button, config) {
  const query = clean(button?.query || config?.raw || button?.label || "").replace(/\s+/g, " ");
  if (!tcgplayerHasExactId(button, config)) return tcgplayerSearchUrl(query);
  const url = button?.tcgplayerUrl || config?.tcgplayerUrl;
  const id = button?.tcgplayerProductId || config?.tcgplayerProductId;
  if (url) return tcgplayerCanonicalUrl(url) || url;
  if (id) return tcgplayerCanonicalUrl(id);
  return tcgplayerSearchUrl(query);
}

export function tcgplayerBuyLink(button, tags, config, env = process.env) {
  return buildTcgplayerLink(tcgplayerDestination(button, config), tags, env);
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

/** eBay search URL plus EPN wrap, always marked as a sponsored link.
 *  `tags` may be a legacy placement string (used as the full customid) or
 *  `{ slug, position }` which sets customid=<slug>-<position>.
 */
export function ebayBuyLink(query, tags, env = process.env) {
  const q = clean(query).replace(/\s+/g, " ");
  let result = ebayLink(q, env);
  if (tags && typeof tags === "object") {
    result = withAffiliateTags(result, tags);
  } else {
    result = withEbayPlacement(result, tags);
  }
  return {
    href: result.href,
    affiliate: result.affiliate,
    rel: AFFILIATE_REL,
    query: q,
    slug: result.slug || "",
    position: result.position || (typeof tags === "string" ? tags : ""),
  };
}

const LIVE_EBAY_TOKEN_LINK = /\[([^\]]+)\]\(\{\{\s*EBAY:(?!_SOLD)([^}]+)\s*\}\}\)/gi;

function normalizeQuery(value) {
  return clean(value).replace(/\s+/g, " ");
}

/** Visible label for a generic "live listings" link, using the list-item prefix when present. */
export function buttonLabelForToken(label, query, line) {
  const rawLabel = normalizeGradeLabel(label);
  if (rawLabel && !GENERIC_BUTTON_LABEL.test(rawLabel)) return rawLabel;
  const prefix = (line || "").match(/^\s*[-*]\s+(?:\*\*)?(.+?)(?:\*\*)?\s*:/) ;
  if (prefix) {
    const fromList = normalizeGradeLabel(prefix[1]);
    if (fromList) return fromList;
  }
  return rawLabel || normalizeQuery(query);
}

/**
 * Live {{EBAY:query}} Markdown links in article source (not {{EBAY_SOLD:...}}).
 * First unique query wins. Generic labels borrow the surrounding list label.
 */
export function extractEbayBuyTokens(markdown) {
  const buttons = [];
  const seen = new Set();
  for (const line of String(markdown || "").split(/\r?\n/)) {
    LIVE_EBAY_TOKEN_LINK.lastIndex = 0;
    let match;
    while ((match = LIVE_EBAY_TOKEN_LINK.exec(line))) {
      const query = normalizeQuery(match[2]);
      const key = query.toLowerCase();
      if (!query || seen.has(key)) continue;
      seen.add(key);
      buttons.push({ label: buttonLabelForToken(match[1], query, line), query });
    }
  }
  return buttons;
}

/**
 * Buttons for the Buy on eBay box: article {{EBAY:...}} tokens by default,
 * with frontmatter buttons overriding or (when not replace) supplementing them.
 * raw/graded frontmatter is a fallback only when the article has no live tokens.
 */
export function resolveBuyButtons(config, markdown) {
  if (!config || config.off) return [];
  const fromArticle = extractEbayBuyTokens(markdown);
  const fromMatter = Array.isArray(config.buttons) ? config.buttons : [];
  if (config.replace) return fromMatter;
  const merged = [];
  const seen = new Set();
  const add = (button) => {
    const key = normalizeQuery(button.query).toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    merged.push({ label: button.label, query: normalizeQuery(button.query) });
  };
  fromMatter.forEach(add);
  fromArticle.forEach(add);
  if (!merged.length) {
    if (config.raw) add({ label: "Shop raw copies", query: config.raw });
    if (config.graded) add({ label: "Shop graded copies", query: config.graded });
  }
  return merged;
}

function tableHeaderCells(line) {
  return line.split("|").slice(1, -1).map((cell) => normalizeGradeLabel(cell));
}

function isFenceOrHeading(line) {
  return /^#{1,6}\s/.test(line) || /^```/.test(line.trim());
}

/** A sold-price or grade-price table, not a product-contents or sources table. */
export function isMainPriceTable(headers) {
  const labels = (headers || []).map((header) => normalizeGradeLabel(header));
  if (labels.length < 2) return false;
  if (labels.some((header) => SOURCE_HEADER.test(header))) return false;
  return labels.some((header) => PRICE_HEADER.test(header));
}

function firstPriceTableEnd(lines) {
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (isFenceOrHeading(line) && /^```/.test(line.trim())) {
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i].trim())) i += 1;
      i += 1;
      continue;
    }
    if (/^\s*\|/.test(line) && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1].replace(/\|/g, "|"))) {
      const headers = tableHeaderCells(line);
      let end = i + 1;
      while (end + 1 < lines.length && /^\s*\|/.test(lines[end + 1])) end += 1;
      if (isMainPriceTable(headers)) return end;
      i = end + 1;
      continue;
    }
    i += 1;
  }
  return -1;
}

function isDisclosureLine(line) {
  return DISCLOSURE_LINE.test(normalizeGradeLabel(line));
}

/**
 * Split the body so a Buy on eBay box can sit under the commission line
 * and again after the main price table.
 */
export function splitBuyBoxSlots(content) {
  const lines = String(content || "").split(/\r?\n/);
  let i = 0;
  while (i < lines.length && !lines[i].trim()) i += 1;
  let disclosureEnd = i;
  if (i < lines.length && isDisclosureLine(lines[i])) {
    disclosureEnd = i + 1;
    if (disclosureEnd < lines.length && !lines[disclosureEnd].trim()) disclosureEnd += 1;
  }
  const disclosure = lines.slice(0, disclosureEnd).join("\n").trim();
  const after = lines.slice(disclosureEnd);
  const tableEnd = firstPriceTableEnd(after);
  if (tableEnd < 0) {
    return { disclosure, mid: after.join("\n").replace(/^\s*\n/, ""), rest: "", afterTable: false };
  }
  const mid = after.slice(0, tableEnd + 1).join("\n").trim();
  const rest = after.slice(tableEnd + 1).join("\n").replace(/^\s*\n/, "");
  return { disclosure, mid, rest, afterTable: true };
}
