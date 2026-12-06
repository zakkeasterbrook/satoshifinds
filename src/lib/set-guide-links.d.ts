export const EBAY_CARD_CATEGORY: string;
export const EBAY_SEALED_CATEGORY: string;
export const SET_GUIDE_STOREFRONT_SEALED: string;
export const CARD_IMAGE_CREDIT: string;

export function setGuidePageSlug(setSlug: string): string;
export function cardPosition(number: string | number): string;
export function chasePosition(index: number): string;
export function printedNumber(number: string | number | null | undefined, printedTotal?: number | null): string;
export function tcgplayerProductIdForCard(card: { id?: string; tcgplayerProductId?: number | string | null } | null | undefined): string | null;
export function floorPrice(market: number | null | undefined, ratio: number): number | null;
export function formatUsd(value: number | null | undefined): string | null;
export function formatPriceDate(iso: string | null | undefined): string | null;
export function priceAttribution(price: { source?: string; date?: string | null } | null | undefined): string | null;
export function ebaySearchUrl(options: Record<string, unknown>): string;
export function ebaySearchLadder(options: Record<string, unknown>): { L1: string; L2: string; L3: string; L4: string; href: string };
export function ebayRawCardTarget(options: Record<string, unknown>): { L1: string; L2: string; L3: string; L4: string; href: string };
export function ebaySealedTarget(options: Record<string, unknown>): { L1: string; L2: string; L3: string; L4: string; href: string };
export function tcgplayerCardTarget(card: unknown, setName: string): { href: string; exact: boolean };
export function tcgplayerSealedTarget(options: Record<string, unknown>): { href: string; exact: boolean };
export function ebayAffiliate(targetUrl: string, tags?: object, env?: object): { href: string; rel: string; affiliate: boolean; program: string };
export function tcgplayerAffiliate(targetUrl: string, tags?: object, env?: object): { href: string; rel: string; affiliate: boolean; program: string };

export type SetGuideBuyLinks = {
  pageSlug: string;
  position: string;
  item: string;
  exactTcgplayer: boolean;
  primary: { href: string; rel: string; affiliate: boolean; program: string; retailer: string; label: string };
  secondary: { href: string; rel: string; affiliate: boolean; program: string; retailer: string; label: string };
  attrs: { primary: Record<string, string>; secondary: Record<string, string> };
  rel: string;
  disclosure: string;
  storefront?: string;
};

export function setGuideBuyLinks(options: {
  kind: "card" | "etb" | "box" | "bundle";
  item?: unknown;
  setName: string;
  printedTotal?: number | null;
  slug: string;
  position: string;
  env?: NodeJS.ProcessEnv;
}): SetGuideBuyLinks;
