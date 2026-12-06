// Buy-button routing for /sets pages. Config-driven eBay templates follow
// Shop's set-guide routing spec; TCGplayer uses exact product IDs when known.
import fs from "node:fs";
import path from "node:path";
import {
  AFFILIATE_REL,
  affiliateLinkAttrs,
  buildAffiliateLink,
  buildTcgplayerLink,
  normalizeAffiliateToken,
  tcgplayerSearchUrl,
  withAffiliateTags,
} from "./affiliates-core.mjs";

export const EBAY_CARD_CATEGORY = "183454";
export const EBAY_SEALED_CATEGORY = "261044";
export const SET_GUIDE_STOREFRONT_SEALED = "https://www.ebay.com/inf/satoshifinds/collections/163427254285";
export const CARD_IMAGE_CREDIT = "Card image: © The Pokémon Company / Nintendo, via pokemontcg.io";

const RAW_EXCLUSIONS = `-psa -cgc -bgs -sgc -graded -proxy -custom -lot -reprint -orica -digital -"tcg live" -japanese -korean`;
const ETB_EXCLUSIONS = `-"pokemon center" -empty -"box only" -"no cards" -sleeves -opened -lot -mystery -custom -case`;
const BOX_EXCLUSIONS = `-case -empty -opened -"booster pack" -"single pack" -mystery -repack -lot -japanese`;
const BUNDLE_EXCLUSIONS = `sealed -empty -opened -lot -mystery`;

const CARD_FLOOR = 0.4;
const SEALED_FLOOR = 0.55;

let officialMap;

function officialProductId(pokemontcgId) {
  if (!pokemontcgId) return null;
  if (!officialMap) {
    officialMap = new Map();
    const file = path.join(process.cwd(), "docs/TCGPLAYER-ID-MAP.json");
    if (fs.existsSync(file)) {
      try {
        const data = JSON.parse(fs.readFileSync(file, "utf8"));
        for (const row of data.exact || []) {
          if (row.pokemontcgId && row.productId) officialMap.set(String(row.pokemontcgId), String(row.productId));
        }
      } catch {
        officialMap = new Map();
      }
    }
  }
  return officialMap.get(String(pokemontcgId)) || null;
}

export function setGuidePageSlug(setSlug) {
  return `set-${normalizeAffiliateToken(setSlug)}`;
}

export function cardPosition(number) {
  return `card-${normalizeAffiliateToken(number)}`;
}

export function chasePosition(index) {
  return `chase-${Number(index) + 1}`;
}

export function printedNumber(number, printedTotal) {
  const raw = String(number || "").trim();
  if (!raw) return "";
  if (raw.includes("/") || !printedTotal) return raw;
  return `${raw}/${printedTotal}`;
}

export function tcgplayerProductIdForCard(card) {
  return officialProductId(card?.id) || (card?.tcgplayerProductId != null ? String(card.tcgplayerProductId) : null);
}

export function floorPrice(market, ratio) {
  if (typeof market !== "number" || !Number.isFinite(market) || market <= 0) return null;
  const floor = Math.floor(market * ratio);
  return floor > 0 ? floor : null;
}

export function formatUsd(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export function formatPriceDate(iso) {
  const match = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function priceAttribution(price) {
  if (!price) return null;
  const source =
    price.source === "tcgcsv"
      ? "TCGplayer market, via tcgcsv.com"
      : price.source === "pokemontcg.io"
        ? "TCGplayer market, via pokemontcg.io"
        : price.source || "listed price";
  const date = formatPriceDate(price.date);
  return date ? `${source}, ${date}` : source;
}

function keywords(parts) {
  return parts.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

export function ebaySearchUrl({ nkw, sacat, condition, prefLoc = true, bin = true, sop = 12, udlo }) {
  const url = new URL("https://www.ebay.com/sch/i.html");
  url.searchParams.set("_nkw", nkw);
  if (sacat) url.searchParams.set("_sacat", String(sacat));
  if (bin) url.searchParams.set("LH_BIN", "1");
  if (condition) url.searchParams.set("LH_ItemCondition", String(condition));
  if (prefLoc) url.searchParams.set("LH_PrefLoc", "1");
  if (sop) url.searchParams.set("_sop", String(sop));
  if (udlo) url.searchParams.set("_udlo", String(udlo));
  return url.toString();
}

/** L1 is the default full template. L2–L4 drop filters when a search finds nothing. */
export function ebaySearchLadder(options) {
  const l1 = ebaySearchUrl(options);
  const l2 = ebaySearchUrl({
    ...options,
    prefLoc: false,
    udlo: undefined,
    nkw: String(options.nkw || "")
      .replace(/(?:\s+-"[^"]+")+/g, (match, offset) => (offset > 0 && (match.match(/-"/g) || []).length > 3 ? "" : match))
      .replace(/(?:\s+-[a-z0-9]+)+$/i, (tail) => {
        const terms = tail.trim().split(/\s+/);
        return terms.length > 3 ? ` ${terms.slice(0, 3).join(" ")}` : tail;
      }),
  });
  const l3 = ebaySearchUrl({
    nkw: options.coreNkw || options.nkw,
    sacat: options.sacat,
    bin: true,
    condition: options.condition,
    prefLoc: false,
    sop: 12,
  });
  const l4 = ebaySearchUrl({
    nkw: options.categoryNkw || options.coreNkw || options.nkw,
    sacat: options.sacat,
    bin: false,
    condition: undefined,
    prefLoc: false,
    sop: 12,
  });
  return { L1: l1, L2: l2, L3: l3, L4: l4, href: l1 };
}

