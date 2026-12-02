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
    network: "BCW Affiliate Program",
    envVar: "NEXT_PUBLIC_BCW_AFFILIATE_ID",
    defaultUrl: "https://www.bcwsupplies.com/",
  },
  ultrapro: {
    key: "ultrapro",
    name: "Ultra PRO",
    network: "Ultra PRO affiliate program",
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
  if (id) {
    params.set("mkcid", "1");
    params.set("mkrid", "711-53200-19255-0");
    params.set("siteid", "0");
    params.set("campid", id);
    params.set("toolid", "10001");
    params.set("mkevt", "1");
  }
  return {
    href: `https://www.ebay.com/sch/i.html?${params.toString()}`,
    affiliate: Boolean(id),
    program: "ebay",
  };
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

function wrapBcw(destination, id) {
  if (isHttpsUrl(id)) {
    const acc = new URL(id).searchParams.get("acc");
    if (acc) return appendParams(destination, { acc });
    return wrapTrackingBase(id, destination, trackingParamForBase(id));
  }
  return appendParams(destination, { acc: id });
}

function wrapUltrapro(destination, id) {
  if (isHttpsUrl(id)) {
    return wrapTrackingBase(id, destination, trackingParamForBase(id));
  }
  return appendParams(destination, { ref: id });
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
  const href = id ? WRAPPERS[key](dest, id) : dest;
  const affiliate = Boolean(id) && (key !== "amazon" || isAmazonHost(dest));
  return {
    href,
    affiliate,
    program: key,
    rel: affiliate ? AFFILIATE_REL : "noopener",
  };
}

const PLACEHOLDER = /\{\{([^{}]+)\}\}/g;
const AFFILIATE_TOKEN = /^AFFILIATE:([A-Za-z]+)(?::(https:\/\/[^}]+))?$/i;
const EBAY_TOKEN = /^EBAY:(.*)$/i;

/**
 * Replace {{AFFILIATE:PROGRAM}}, {{AFFILIATE:PROGRAM:https://...}}, and
 * {{EBAY:search terms}} in Markdown. Returns the rewritten source and the
 * hrefs that came from placeholders. Unknown or malformed tokens throw.
 */
export function resolveAffiliatePlaceholders(markdown, options = {}) {
  const env = options.env ?? process.env;
  const source = options.source ?? "content";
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
        const result = buildAffiliateLink(key, dest, env);
        urls.push(result.href);
        return result.href;
      } catch (error) {
        errors.push(`${source}: ${error.message} in ${full}`);
        return full;
      }
    }

    const ebay = EBAY_TOKEN.exec(trimmed);
    if (ebay) {
      const query = ebay[1].trim();
      if (!query) {
        errors.push(`${source}: ${full} is missing search terms. Use {{EBAY:search terms}}.`);
        return full;
      }
      const result = ebayLink(query, env);
      urls.push(result.href);
      return result.href;
    }

    if (/^AFFILIATE:/i.test(trimmed) || /^EBAY$/i.test(trimmed) || /^EBAY:/i.test(trimmed)) {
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
