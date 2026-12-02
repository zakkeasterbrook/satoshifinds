export type SearchType = "card" | "post" | "checklist" | "tool";

export type SearchEntry = {
  type: SearchType;
  id: string;
  title: string;
  href: string;
  subtitle: string;
  /** Extra searchable terms (descriptions, tags, checklist card names). Omitted from the payload when empty. */
  q?: string;
};

export const SEARCH_GROUPS: { type: SearchType; label: string }[] = [
  { type: "tool", label: "Tools & data" },
  { type: "card", label: "Cards" },
  { type: "post", label: "Posts" },
  { type: "checklist", label: "Checklists" },
];

export function normalizeSearchText(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function makeSearchEntry(partial: SearchEntry): SearchEntry {
  const q = (partial.q || "").trim();
  return q ? { ...partial, q } : { type: partial.type, id: partial.id, title: partial.title, href: partial.href, subtitle: partial.subtitle };
}

export function entrySearchText(entry: SearchEntry) {
  return normalizeSearchText(`${entry.title} ${entry.subtitle} ${entry.q ?? ""} ${entry.id}`);
}

export function searchEntries(index: SearchEntry[], query: string, perType = 8): SearchEntry[] {
  const terms = normalizeSearchText(query).split(" ").filter(Boolean);
  if (!terms.length) return [];

  const ranked = index.flatMap((entry) => {
    const haystack = entrySearchText(entry);
    if (!terms.every((term) => haystack.includes(term))) return [];
    const title = normalizeSearchText(entry.title);
    const joined = terms.join(" ");
    let score = 0;
    if (title === joined) score += 8;
    if (title.startsWith(joined)) score += 4;
    if (title.startsWith(terms[0])) score += 2;
    if (normalizeSearchText(entry.subtitle).includes(joined)) score += 1;
    return [{ entry, score }];
  });

  ranked.sort(
    (a, b) =>
      b.score - a.score ||
      a.entry.title.localeCompare(b.entry.title) ||
      a.entry.subtitle.localeCompare(b.entry.subtitle),
  );

  const used = new Set<SearchType>();
  const counts: Record<SearchType, number> = { card: 0, post: 0, checklist: 0, tool: 0 };
  const picked: SearchEntry[] = [];
  for (const item of ranked) {
    if (counts[item.entry.type] >= perType) continue;
    counts[item.entry.type] += 1;
    used.add(item.entry.type);
    picked.push(item.entry);
  }

  return SEARCH_GROUPS.filter((group) => used.has(group.type)).flatMap((group) =>
    picked.filter((entry) => entry.type === group.type),
  );
}

export function groupSearchResults(results: SearchEntry[]) {
  return SEARCH_GROUPS.map((group) => ({
    ...group,
    items: results.filter((entry) => entry.type === group.type),
  })).filter((group) => group.items.length > 0);
}

export type SearchIndexResponse = {
  generatedAt: string;
  entries: SearchEntry[];
  counts: Record<SearchType, number>;
};
