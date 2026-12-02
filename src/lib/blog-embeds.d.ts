export const YOUTUBE_ID: RegExp;
export const X_POST_URL: RegExp;
export function parseBlock(body: string): Record<string, string>;
export function findEmbeds(markdown: string): { kind: "youtube" | "x-post"; data: Record<string, string> }[];
export function embedProblems(markdown: string, videoLedger: unknown, name?: string): string[];
