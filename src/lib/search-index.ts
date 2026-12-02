import { getVisibleBlogPosts } from "./blog";
import { getCardSearchIndex } from "./card-index";
import { loadChecklistSearchEntries } from "./search-checklists";
import { makeSearchEntry, type SearchEntry, type SearchIndexResponse, type SearchType } from "./search-query";

export async function buildSearchIndex(): Promise<SearchIndexResponse> {
  const posts = getVisibleBlogPosts().map((post) =>
    makeSearchEntry({
      type: "post",
      id: `post:${post.slug}`,
      title: post.title,
      href: `/blog/${encodeURIComponent(post.slug)}`,
      subtitle: [post.date, ...post.tags].filter(Boolean).join(" · "),
      q: `${post.description} ${post.tags.join(" ")}`,
    }),
  );

  const entries: SearchEntry[] = [
    ...getCardSearchIndex(),
    ...posts,
    ...(await loadChecklistSearchEntries()),
  ];

  const counts = entries.reduce(
    (summary, entry) => {
      summary[entry.type] += 1;
      return summary;
    },
    { card: 0, post: 0, checklist: 0 } as Record<SearchType, number>,
  );

  return { generatedAt: new Date().toISOString(), entries, counts };
}
