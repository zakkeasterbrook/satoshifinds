import type { EbayBuyLink } from "./ebay-buy.mjs";

export const PAID_LINK_LINE: string;
export const RECORD_POSITION: "record";
export const SET_POSITION: "set";

export type RecordBuyPosition = "record" | "set";

export type RecordBuyLinks = {
  buy: EbayBuyLink;
  sold: { href: string; affiliate: boolean; rel: string };
  tcgplayer: { href: string; affiliate?: boolean; rel: string };
  position: RecordBuyPosition;
  slug: string;
  query: string;
};

export function recordBuyLinks(
  input: {
    query: string;
    slug: string;
    position: RecordBuyPosition;
    tcgplayerProductId?: string | number;
  },
  env?: Record<string, string | undefined>,
): RecordBuyLinks;
