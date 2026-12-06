/**
 * Affiliate link builders and blog placeholder resolution.
 * Imported by src/lib/affiliates.ts (the public API) and by Node tests.
 * Never hardcode partner IDs — every program reads its NEXT_PUBLIC_* env var
 * and falls back to a plain destination URL when that var is blank.
 */

export const AFFILIATE_REL = "sponsored nofollow noopener";

export const PROGRAM_KEYS = ["ebay", "bcw", "ultrapro", "tcgplayer", "buyee", "amazon"];

/** Human-readable names for error messages and the disclosure page. */
export const PROGRAMS = {
  ebay: {
    key: "ebay",
    name: "eBay",
    network: "eBay Partner Network",
    envVar: "NEXT_PUBLIC_EBAY_CAMPAIGN_ID",
    defaultUrl: "https://www.ebay.com/",
  },
  bcw: {
    key: "bcw",
    name: "BCW Supplies",
    network: "ShareASale",
    envVar: "NEXT_PUBLIC_BCW_AFFILIATE_ID",
    defaultUrl: "https://www.bcwsupplies.com/",
  },
  ultrapro: {
    key: "ultrapro",
    name: "Ultra PRO",
    network: "Refersion",
    envVar: "NEXT_PUBLIC_ULTRAPRO_AFFILIATE_ID",
    defaultUrl: "https://ultrapro.com/",
  },
  tcgplayer: {
    key: "tcgplayer",
    name: "TCGplayer",
    network: "Impact",
    envVar: "NEXT_PUBLIC_TCGPLAYER_IMPACT_ID",
    defaultUrl: "https://www.tcgplayer.com/",
  },
  buyee: {
    key: "buyee",
    name: "Buyee",
    network: "Indoleads",
    envVar: "NEXT_PUBLIC_BUYEE_INDOLEADS_ID",
    defaultUrl: "https://buyee.jp/",
  },
  amazon: {
    key: "amazon",
    name: "Amazon",
    network: "Amazon Associates",
    envVar: "NEXT_PUBLIC_AMAZON_ASSOCIATES_TAG",
    defaultUrl: "https://www.amazon.com/",
  },
};

const clean = (value) => (value == null ? "" : String(value)).trim();

export function normalizeProgramKey(value) {
  const key = clean(value).toLowerCase();
  return PROGRAM_KEYS.includes(key) ? key : null;
}

export function programId(program, env = process.env) {
  const def = PROGRAMS[program];
  if (!def) return "";
  return clean(env[def.envVar]);
}

const TRUTHY = new Set(["true", "1", "yes", "on"]);
const FALSY = new Set(["false", "0", "no", "off"]);

/**
 * Whether a program may render as an affiliate link.
 * NEXT_PUBLIC_<PROGRAM>_AFFILIATE_APPROVED=true|false overrides everything.
 * Otherwise the program is approved if it appears in
 * NEXT_PUBLIC_AFFILIATE_APPROVED (comma-separated keys).
 * eBay is approved by default unless explicitly turned off.
 */
export function isProgramApproved(program, env = process.env) {
  const key = normalizeProgramKey(program);
  if (!key) return false;
  const per = clean(env[`NEXT_PUBLIC_${key.toUpperCase()}_AFFILIATE_APPROVED`]).toLowerCase();
  if (FALSY.has(per)) return false;
  if (TRUTHY.has(per)) return true;
  const listed = clean(env.NEXT_PUBLIC_AFFILIATE_APPROVED)
    .split(/[,\s]+/)
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  if (listed.includes(key)) return true;
  return key === "ebay";
}

function isHttpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

function appendParams(urlString, params) {
  const url = new URL(urlString);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return url.toString();
}

function wrapTrackingBase(base, destination, param) {
  const url = new URL(base);
  url.searchParams.set(param, destination);
  return url.toString();
}

function trackingParamForBase(base) {
  let host = "";
  try {
    host = new URL(base).hostname;
  } catch {
    host = "";
  }
  if (host.includes("shareasale")) return "urllink";
  if (host.includes("pxf.io") || host.includes("sjv.io") || host.includes("impact")) return "u";
  return "url";
}

function isAmazonHost(urlString) {
  try {
    const host = new URL(urlString).hostname.replace(/^www\./, "");
    return host === "amazon.com" || host.endsWith(".amazon.com") || /^amazon\.[a-z.]+$/i.test(host);
  } catch {
    return false;
  }
}

