export const DEFAULT_POPULATION_SCOPE: string;
export const PSA_NUMERIC_GRADES: readonly string[];
export type PopulationInput = {
  identity: string; grade: string; scope: string; sourceUrl: string; observedAt: string;
  total: string; atGrade: string; higher: string; compare: boolean;
  previousSourceUrl: string; previousObservedAt: string; previousTotal: string;
  previousAtGrade: string; previousHigher: string; sameScopeConfirmed: boolean;
  notes: string; isExample: boolean;
};
export type PopulationSnapshot = {
  total: number; atGrade: number; higher: number; atGradeShare: number | null; atOrHigherShare: number | null;
};
export type PopulationChange = { count: number; percent: number | null };
export type PopulationAnalysis =
  | { ok: false; errors: Partial<Record<keyof PopulationInput, string>> }
  | { ok: true; errors: Partial<Record<keyof PopulationInput, string>>; current: PopulationSnapshot; previous: PopulationSnapshot | null; comparison: { total: PopulationChange; atGrade: PopulationChange; higher: PopulationChange } | null };
export function emptyPopulationInput(): PopulationInput;
export function examplePopulationInput(): PopulationInput;
export function isRealPopulationDate(value: unknown): boolean;
export function newYorkToday(now?: Date): string;
export function analyzePopulation(input: PopulationInput, options?: { today?: string }): PopulationAnalysis;
export function populationCsvCell(value: unknown): string;
export function populationCsv(input: PopulationInput, analysis: PopulationAnalysis): string;
