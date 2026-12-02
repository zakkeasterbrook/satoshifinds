export const BLOG_TIME_ZONE: "America/New_York";

export type VisibilityPost = {
  date: string;
  draft?: boolean;
};

export function publishAtNewYork(date: string): Date;
export function isScheduledForFuture(date: string, now?: Date): boolean;
export function isProductionEnv(env?: Record<string, string | undefined>): boolean;
export function isPubliclyVisible(
  post: VisibilityPost,
  options?: { now?: Date; env?: Record<string, string | undefined> },
): boolean;
export function postVisibilityBadge(
  post: VisibilityPost,
  options?: { now?: Date },
): "Draft" | "Scheduled" | null;
export function tagSlug(tag: string): string;
