import type { EbayBuyConfig } from "./ebay-buy.mjs";

export type ArticleBuyItem = { label: string; query: string; image?: string };
export type ArticleBuyLink = { href: string; affiliate: boolean; rel: string };

export const EBAY_STOREFRONT_URL: string;
export const MAX_BUY_ITEMS: number;
export const PAID_LINK_LINE: string;
export function storefrontLink(placement?: string, env?: Record<string, string | undefined>): ArticleBuyLink;
export function itemLinks(item: { query: string }, slug: string, env?: Record<string, string | undefined>): { buy: ArticleBuyLink; sold: ArticleBuyLink };
export function parseEbayItems(value: unknown, name?: string): ArticleBuyItem[];
export function queryFromTitle(title: string): string;
export function resolveArticleItems(input: { ebayBuy?: EbayBuyConfig; ebayItems?: ArticleBuyItem[]; markdown?: string; title?: string }): ArticleBuyItem[];
export function splitArticleForBuyBoxes(content: string): { intro: string; middle: string; end: string };
export function placementId(...parts: Array<string | undefined | null | false>): string;
export function addInlineSoldLinks(markdown: string): string;
