export const NEWS_TAG_SLUGS: readonly string[];
export const NEWS_STRIP_LIMIT: 3;

export type EditorialPost = {
  slug: string;
  title: string;
  date: string;
  tags?: string[];
  heroImage?: string;
  featured?: boolean;
  draft?: boolean;
};

export function isNewsPost(post: Pick<EditorialPost, "tags">): boolean;
export function pickFeaturedPost<T extends EditorialPost>(posts: T[]): T | undefined;
export function pickNewsPosts<T extends EditorialPost>(posts: T[], limit?: number): T[];
export function getEditorialLayout<T extends EditorialPost>(
  posts: T[],
  options?: { now?: Date; env?: Record<string, string | undefined>; newsLimit?: number },
): { featured: T | undefined; news: T[]; rest: T[]; visible: T[] };
