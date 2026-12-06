import type { EbayBuyConfig } from "./ebay-buy.mjs";

export type ArticleBuyItem = { label: string; query: string; image?: string; tcgplayerUrl?: string; tcgplayerProductId?: string };
export type ArticleBuyLink = { href: string; affiliate: boolean; rel: string };

export const EBAY_STOREFRONT_URL: string;
export const MAX_BUY_ITEMS: number;
export const PAID_LINK_LINE: string;
export const BOX_POSITIONS: Record<"top" | "intro" | "mid" | "end", string>;
export function storefrontLink(tags?: { slug?: string; position?: string }, env?: Record<string, string | undefined>): ArticleBuyLink & { program: string; slug: string; position: string };
export function itemLinks(item: { label?: string; query: string }, slug: string, variant: string, index?: number, config?: EbayBuyConfig, env?: Record<string, string | undefined>): { position: string; soldPosition: string; buy: ArticleBuyLink; sold: ArticleBuyLink; tcgplayer: ArticleBuyLink };
export function parseEbayItems(value: unknown, name?: string): ArticleBuyItem[];
export function queryFromTitle(title: string): string;
export function resolveArticleItems(input: { ebayBuy?: EbayBuyConfig; ebayItems?: ArticleBuyItem[]; markdown?: string; title?: string }): ArticleBuyItem[];
export function splitArticleForBuyBoxes(content: string): { intro: string; middle: string; end: string };
export function addInlineSoldLinks(markdown: string): string;
