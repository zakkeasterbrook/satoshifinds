/**
 * Static "Buy on eBay" boxes for every blog article (no eBay API needed).
 *
 * Items come from, in order: the article's {{EBAY:...}} tokens (plus the
 * optional ebayBuy.buttons frontmatter), the optional ebayItems frontmatter,
 * and finally the article title. Every link is an eBay search wrapped by the
 * eBay Partner Network helper with a stable customid:
 *   active listings  -> customid blog-<slug>-active
 *   sold listings    -> customid blog-<slug>-sold   (LH_Sold=1&LH_Complete=1)
 *   storefront       -> customid blog-<slug>-storefront / site-header / ...
 */

import { AFFILIATE_REL, ebayLink, ebaySoldLink, normalizeAffiliateToken, numberedPosition, withAffiliateTags } from "./affiliates-core.mjs";
import { ebayBuyLink, extractEbayBuyTokens, firstPriceTableEnd, normalizeGradeLabel, resolveBuyButtons, tcgplayerBuyLink } from "./ebay-buy.mjs";

/** The owner's creator storefront (toolid 80008). Tagged with customid=<page-slug>-<position>. */
export const EBAY_STOREFRONT_URL = "https://ebay.com/inf/satoshifinds";

/**
 * Box variant -> button position name. Buy links use the name (hero, hero-2, ...),
 * sold-price links add "-sold" (hero-sold, ...). EPN customid = <page-slug>-<position>;
 * TCGplayer subId1 = <page-slug>, subId2 = <position>.
 */
export const BOX_POSITIONS = { top: "hero", intro: "intro", mid: "mid", end: "end" };
export const MAX_BUY_ITEMS = 6;
export const PAID_LINK_LINE = "Paid link. We may earn a commission.";

const clean = (value) => (value == null ? "" : String(value)).trim();
const normalizeQuery = (value) => clean(value).replace(/\s+/g, " ");

/**
 * The Satoshi Finds eBay creator storefront with EPN tracking
 * (customid=<page-slug>-<position>). Without a campaign ID it is the plain storefront.
 */
export function storefrontLink(tags = {}, env = process.env) {
  const id = clean(env.NEXT_PUBLIC_EBAY_CAMPAIGN_ID);
  const url = new URL(EBAY_STOREFRONT_URL);
  const slug = normalizeAffiliateToken(tags.slug);
  const position = normalizeAffiliateToken(tags.position);
  if (!id) return { href: url.href, affiliate: false, program: "ebay", rel: AFFILIATE_REL, slug, position };
  url.searchParams.set("mkcid", "1");
  url.searchParams.set("mkrid", "711-53200-19255-0");
  url.searchParams.set("siteid", "0");
  url.searchParams.set("campid", id);
  url.searchParams.set("toolid", "80008");
  url.searchParams.set("mkevt", "1");
  const tagged = withAffiliateTags({ href: url.href, affiliate: true, program: "ebay", rel: AFFILIATE_REL }, { slug, position });
  return { ...tagged, rel: AFFILIATE_REL };
}

/**
 * For one item at one box position: eBay buy, eBay sold-price check and
 * TCGplayer links, all tagged through the shared helpers.
 */
export function itemLinks(item, slug, variant, index = 0, config, env = process.env) {
  const base = numberedPosition(BOX_POSITIONS[variant] || variant, index);
  const soldBase = numberedPosition(`${BOX_POSITIONS[variant] || variant}-sold`, index);
  const buyTags = { slug, position: base };
  const buy = ebayBuyLink(item.query, buyTags, env);
  const soldResult = withAffiliateTags(ebaySoldLink(normalizeQuery(item.query), env), { slug, position: soldBase });
  const tcg = tcgplayerBuyLink(item, buyTags, config, env);
  return {
    position: base,
    soldPosition: soldBase,
    buy: { href: buy.href, affiliate: buy.affiliate, rel: AFFILIATE_REL },
    sold: { href: soldResult.href, affiliate: soldResult.affiliate, rel: AFFILIATE_REL },
    tcgplayer: { href: tcg.href, affiliate: tcg.affiliate, rel: AFFILIATE_REL },
  };
}

function requireText(value, name, field, max = 180) {
  if (typeof value !== "string" || !value.trim()) throw new Error(`${name}: ${field} must be a nonempty string.`);
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length > max) throw new Error(`${name}: ${field} must be at most ${max} characters.`);
  return text;
}

