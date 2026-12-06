type PostLike = { slug: string; title: string; description?: string; date?: string; updated?: string; tags?: string[] };
export function llmsGeneratedSections(posts: PostLike[], origin: string): string;
export function buildLlmsTxt(base: string, posts: PostLike[], origin: string): string;
