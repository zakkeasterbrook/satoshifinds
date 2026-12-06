import { AFFILIATE_REL, ebaySoldLink, withAffiliateTags } from "./affiliates-core.mjs";
import { ebayBuyLink, tcgplayerBuyLink } from "./ebay-buy.mjs";
import { PAID_LINK_LINE } from "./article-buy.mjs";

export { PAID_LINK_LINE };
export const RECORD_POSITION = "record";
export const SET_POSITION = "set";

function productId(value) {
  if (value === undefined || value === null || value === "") return undefined;
  const id = String(value).trim();
  return /^\d+$/.test(id) ? id : undefined;
}

/** Compact eBay + TCGplayer links for a card record or a set page. */
export function recordBuyLinks({ query, slug, position, tcgplayerProductId } = {}, env = process.env) {
  const q = String(query || "").replace(/\s+/g, " ").trim();
  const tags = { slug, position };
  const buy = ebayBuyLink(q, tags, env);
  const soldResult = withAffiliateTags(ebaySoldLink(q, env), { slug, position: `${position}-sold` });
  const sold = { href: soldResult.href, affiliate: soldResult.affiliate, rel: AFFILIATE_REL };
  const tcg = tcgplayerBuyLink({ query: q, tcgplayerProductId: productId(tcgplayerProductId) }, tags, undefined, env);
  return { buy, sold, tcgplayer: tcg, position, slug, query: q };
}