export function ebayRawCardTarget({ name, number, setName, printedTotal, market }) {
  const printed = printedNumber(number, printedTotal);
  const core = keywords([name, printed, setName]);
  return ebaySearchLadder({
    nkw: keywords([core, RAW_EXCLUSIONS]),
    coreNkw: core,
    categoryNkw: keywords(["pokemon", setName]),
    sacat: EBAY_CARD_CATEGORY,
    condition: "4000",
    prefLoc: true,
    sop: 12,
    udlo: floorPrice(market, CARD_FLOOR),
  });
}

export function ebaySealedTarget({ setName, kind, market }) {
  const type = kind === "box" ? "Booster Box Pokemon" : kind === "bundle" ? "Booster Bundle" : "Elite Trainer Box";
  const exclusions = kind === "box" ? BOX_EXCLUSIONS : kind === "bundle" ? BUNDLE_EXCLUSIONS : ETB_EXCLUSIONS;
  const core = keywords([setName, type]);
  return ebaySearchLadder({
    nkw: keywords([core, exclusions]),
    coreNkw: core,
    categoryNkw: keywords(["pokemon", setName]),
    sacat: EBAY_SEALED_CATEGORY,
    condition: "1000",
    prefLoc: true,
    sop: 12,
    udlo: floorPrice(market, SEALED_FLOOR),
  });
}

export function tcgplayerCardTarget(card, setName) {
  const productId = tcgplayerProductIdForCard(card);
  if (productId) return { href: `https://www.tcgplayer.com/product/${productId}`, exact: true };
  return { href: tcgplayerSearchUrl(keywords([card?.name, card?.number, setName])), exact: false };
}

export function tcgplayerSealedTarget({ productId, setName, kind }) {
  if (productId) return { href: `https://www.tcgplayer.com/product/${productId}`, exact: true };
  const type = kind === "box" ? "Booster Box" : kind === "bundle" ? "Booster Bundle" : "Elite Trainer Box";
  const url = new URL("https://www.tcgplayer.com/search/pokemon/product");
  url.searchParams.set("productLineName", "pokemon");
  url.searchParams.set("q", keywords([setName, type]));
  url.searchParams.set("view", "grid");
  url.searchParams.set("ProductTypeName", "Sealed Products");
  return { href: url.toString(), exact: false };
}

function tagged(result, tags, env) {
  return withAffiliateTags(result, tags, env);
}

export function ebayAffiliate(targetUrl, tags, env = process.env) {
  return tagged(buildAffiliateLink("ebay", targetUrl, env), tags);
}

export function tcgplayerAffiliate(targetUrl, tags, env = process.env) {
  return tagged(buildTcgplayerLink(targetUrl, tags, env), tags);
}

/**
 * Phase 2 routing (TCGplayer is live): modern raw cards get TCGplayer primary
 * and an eBay text link. Sealed gets eBay primary and a TCGplayer text link,
 * plus the storefront hedge on sealed blocks.
 */
export function setGuideBuyLinks({ kind, item, setName, printedTotal, slug, position, env = process.env }) {
  const pageSlug = setGuidePageSlug(slug);
  const tags = { slug: pageSlug, position };
  const name = item?.name || setName;
  const market = item?.price?.market ?? item?.market ?? null;
  const cardItem = keywords([name, item?.number, setName]);

  if (kind === "card") {
    const ebay = ebayAffiliate(ebayRawCardTarget({ name: item.name, number: item.number, setName, printedTotal, market }).href, tags, env);
    const tcgTarget = tcgplayerCardTarget(item, setName);
    const tcg = tcgplayerAffiliate(tcgTarget.href, tags, env);
    return {
      pageSlug,
      position,
      item: cardItem,
      exactTcgplayer: tcgTarget.exact,
      primary: { ...tcg, retailer: "tcgplayer", label: "Buy on TCGplayer" },
      secondary: { ...ebay, retailer: "ebay", label: "Search eBay listings" },
      attrs: {
        primary: affiliateLinkAttrs({ retailer: "tcgplayer", item: cardItem, position, slug: pageSlug }),
        secondary: affiliateLinkAttrs({ retailer: "ebay", item: cardItem, position, slug: pageSlug }),
      },
      rel: AFFILIATE_REL,
      disclosure: "Paid link. We may earn a commission.",
    };
  }

  const sealedKind = kind === "box" || kind === "bundle" ? kind : "etb";
  const ebay = ebayAffiliate(ebaySealedTarget({ setName, kind: sealedKind, market }).href, tags, env);
  const tcgTarget = tcgplayerSealedTarget({ productId: item?.productId, setName, kind: sealedKind });
  const tcg = tcgplayerAffiliate(tcgTarget.href, tags, env);
  return {
    pageSlug,
    position,
    item: name,
    exactTcgplayer: tcgTarget.exact,
    primary: { ...ebay, retailer: "ebay", label: "Search eBay listings" },
    secondary: { ...tcg, retailer: "tcgplayer", label: "Buy on TCGplayer" },
    attrs: {
      primary: affiliateLinkAttrs({ retailer: "ebay", item: name, position, slug: pageSlug }),
      secondary: affiliateLinkAttrs({ retailer: "tcgplayer", item: name, position, slug: pageSlug }),
    },
    rel: AFFILIATE_REL,
    disclosure: "Paid link. We may earn a commission.",
    storefront: SET_GUIDE_STOREFRONT_SEALED,
  };
}

export const setGuideExclusions = { RAW_EXCLUSIONS, ETB_EXCLUSIONS, BOX_EXCLUSIONS, BUNDLE_EXCLUSIONS };
