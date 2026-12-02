export const RELATED_BLOG_POST_LIMIT: 3;

export type RelatedBlogPost = {
  slug: string;
  title: string;
  date: string;
  tags?: string[];
  category?: string;
  draft?: boolean;
};

export function sharedTagCount(post: RelatedBlogPost, other: RelatedBlogPost): number;
export function sameCategory(post: RelatedBlogPost, other: RelatedBlogPost): boolean;
export function compareRelatedBlogPosts<T extends RelatedBlogPost>(current: T, a: T, b: T): number;
export function getRelatedBlogPosts<T extends RelatedBlogPost>(
  current: T,
  posts: T[],
  options?: { now?: Date; env?: Record<string, string | undefined>; limit?: number },
): T[];
