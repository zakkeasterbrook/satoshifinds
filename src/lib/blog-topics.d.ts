export type Topic = { slug: string; name: string; title: string; description: string; intro: string; tags: string[] };
type TaggedPost = { tags: string[] };
export const TOPICS: Topic[];
export const TOPIC_INDEX_MINIMUM: number;
export function getTopic(slug: string): Topic | undefined;
export function postInTopic(post: TaggedPost, topic: Topic): boolean;
export function postsForTopic<T extends TaggedPost>(posts: T[], slug: string): T[];
export function topicsForPost(post: TaggedPost): Topic[];
export function liveTopics<T extends TaggedPost>(posts: T[]): (Topic & { posts: T[] })[];
