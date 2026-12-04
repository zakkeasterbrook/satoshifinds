export type ShareStat = { value: string; label: string };
export type ShareSpec = {
  layout: "photo" | "stat" | "cover" | "photograph";
  title: string;
  kicker: string;
  images: string[];
  credit: string;
  photoLabel?: string;
  sourceUrl?: string;
  licenseUrl?: string;
  stat?: ShareStat;
  alt: string;
  ledgered?: boolean;
  path?: string;
};
export const SHARE_SIZE: { width: number; height: number };
export function shareHeadline(title: string, override?: string): string;
export function shareKicker(tags?: string[]): string;
export function loadLedger(root?: string): Map<string, { file: string; kind: string; author?: string; license?: string; changes?: string }>;
export function creditLine(entry?: { kind?: string; author?: string; license?: string; changes?: string }): string;
export function postShareSpec(
  post: { title: string; tags?: string[]; heroImage?: string; heroAlt?: string; shareTitle?: string; shareImage?: string; shareLayout?: "cover" | "photograph"; sharePhotoLabel?: string; shareStat?: string; shareStatLabel?: string },
  ledger: Map<string, unknown>,
): ShareSpec | { problem: string };
export function shareVersion(spec: unknown): string;
export function blogShareUrl(slug: string, spec?: unknown): string;
export function pageShareUrl(key: string, spec?: unknown): string;
export const PAGE_CARDS: Record<string, Partial<ShareSpec> & { path: string }>;
export function pageShareSpec(key: string, ctx?: { posts?: number; ledger?: Map<string, any> }): ShareSpec | undefined;
export function pageKeyForPath(path: string): string | undefined;
