type GuideLike = { slug: string; title: string; date?: string; updated?: string; tags?: string[] };
export function isPriceGuide(post: GuideLike): boolean;
export function getPriceGuides<T extends GuideLike>(posts: T[]): T[];