/** Optional `ebayItems: [{ label, query, image? }]` frontmatter. */
export function parseEbayItems(value, name = "frontmatter") {
  if (value === undefined || value === null || value === "") return [];
  if (!Array.isArray(value)) throw new Error(`${name}: ebayItems must be a list of { label, query, image } mappings.`);
  return value.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error(`${name}: ebayItems[${index}] must be a { label, query } mapping.`);
    }
    const unknown = Object.keys(item).filter((key) => !["label", "query", "image"].includes(key));
    if (unknown.length) throw new Error(`${name}: ebayItems[${index}] has unknown key "${unknown.join('", "')}". Use label, query and image.`);
    const label = requireText(item.label, name, `ebayItems[${index}].label`, 80);
    const query = requireText(item.query, name, `ebayItems[${index}].query`);
    let image;
    if (item.image !== undefined && item.image !== null && item.image !== "") {
      image = requireText(item.image, name, `ebayItems[${index}].image`, 300);
      if (!image.startsWith("/") || image.startsWith("//")) {
        throw new Error(`${name}: ebayItems[${index}].image must be a local path under /public, starting with /.`);
      }
    }
    return { label, query, ...(image ? { image } : {}) };
  });
}

const TITLE_TAIL = /\s+(?:(?:price|value|buying|collector'?s?|grading)\s+guide|guide|prices?(?:\s+by\s+grade)?|values?|by\s+grade|worth|explained)\s*$/i;

/** A search query from the article title: the part before the colon, without "price guide"-style tails. */
export function queryFromTitle(title) {
  let text = normalizeQuery(String(title || "").split(/[:?|]/)[0]);
  text = text.replace(/^(?:the|a|an)\s+/i, "");
  for (let i = 0; i < 3; i += 1) text = text.replace(TITLE_TAIL, "");
  return text.replace(/[,;.]+$/, "").trim();
}

/**
 * Items for the article's buy boxes, deduped by query, capped at MAX_BUY_ITEMS.
 * `ebayBuy: false` (parsed as { off: true }) turns the boxes off.
 */
export function resolveArticleItems({ ebayBuy, ebayItems = [], markdown = "", title = "" } = {}) {
  if (ebayBuy && ebayBuy.off) return [];
  const items = [];
  const seen = new Map();
  const add = (item) => {
    const query = normalizeQuery(item.query);
    const key = query.toLowerCase();
    if (!key) return;
    if (seen.has(key)) {
      const existing = seen.get(key);
      if (!existing.image && item.image) existing.image = item.image;
      return;
    }
    const entry = {
      label: normalizeGradeLabel(item.label) || query,
      query,
      ...(item.image ? { image: item.image } : {}),
      ...(item.tcgplayerUrl ? { tcgplayerUrl: item.tcgplayerUrl } : {}),
      ...(item.tcgplayerProductId ? { tcgplayerProductId: item.tcgplayerProductId } : {}),
    };
    seen.set(key, entry);
    items.push(entry);
  };
  const fromTokens = ebayBuy ? resolveBuyButtons(ebayBuy, markdown) : extractEbayBuyTokens(markdown);
  fromTokens.forEach(add);
  // Frontmatter items with an image should still lend it to a matching token item.
  ebayItems.forEach(add);
  if (!items.length && ebayBuy && !ebayBuy.off) {
    if (ebayBuy.raw) add({ label: "Raw copies", query: ebayBuy.raw });
    if (ebayBuy.graded) add({ label: "Graded copies", query: ebayBuy.graded });
  }
  if (!items.length) {
    const query = queryFromTitle(title);
    if (query) add({ label: query, query });
  }
  return items.slice(0, MAX_BUY_ITEMS);
}

const FENCE = /^(```|~~~)/;
const H2 = /^##\s/;
const DISCLOSURE = /^(?:\*|_)?\s*we may earn a commission\b/i;

function lineMeta(lines) {
  const inFence = [];
  let fence = false;
  for (const line of lines) {
    if (FENCE.test(line.trim())) {
      inFence.push(true);
      fence = !fence;
      continue;
    }
    inFence.push(fence);
  }
  return inFence;
}

/** True when a split before line i would not cut a fence, table or list. */
function safeSplit(lines, fence, i) {
  if (i <= 0 || i >= lines.length) return i === lines.length;
  if (fence[i] || fence[i - 1]) return false;
  const prev = lines[i - 1].trim();
  const next = lines[i].trim();
  if (prev && next) return H2.test(lines[i]);
  return true;
}

/**
 * Split an article body into three parts so the buy boxes sit after the
 * intro (first H2 or after paragraph 2, whichever comes first), in the middle
 * (after the main price table when it sits mid-article, otherwise the H2
 * nearest the halfway point) and at the end.
 */
export function splitArticleForBuyBoxes(content) {
  const lines = String(content || "").split(/\r?\n/);
  const fence = lineMeta(lines);
  let introEnd = lines.length;
  let paragraphs = 0;
  let inPara = false;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!fence[i] && H2.test(line)) {
      introEnd = i;
      break;
    }
    const text = line.trim();
    if (fence[i] || !text) {
      if (inPara) {
        inPara = false;
        if (paragraphs >= 2) {
          introEnd = i;
          break;
        }
      }
      continue;
    }
    if (!inPara && !/^#{1,6}\s/.test(line) && !DISCLOSURE.test(text)) {
      inPara = true;
      paragraphs += 1;
    }
  }
  const rest = lines.slice(introEnd);
  const restFence = fence.slice(introEnd);
  const sizeBefore = [];
  let total = 0;
  for (const line of rest) {
    sizeBefore.push(total);
    total += line.length + 1;
  }
  let midAt = -1;
  const tableEnd = firstPriceTableEnd(rest);
  if (tableEnd > 0 && tableEnd + 1 < rest.length) {
    const share = sizeBefore[tableEnd + 1] / Math.max(1, total);
    if (share >= 0.15 && share <= 0.8) midAt = tableEnd + 1;
  }
  if (midAt < 0) {
    let best = -1;
    let bestDistance = Infinity;
    for (let i = 1; i < rest.length; i += 1) {
      if (restFence[i] || !H2.test(rest[i])) continue;
      const distance = Math.abs(sizeBefore[i] - total / 2);
      if (distance < bestDistance) {
        best = i;
        bestDistance = distance;
      }
    }
    if (best > 0 && sizeBefore[best] / Math.max(1, total) <= 0.85) midAt = best;
  }
  if (midAt < 0) {
    // No usable heading: the blank line nearest the middle that is safe to cut at.
    let bestDistance = Infinity;
    for (let i = 1; i < rest.length; i += 1) {
      if (rest[i - 1].trim() !== "" || !safeSplit(rest, restFence, i)) continue;
      const distance = Math.abs(sizeBefore[i] - total / 2);
      if (distance < bestDistance) {
        midAt = i;
        bestDistance = distance;
      }
    }
  }
  const join = (part) => part.join("\n").trim();
  if (midAt < 0) return { intro: join(lines.slice(0, introEnd)), middle: join(rest), end: "" };
  return {
    intro: join(lines.slice(0, introEnd)),
    middle: join(rest.slice(0, midAt)),
    end: join(rest.slice(midAt)),
  };
}

/**
 * Insert "Check price on eBay" sold-listing links after live {{EBAY:...}}
 * links that have no sold link for the same query on the same line.
 * Runs on raw article Markdown, before placeholder resolution.
 */
export function addInlineSoldLinks(markdown) {
  let inFence = false;
  return String(markdown || "").split("\n").map((line) => {
    if (FENCE.test(line.trim())) {
      inFence = !inFence;
      return line;
    }
    if (inFence || !/\{\{\s*EBAY:/i.test(line) || /^\s*\|/.test(line)) return line;
    const soldOnLine = new Set();
    for (const m of line.matchAll(/\{\{\s*EBAY_SOLD:([^}]+)\}\}/gi)) soldOnLine.add(normalizeQuery(m[1]).toLowerCase());
    const added = new Set();
    return line.replace(/\[([^\]]+)\]\(\{\{\s*EBAY:(?!_SOLD)([^}]+)\}\}\)/gi, (full, _label, query) => {
      const key = normalizeQuery(query).toLowerCase();
      if (!key || soldOnLine.has(key) || added.has(key)) return full;
      added.add(key);
      return `${full} [Check price on eBay]({{EBAY_SOLD:${normalizeQuery(query)}}})`;
    });
  }).join("\n");
}
