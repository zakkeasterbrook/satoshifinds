export type FilterState = { price: string; grade: string; kind: string; sort: string };
export const PRICE_BANDS: { id: string; label: string; min?: number; max?: number }[];
export const GRADE_BANDS: { id: string; label: string; min?: number; max?: number }[];
export function applyShopFilters<T extends { price: number; kind: string; gradeValue: number | null; endTime: string | null }>(listings: T[], state: FilterState, now?: number): T[];
export function formatCountdownShort(ms: number): string;
