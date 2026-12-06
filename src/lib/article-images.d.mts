export type ArticleImage = { src: string; alt: string; caption?: string; credit: string; source?: string; width?: number; height?: number };
export type ArticleImageBlock = { kind: "article-hero" | "figure" | "gallery"; title?: string; images: ArticleImage[]; unknown: string[] };
export const IMAGE_BLOCK_KINDS: string[];
export const GALLERY_MIN: number;
export const GALLERY_MAX: number;
export function parseImageBlock(kind: string, body: string): { title?: string; images: ArticleImage[]; unknown: string[] };
export function findImageBlocks(markdown: string): ArticleImageBlock[];
export function withLedgerSize(image: ArticleImage, ledger?: Map<string, { width?: number; height?: number }>): ArticleImage;
export function articleImageProblems(markdown: string, name?: string, ledger?: Map<string, unknown>): string[];