/**
 * eBay search link. Same contract as the original monetization.ebayLink helper:
 * { href, affiliate }. A campaign ID turns it into an eBay Partner Network link.
 */
export function ebayLink(query, env = process.env) {
  const params = new URLSearchParams({ _nkw: String(query || "").replace(/\s+/g, " ").trim() });
  const id = clean(env.NEXT_PUBLIC_EBAY_CAMPAIGN_ID);
  const affiliate = Boolean(id) && isProgramApproved("ebay", env);
  if (affiliate) {
    params.set("mkcid", "1");
    params.set("mkrid", "711-53200-19255-0");
    params.set("siteid", "0");
    params.set("campid", id);
    params.set("toolid", "10001");
    params.set("mkevt", "1");
  }
  return {
    href: `https://www.ebay.com/sch/i.html?${params.toString()}`,
    affiliate,
    program: "ebay",
    rel: affiliate ? AFFILIATE_REL : "noopener",
  };
}

/** A sold-result comparison is a different destination from available stock. */
export function ebaySoldLink(query, env = process.env) {
  const result = ebayLink(query, env);
  const url = new URL(result.href);
  url.searchParams.set("LH_Sold", "1");
  url.searchParams.set("LH_Complete", "1");
  url.searchParams.set("_sop", "13");
  return { ...result, href: url.href };
}

/** Stable editorial placement, never a visitor identifier. EPN supports customid. */
export function withEbayPlacement(result, placement) {
  if (!result.affiliate || result.program !== "ebay") return result;
  const customId = String(placement || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 160);
  if (!customId) return result;
  const url = new URL(result.href);
  if (!url.searchParams.has("customid")) url.searchParams.set("customid", customId);
  return { ...result, href: url.href };
}

function wrapEbay(destination, id) {
  return appendParams(destination, {
    mkcid: "1",
    mkrid: "711-53200-19255-0",
    siteid: "0",
    campid: id,
    toolid: "10001",
    mkevt: "1",
  });
}

// ShareASale custom/deep links: https://www.shareasale.com/r.cfm?u=&m=&urllink=
// Official Custom Link tool: https://help.shareasale.com/hc/en-us/articles/5375809991959-Best-Practices-for-Custom-Linking
// Parameter anatomy (u, m, optional b) on r.cfm:
// https://www.amnavigator.com/blog/2012/09/03/anatomy-of-shareasale-affiliate-links-and-how-to-set-one-up/
function shareasaleUrlLink(destination) {
  return String(destination).replace(/^https?:\/\//i, "");
}

function wrapBcw(destination, id, env = process.env) {
  if (isHttpsUrl(id)) {
    const host = new URL(id).hostname.replace(/^www\./, "");
    if (host === "shareasale.com" || host.endsWith(".shareasale.com")) {
      return wrapTrackingBase(id, shareasaleUrlLink(destination), "urllink");
    }
  }
  const merchant = clean(env.NEXT_PUBLIC_BCW_SHAREASALE_MERCHANT_ID);
  if (!merchant) return destination;
  const params = new URLSearchParams({
    u: id,
    m: merchant,
    urllink: shareasaleUrlLink(destination),
  });
  const banner = clean(env.NEXT_PUBLIC_BCW_SHAREASALE_BANNER_ID);
  if (banner) params.set("b", banner);
  return `https://www.shareasale.com/r.cfm?${params.toString()}`;
}

// Refersion deep links append rfsn= to the destination.
// See https://support.refersion.com/en/articles/1064016-how-to-create-and-use-referral-links
// (https://www.yourdomain.com?rfsn=123456.abc123) and
// https://support.refersion.com/en/articles/64380-what-are-subids
function wrapUltrapro(destination, id) {
  let rfsn = id;
  if (isHttpsUrl(id)) {
    rfsn = new URL(id).searchParams.get("rfsn") || "";
    if (!rfsn) return destination;
  }
  return appendParams(destination, { rfsn });
}

function wrapTcgplayer(destination, id) {
  let base;
  if (isHttpsUrl(id)) {
    base = id;
  } else if (id.includes("/c/")) {
    base = id.startsWith("/") ? `https://tcgplayer.pxf.io${id}` : `https://tcgplayer.pxf.io/${id.replace(/^\/+/, "")}`;
  } else {
    base = `https://tcgplayer.pxf.io/c/${id}`;
  }
  return wrapTrackingBase(base, destination, "u");
}

function wrapBuyee(destination, id) {
  if (isHttpsUrl(id)) {
    return wrapTrackingBase(id, destination, "url");
  }
  return appendParams(destination, { aff_id: id });
}

function wrapAmazon(destination, id) {
  if (isAmazonHost(destination)) {
    return appendParams(destination, { tag: id });
  }
  return destination;
}

const WRAPPERS = {
  ebay: wrapEbay,
  bcw: wrapBcw,
  ultrapro: wrapUltrapro,
  tcgplayer: wrapTcgplayer,
  buyee: wrapBuyee,
  amazon: wrapAmazon,
};

/**
 * Build a link for a program. When the program's env var is missing, returns
 * the plain destination (or the program's default landing page).
 * An unapproved program also returns a plain link, even if its ID is set.
 */
export function buildAffiliateLink(programKey, destination, env = process.env) {
  const key = normalizeProgramKey(programKey);
  if (!key) {
    const allowed = PROGRAM_KEYS.map((item) => item.toUpperCase()).join(", ");
    throw new Error(`Unknown affiliate program "${programKey}". Valid keys (case-insensitive): ${allowed}.`);
  }
  const dest = clean(destination) || PROGRAMS[key].defaultUrl;
  if (!isHttpsUrl(dest)) {
    throw new Error(`Affiliate destination for ${key.toUpperCase()} must be an https URL. Received: ${dest}`);
  }
  const id = programId(key, env);
  const approved = isProgramApproved(key, env);
  const href = id && approved ? WRAPPERS[key](dest, id, env) : dest;
  const affiliate = Boolean(id) && approved && href !== dest;
  return {
    href,
    affiliate,
    program: key,
    rel: affiliate ? AFFILIATE_REL : "noopener",
  };
}


/** True for www.ebay.com, help.ebay.com, and other ebay.com hosts. */
export function isEbayComUrl(value) {
  try {
    const host = new URL(value).hostname.replace(/^www\./, "").toLowerCase();
    return host === "ebay.com" || host.endsWith(".ebay.com");
  } catch {
    return false;
  }
}

/** The Satoshi Finds storefront (ebay.com/inf/...) stays untagged, URL unchanged. */
export function isEbayStorefrontUrl(value) {
  if (!isEbayComUrl(value)) return false;
  try {
    const path = new URL(value).pathname;
    return path === "/inf" || path.startsWith("/inf/");
  } catch {
    return false;
  }
}

/**
 * Route an eBay URL through the Partner Network helper.
 * Storefront /inf/ links are left alone. Other ebay.com links get campid when
 * the campaign ID is set. Already-tagged links keep their destination and
 * receive the configured campid.
 */
export function affiliateEbayLink(destination, placement, env = process.env) {
  const href = clean(destination);
  if (!isEbayComUrl(href) || isEbayStorefrontUrl(href)) {
    return { href, affiliate: false, program: "ebay", rel: "noopener noreferrer", skipped: true };
  }
  const result = withEbayPlacement(buildAffiliateLink("ebay", href, env), placement);
  return { ...result, skipped: false };
}

const FENCE = /^(```|~~~)/;

/**
 * Rewrite ebay.com links in Markdown (link hrefs, autolinks, and bare URLs)
 * the same way the article renderer does. Code fences are left untouched.
 */
export function rewriteEbayUrlsInMarkdown(markdown, placement, env = process.env) {
  const lines = String(markdown ?? "").split("\n");
  let inFence = false;
  const out = lines.map((line) => {
    if (FENCE.test(line.trim())) {
      inFence = !inFence;
      return line;
    }
    if (inFence) return line;
    return rewriteEbayUrlsInLine(line, placement, env);
  });
  return out.join("\n");
}

function rewriteEbayUrlsInLine(line, placement, env) {
  // Markdown links and angle autolinks: ...](https://www.ebay.com/...) or <https://www.ebay.com/...>
  let result = line.replace(/(\[[^\]]*\]\(|<)(https?:\/\/[^)\s>]+)([)>])/g, (full, open, url, close) => {
    if (!isEbayComUrl(url)) return full;
    return `${open}${affiliateEbayLink(url, placement, env).href}${close}`;
  });
  // Bare URLs not already inside a link or angle bracket.
  result = result.replace(/(^|[^(\]<])(https?:\/\/[^\s<)]+)/g, (full, prefix, url) => {
    const trimmed = url.replace(/[.,;:!?)]+$/, "");
    const trail = url.slice(trimmed.length);
    if (!isEbayComUrl(trimmed)) return full;
    return `${prefix}${affiliateEbayLink(trimmed, placement, env).href}${trail}`;
  });
  return result;
}

/** hrefs that will appear in rendered article HTML after placeholder resolution and EPN wrapping. */
export function renderedEbayHrefs(markdown, options = {}) {
  const env = options.env ?? process.env;
  const source = options.source ?? "content";
  const placement = options.placement ?? "";
  const resolved = resolveAffiliatePlaceholders(markdown, { env, source, placement });
  const rewritten = rewriteEbayUrlsInMarkdown(resolved.content, placement, env);
  const hrefs = [];
  const seen = new Set();
  const add = (url) => {
    if (!isEbayComUrl(url) || seen.has(url)) return;
    seen.add(url);
    hrefs.push(url);
  };
  let inFence = false;
  for (const line of rewritten.split("\n")) {
    if (FENCE.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    for (const match of line.matchAll(/\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g)) add(match[1]);
    for (const match of line.matchAll(/<(https?:\/\/[^>\s]+)>/g)) add(match[1]);
    for (const match of line.matchAll(/(^|[^(\]<])(https?:\/\/[^\s<)]+)/g)) {
      add(match[2].replace(/[.,;:!?)]+$/, ""));
    }
  }
  return hrefs;
}

const PLACEHOLDER = /\{\{([^{}]+)\}\}/g;
const AFFILIATE_TOKEN = /^AFFILIATE:([A-Za-z]+)(?::(https:\/\/[^}]+))?$/i;
const EBAY_TOKEN = /^EBAY:(.*)$/i;
const EBAY_SOLD_TOKEN = /^EBAY_SOLD:(.*)$/i;

/**
 * Replace {{AFFILIATE:PROGRAM}}, {{AFFILIATE:PROGRAM:https://...}}, and
 * {{EBAY:search terms}} in Markdown. Returns the rewritten source and the
 * hrefs of placeholders that resolved to a real affiliate link (approved and
 * ID present). Unknown or malformed tokens throw.
 */
export function resolveAffiliatePlaceholders(markdown, options = {}) {
  const env = options.env ?? process.env;
  const source = options.source ?? "content";
  const placement = options.placement ?? "";
  const text = String(markdown ?? "");
  const urls = [];
  const errors = [];

  const content = text.replace(PLACEHOLDER, (full, inner) => {
    const trimmed = String(inner).trim();

    const aff = AFFILIATE_TOKEN.exec(trimmed);
    if (aff) {
      const program = aff[1];
      const dest = aff[2];
      const key = normalizeProgramKey(program);
      if (!key) {
        const allowed = PROGRAM_KEYS.map((item) => item.toUpperCase()).join(", ");
        errors.push(`${source}: unknown affiliate program "${program}" in ${full}. Valid keys (case-insensitive): ${allowed}.`);
        return full;
      }
      try {
        const result = withEbayPlacement(buildAffiliateLink(key, dest, env), placement);
        if (result.affiliate) urls.push(result.href);
        return result.href;
      } catch (error) {
        errors.push(`${source}: ${error.message} in ${full}`);
        return full;
      }
    }

    const sold = EBAY_SOLD_TOKEN.exec(trimmed);
    const ebay = sold || EBAY_TOKEN.exec(trimmed);
    if (ebay) {
      const query = ebay[1].trim();
      if (!query) {
        errors.push(`${source}: ${full} is missing search terms. Use {{EBAY:search terms}}.`);
        return full;
      }
      const result = withEbayPlacement(sold ? ebaySoldLink(query, env) : ebayLink(query, env), placement ? `${placement}-${sold ? "sold" : "active"}` : "");
      if (result.affiliate) urls.push(result.href);
      return result.href;
    }

    if (/^AFFILIATE:/i.test(trimmed) || /^EBAY(?:_SOLD)?(?::|$)/i.test(trimmed)) {
      errors.push(
        `${source}: invalid affiliate placeholder ${full}. Use {{AFFILIATE:PROGRAM}}, {{AFFILIATE:PROGRAM:https://example.com/path}}, or {{EBAY:search terms}}.`,
      );
      return full;
    }

    return full;
  });

  if (errors.length) {
    throw new Error(errors.join("\n"));
  }

  return {
    content,
    urls: [...new Set(urls)],
    hasAffiliates: urls.length > 0,
  };
}
